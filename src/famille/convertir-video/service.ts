import type { FFFSType } from '@ffmpeg/ffmpeg';
import { runFFmpegTask } from 'lib/ffmpeg';

export type Format = 'mp4' | 'mov' | 'mkv' | 'webm';
export type Poids = 'leger' | 'normal' | 'meilleur';

const TYPES: Record<Format, string> = {
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska',
  webm: 'video/webm'
};
/** cote : plus petit côté de l'image, au maximum */
const REGLAGES: Record<Poids, { cote?: number; crf: string; vp8: string }> = {
  leger: { cote: 720, crf: '28', vp8: '1200k' },
  normal: { cote: 1080, crf: '23', vp8: '3000k' },
  meilleur: { crf: '19', vp8: '8000k' }
};

/** Couleurs HDR ramenées à un écran ordinaire : fidèle, mais très lent */
const HDR_VERS_NORMAL =
  'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,' +
  'tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv';

/**
 * Le HDR des téléphones (HLG) reste lisible sur un écran ordinaire : corriger
 * les teintes suffit, bien plus vite et avec des couleurs à peine plus douces.
 */
const HLG_RAPIDE = [
  'eq=saturation=1.25',
  'setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709'
];

/** Options de ffmpeg, d'après sa propre description du fichier de départ */
export function choisirOptions(
  description: string,
  format: Format,
  poids: Poids
): string[] {
  const image = description.match(/Stream #.*Video: .*/)?.[0];
  if (!image) throw new Error('pas de vidéo dans ce fichier');
  const son = description.match(/Stream #.*Audio: .*/)?.[0];

  const dejaBon =
    /Video: h264/.test(image) &&
    /yuv420p\b/.test(image) &&
    (!son || /Audio: (aac|mp3)/.test(son));
  // Même contenu, autre emballage : immédiat et sans perte
  if (poids === 'meilleur' && format !== 'webm' && dejaBon)
    return ['-c', 'copy', '-movflags', '+faststart'];

  const { cote, crf, vp8 } = REGLAGES[poids];
  const filtres: string[] = [];
  const pair = (taille: string) =>
    `trunc(${cote ? `min(${taille}\\,${cote})` : taille}/2)*2`;
  // Avant le reste : autant d'images en moins à calculer
  const cadence = Number(image.match(/([\d.]+) fps/)?.[1] ?? 0);
  if (poids !== 'meilleur' && cadence > 31) filtres.push('fps=30');
  const rapide = poids !== 'meilleur' && /arib-std-b67/.test(image);
  filtres.push(
    `scale=w='if(gte(iw,ih),-2,${pair('iw')})':h='if(gte(iw,ih),${pair(
      'ih'
    )},-2)'${rapide ? ':in_color_matrix=bt2020:out_color_matrix=bt709' : ''}`
  );
  if (/arib-std-b67|smpte2084/.test(image) && !rapide)
    filtres.push(HDR_VERS_NORMAL);
  filtres.push('format=yuv420p');
  if (rapide) filtres.push(...HLG_RAPIDE);

  return [
    '-vf',
    filtres.join(','),
    ...(format === 'webm'
      ? ['-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '5']
          .concat(['-crf', '10', '-b:v', vp8])
          .concat(['-c:a', 'libvorbis'])
      : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf]
          .concat(['-c:a', 'aac', '-b:a', '128k'])
          .concat(['-movflags', '+faststart']))
  ];
}

export function convertirVideo(
  source: File,
  format: Format,
  poids: Poids,
  onProgres: (pourcent: number) => void
): Promise<File> {
  return runFFmpegTask(async ({ ffmpeg, tempFile }) => {
    const dossier = `/source-${Date.now()}`;
    const sortie = tempFile(`.${format}`);
    let description = '';
    const noter = ({ message }: { message: string }) => {
      description += `${message}\n`;
    };
    const suivre = ({ progress }: { progress: number }) =>
      onProgres(Math.min(99, Math.max(0, Math.round(progress * 100))));

    // Lu au fur et à mesure depuis le disque, sans tout charger en mémoire
    await ffmpeg.createDir(dossier);
    await ffmpeg.mount(
      'WORKERFS' as FFFSType,
      { blobs: [{ name: 'video', data: source }] },
      dossier
    );
    try {
      const entree = ['-i', `${dossier}/video`];
      ffmpeg.on('log', noter);
      await ffmpeg.exec(entree);
      ffmpeg.off('log', noter);

      const options = choisirOptions(description, format, poids);
      ffmpeg.on('progress', suivre);
      const code = await ffmpeg.exec([
        ...entree,
        ...['-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '-1'],
        ...options,
        sortie
      ]);
      if (code !== 0) throw new Error(`conversion arrêtée (${code})`);
      const donnees = (await ffmpeg.readFile(sortie)) as Uint8Array;
      const nom = source.name.replace(/\.[^/.]+$/, '');
      return new File(
        [donnees as unknown as BlobPart],
        `${nom}-converti.${format}`,
        { type: TYPES[format] }
      );
    } finally {
      ffmpeg.off('log', noter);
      ffmpeg.off('progress', suivre);
      await ffmpeg.unmount(dossier).catch(() => {});
      await ffmpeg.deleteDir(dossier).catch(() => {});
    }
  });
}
