import { fetchFile } from '@ffmpeg/util';
import { runFFmpegTask } from 'lib/ffmpeg';
import { getFileExtension } from 'utils/file';
import type { Option } from '../Pastilles';

/** Largeurs proposées, aussi pour « Images en GIF » */
export const TAILLES: Option<number>[] = [
  [240, 'Petite', '240 pixels de large : le plus léger.'],
  [320, 'Moyenne', '320 pixels de large : bien pour un message.'],
  [480, 'Grande', '480 pixels de large : environ deux fois plus lourd.'],
  [640, 'Très grande', '640 pixels de large : à garder pour 2 ou 3 secondes.']
];
/** Au-delà, un GIF passe mal dans un message */
export const LOURD = 8 * 1024 * 1024;

export type Repetition = 'simple' | 'boucle' | 'retour';
export type Reglages = {
  debut: number;
  fin: number;
  largeur: number;
  vitesse: number;
  /** Images par seconde */
  images: number;
  repetition: Repetition;
};

/** Images du passage, et images du fondu qui cache le raccord (0 : trop court) */
export function compter({ debut, fin, vitesse, images }: Reglages) {
  const total = Math.max(1, Math.floor(((fin - debut) / vitesse) * images));
  const fondu = Math.min(Math.round(images / 2), Math.floor(total / 4));
  return { total, fondu: fondu < 2 ? 0 : fondu };
}

/** Durée du GIF, une fois la vitesse et l'effet appliqués */
export function dureeFinale(r: Reglages) {
  const { total, fondu } = compter(r);
  if (r.repetition === 'retour') return Math.max(1, total * 2 - 2) / r.images;
  return (r.repetition === 'boucle' ? total - fondu : total) / r.images;
}

const preparer = ({ vitesse, images, largeur }: Reglages) =>
  [
    `setpts=(PTS-STARTPTS)/${vitesse}`,
    `fps=${images}`,
    // Ne jamais agrandir : le GIF serait plus lourd sans être plus net
    `scale='min(${largeur},iw)':-2:flags=lanczos`,
    'setsar=1',
    'format=yuv420p'
  ].join(',');

/** De la vidéo [0:v] aux images [v], dans l'ordre où le GIF les montre */
export function choisirFiltre(r: Reglages): string {
  const base = `[0:v]${preparer(r)}`;
  const depuisZero = `setpts=PTS-STARTPTS,fps=${r.images}`;
  if (r.repetition === 'retour')
    // Sans répéter l'image du demi-tour ni celle du départ
    return (
      `${base},split[a][b];` +
      `[b]trim=start_frame=1,reverse,trim=start_frame=1,${depuisZero}[c];` +
      `[a][c]concat=n=2:v=1[v]`
    );
  const { total, fondu } = compter(r);
  if (r.repetition === 'boucle' && fondu)
    // La fin se fond dans le début : le GIF repart là où il s'arrête. Le fondu
    // dure une image de moins, pour être complet sur la dernière.
    return (
      `${base},split[a][b];` +
      `[a]trim=start_frame=${fondu},${depuisZero}[c];` +
      `[b]trim=end_frame=${fondu},${depuisZero}[d];` +
      `[c][d]xfade=transition=fade` +
      `:duration=${((fondu - 1) / r.images).toFixed(3)}` +
      `:offset=${((total - 2 * fondu) / r.images).toFixed(3)},` +
      // Le moteur embarqué fige sinon une image, puis la dernière
      `trim=end_frame=${total - fondu},setpts=N/${r.images}/TB[v]`
    );
  return `${base}[v]`;
}

export async function creerGif(source: File, r: Reglages): Promise<File> {
  return runFFmpegTask(async ({ ffmpeg, tempFile }) => {
    const entree = tempFile(`.${getFileExtension(source.name) || 'mp4'}`);
    const palette = tempFile('.png');
    const sortie = tempFile('.gif');
    const lancer = async (options: string[]) => {
      const code = await ffmpeg.exec([
        // Aller droit au passage, sans lire toute la vidéo
        '-ss',
        r.debut.toFixed(3),
        '-t',
        (r.fin - r.debut).toFixed(3),
        '-i',
        entree,
        ...options
      ]);
      if (code !== 0) throw new Error(`ffmpeg : code ${code}`);
    };
    await ffmpeg.writeFile(entree, await fetchFile(source));
    await lancer([
      '-vf',
      `${preparer(r)},palettegen=stats_mode=diff`,
      '-frames:v',
      '1',
      palette
    ]);
    await lancer([
      '-i',
      palette,
      '-filter_complex',
      // Les parties immobiles ne sont pas réécrites : bien plus léger
      `${choisirFiltre(
        r
      )};[v][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`,
      sortie
    ]);
    const donnees = new Uint8Array(
      (await ffmpeg.readFile(sortie)) as Uint8Array
    );
    if (!donnees.length) throw new Error('GIF vide');
    return new File([donnees], `${source.name.replace(/\.[^.]+$/, '')}.gif`, {
      type: 'image/gif'
    });
  });
}
