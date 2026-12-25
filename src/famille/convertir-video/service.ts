import type { FFFSType, FFmpeg } from '@ffmpeg/ffmpeg';
import { resetFFmpeg, runFFmpegTask } from 'lib/ffmpeg';
import { arreterPuce, convertirPuce, estimerPuce, type Passage } from './puce';

export type Format = 'mp4' | 'mov' | 'mkv' | 'webm';
export type Poids = 'mini' | 'leger' | 'normal' | 'meilleur';

const TYPES: Record<Format, string> = {
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska',
  webm: 'video/webm'
};
/** cote : plus petit côté de l'image, au maximum */
const REGLAGES: Record<Poids, { cote?: number; crf: string; vp8: string }> = {
  mini: { cote: 480, crf: '30', vp8: '500k' },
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
  poids: Poids,
  recalculer = false
): string[] {
  const image = description.match(/Stream #.*Video: .*/)?.[0];
  if (!image) throw new Error('pas de vidéo dans ce fichier');
  const son = description.match(/Stream #.*Audio: .*/)?.[0];

  const dejaBon =
    /Video: h264/.test(image) &&
    /yuv420p\b/.test(image) &&
    (!son || /Audio: (aac|mp3)/.test(son));
  // Même contenu, autre emballage : immédiat et sans perte
  if (!recalculer && poids === 'meilleur' && format !== 'webm' && dejaBon)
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

/**
 * « Meilleure qualité » recalcule une image 4K à sa taille d'origine : plus d'un
 * gigaoctet de mémoire, trop pour un téléphone. À n'estimer que sur demande.
 */
export function gourmand(description: string, poids: Poids, options: string[]) {
  const cotes = description.match(/Stream #.*Video: .*?(\d{3,5})x(\d{3,5})/);
  return (
    poids === 'meilleur' &&
    !options.includes('copy') &&
    !!cotes &&
    Math.min(+cotes[1], +cotes[2]) > 1080
  );
}

/** Interrompt tout calcul, quel que soit le moteur */
export function arreterCalculs() {
  arreterPuce();
  resetFFmpeg();
}

/** Fichier converti, nommé d'après l'original */
const emballer = (source: File, donnees: BlobPart, format: Format) =>
  new File(
    [donnees],
    `${source.name.replace(/\.[^/.]+$/, '')}-converti.${format}`,
    { type: TYPES[format] }
  );

type Atelier = {
  ffmpeg: FFmpeg;
  tempFile: (extension: string) => string;
  entree: string;
  /** Ce que ffmpeg dit du fichier de départ */
  description: string;
  /** Lance ffmpeg et renvoie son code de fin et son journal */
  lancer: (args: string[]) => Promise<{ code: number; journal: string }>;
};

/** Ouvre la vidéo dans le moteur, le temps d'un travail */
export function avecVideo<T>(
  source: File,
  travail: (atelier: Atelier) => Promise<T>
): Promise<T> {
  return runFFmpegTask(async ({ ffmpeg, tempFile }) => {
    const dossier = `/source-${Date.now()}`;
    const lancer: Atelier['lancer'] = async (args) => {
      let journal = '';
      const noter = ({ message }: { message: string }) => {
        journal += `${message}\n`;
      };
      ffmpeg.on('log', noter);
      try {
        return { code: await ffmpeg.exec(args), journal };
      } finally {
        ffmpeg.off('log', noter);
      }
    };
    // Lu au fur et à mesure depuis le disque, sans tout charger en mémoire
    await ffmpeg.createDir(dossier);
    await ffmpeg.mount(
      'WORKERFS' as FFFSType,
      { blobs: [{ name: 'video', data: source }] },
      dossier
    );
    try {
      const entree = `${dossier}/video`;
      const { journal } = await lancer(['-i', entree]);
      return await travail({
        ffmpeg,
        tempFile,
        entree,
        description: journal,
        lancer
      });
    } finally {
      await ffmpeg.unmount(dossier).catch(() => {});
      await ffmpeg.deleteDir(dossier).catch(() => {});
    }
  });
}

const PISTES = ['-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '-1'];

function convertirUneFois(
  source: File,
  format: Format,
  poids: Poids,
  onProgres: (pourcent: number) => void
): Promise<File> {
  return avecVideo(
    source,
    async ({ ffmpeg, tempFile, entree, description, lancer }) => {
      const sortie = tempFile(`.${format}`);
      const suivre = ({ progress }: { progress: number }) =>
        onProgres(Math.min(99, Math.max(0, Math.round(progress * 100))));
      const options = choisirOptions(description, format, poids);
      ffmpeg.on('progress', suivre);
      try {
        const { code } = await lancer([
          '-i',
          entree,
          ...PISTES,
          ...options,
          sortie
        ]);
        if (code !== 0) throw new Error(`conversion arrêtée (${code})`);
      } finally {
        ffmpeg.off('progress', suivre);
      }
      const donnees = (await ffmpeg.readFile(sortie)) as Uint8Array;
      return emballer(source, donnees as unknown as BlobPart, format);
    }
  );
}

/**
 * La puce vidéo de l'appareil d'abord, sinon ffmpeg.
 * Pour ffmpeg, un moteur neuf à chaque essai : il ne rend jamais la mémoire déjà prise, et
 * reste inutilisable après en avoir manqué.
 */
export async function convertirVideo(
  source: File,
  format: Format,
  poids: Poids,
  onProgres: (pourcent: number) => void,
  arrete: () => boolean
): Promise<File> {
  resetFFmpeg();
  try {
    const donnees = await convertirPuce(
      source,
      format,
      poids,
      onProgres,
      arrete
    );
    if (donnees) return emballer(source, donnees, format);
  } catch (erreur) {
    if (arrete()) throw erreur;
    console.warn('Puce vidéo inutilisable, passage à ffmpeg', erreur);
    onProgres(0);
  }
  if (arrete()) throw new Error('arrêté');

  const depart = performance.now();
  try {
    return await convertirUneFois(source, format, poids, onProgres);
  } catch (erreur) {
    // Après un long calcul, recommencer ferait attendre pour rien
    if (arrete() || performance.now() - depart > 30000) throw erreur;
    console.warn('Conversion : second essai', erreur);
    resetFFmpeg();
    onProgres(0);
    return convertirUneFois(source, format, poids, onProgres);
  }
}

/**
 * Garde un passage. Rien de ce qui précède ne reste dans le fichier ; si l'on
 * part du début, la copie sans perte peut dépasser la fin d'une ou deux images.
 */
export async function decouperVideo(
  source: File,
  passage: Passage,
  onProgres: (pourcent: number | null) => void,
  arrete: () => boolean
): Promise<File> {
  const nom = `${source.name.replace(/\.[^/.]+$/, '')}-découpé.mp4`;
  const type = { type: TYPES.mp4 };
  try {
    const donnees = await convertirPuce(
      source,
      'mp4',
      'meilleur',
      onProgres,
      arrete,
      undefined,
      passage
    );
    if (donnees) return new File([donnees], nom, type);
  } catch (erreur) {
    if (arrete()) throw erreur;
    console.warn('Puce vidéo inutilisable, passage à ffmpeg', erreur);
  }
  if (arrete()) throw new Error('arrêté');
  onProgres(null);
  resetFFmpeg();
  const longueur = passage[1] - passage[0];
  return avecVideo(
    source,
    async ({ ffmpeg, tempFile, entree, description, lancer }) => {
      const sortie = tempFile('.mp4');
      const suivre = ({ time }: { time: number }) =>
        onProgres(Math.min(99, Math.max(0, Math.round(time / 1e4 / longueur))));
      ffmpeg.on('progress', suivre);
      try {
        const { code } = await lancer([
          ...['-ss', passage[0].toFixed(3), '-t', longueur.toFixed(3)],
          ...['-i', entree],
          ...PISTES,
          ...choisirOptions(description, 'mp4', 'meilleur', true),
          sortie
        ]);
        if (code !== 0) throw new Error(`découpe arrêtée (${code})`);
      } finally {
        ffmpeg.off('progress', suivre);
      }
      const donnees = (await ffmpeg.readFile(sortie)) as Uint8Array;
      return new File([donnees as unknown as BlobPart], nom, type);
    }
  );
}

export interface Estimation {
  octets: number;
  /** Fourchette : large si les extraits se ressemblent peu */
  min: number;
  max: number;
  /** 0 : simple changement d'emballage, presque immédiat */
  secondes: number;
}

export const lireDuree = (description: string): number => {
  const d = description.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0;
};

/** Images écrites par x264, d'après son bilan de fin */
export const lireImages = (journal: string) =>
  [...journal.matchAll(/frame ([IPB]): *(\d+) .*size: *(\d+)/g)].map(
    ([, type, nombre, octets]) => ({
      complete: type === 'I',
      nombre: +nombre,
      octets: +nombre * +octets
    })
  );

export interface Extrait {
  octets: number;
  images: ReturnType<typeof lireImages>;
}

const somme = (nombres: number[]) => nombres.reduce((a, b) => a + b, 0);

/** Poids de la vidéo entière d'après des extraits de même longueur */
export function prevoirPoids(
  extraits: Extrait[],
  longueur: number,
  duree: number,
  avecSon: boolean
) {
  const nombre = extraits.length;
  const images = extraits.flatMap((e) => e.images);
  const completes = images.filter((i) => i.complete);
  const legeres = images.filter((i) => !i.complete);
  const total = (liste: typeof images, champ: 'nombre' | 'octets') =>
    somme(liste.map((i) => i[champ]));
  let debits = extraits.map((e) => e.octets / longueur);
  let fixe = 0;
  if (completes.length && legeres.length) {
    // Chaque extrait commence par une image complète, bien plus lourde. Dans
    // la vraie vidéo il n'y en a qu'une toutes les 250 images environ.
    const parSeconde = total(images, 'nombre') / (nombre * longueur);
    fixe =
      (Math.ceil((parSeconde * duree) / 250) * total(completes, 'octets')) /
        total(completes, 'nombre') +
      (avecSon ? 16000 * duree : 0);
    debits = extraits.map((e) => {
      const l = e.images.filter((i) => !i.complete);
      return (total(l, 'octets') / (total(l, 'nombre') || 1)) * parSeconde;
    });
  }
  const moyen = somme(debits) / nombre;
  const variance =
    somme(debits.map((d) => (d - moyen) ** 2)) / Math.max(1, nombre - 1);
  const marge = 1.6 * Math.sqrt(variance / nombre) * duree;
  const octets = fixe + moyen * duree;
  return {
    octets,
    min: Math.max(octets / 3, octets - marge),
    max: octets + marge
  };
}

/** « 2 min 30 », arrondi : une prévision plus fine serait trompeuse */
export function lireTemps(secondes: number): string {
  if (secondes < 8) return 'quelques secondes';
  if (secondes < 55) return `${Math.ceil(secondes / 10) * 10} secondes`;
  if (secondes >= 285) return `${Math.round(secondes / 60)} min`;
  const demies = Math.max(2, Math.round(secondes / 30));
  return `${Math.floor(demies / 2)} min${demies % 2 ? ' 30' : ''}`;
}

/** Instant de la première image d'un relevé « framecrc », en secondes */
export function lireInstant(releve: string): number | null {
  const base = releve.match(/^#tb 0: (\d+)\/(\d+)/m);
  const image = releve.match(/^0, *-?\d+, *(\d+),/m);
  return base && image ? (+image[1] * +base[1]) / +base[2] : null;
}

/** Ordre des extraits : les trois premiers couvrent déjà toute la vidéo */
export const ordreExtraits = (nombre: number) =>
  [...Array(nombre).keys()].sort((a, b) => (a % 3) - (b % 3) || a - b);

/**
 * Poids et durée prévus, en convertissant quelques secondes réparties dans la
 * vidéo. Une première prévision arrive au troisième extrait, puis s'affine.
 * Renvoie null si la durée de la vidéo est inconnue, et « demande » si le calcul
 * est trop gourmand pour être fait d'office.
 */
function estimerUneFois(
  source: File,
  format: Format,
  poids: Poids,
  choisi: boolean,
  onApercu: (estimation: Estimation) => void
): Promise<Estimation | null | 'demande'> {
  return avecVideo(
    source,
    async ({ ffmpeg, tempFile, entree, description, lancer }) => {
      const duree = lireDuree(description);
      if (!duree) return null;
      const options = choisirOptions(description, format, poids);
      if (options.includes('copy'))
        return {
          octets: source.size,
          min: source.size,
          max: source.size,
          secondes: 0
        };

      if (!choisi && gourmand(description, poids, options)) return 'demande';

      const nombre = Math.min(8, Math.max(3, Math.round(duree / 5)));
      const longueur = Math.min(0.5, duree / (2 * nombre));
      const extraits: Extrait[] = [];
      const vues = new Set<number>();
      /** Durées de calcul ; les départs directs sont les plus fidèles */
      const temps: { ms: number; direct: boolean }[] = [];
      const prevoir = (): Estimation => {
        const directs = temps.filter((x) => x.direct);
        const fiables = directs.length ? directs : temps;
        const moyen = somme(fiables.map((x) => x.ms)) / fiables.length;
        return {
          ...prevoirPoids(
            extraits,
            longueur,
            duree,
            /Stream #.*Audio: /.test(description)
          ),
          secondes: ((moyen / 1000) * duree) / longueur
        };
      };
      for (const n of ordreExtraits(nombre)) {
        const sortie = tempFile(`.${format}`);
        let debut = ((n + 0.5) * duree) / nombre - longueur / 2;
        const repere = tempFile('.txt');
        await lancer([
          ...['-noaccurate_seek', '-ss', debut.toFixed(2), '-copyts'],
          ...['-i', entree, '-map', '0:v:0', '-c', 'copy'],
          ...['-frames:v', '1', '-f', 'framecrc', repere]
        ]);
        const complete = lireInstant(
          new TextDecoder().decode(
            (await ffmpeg
              .readFile(repere)
              .catch(() => new Uint8Array())) as Uint8Array
          )
        );
        // Partir d'une image complète évite de relire jusqu'à plusieurs
        // secondes de vidéo. Si elle a déjà servi, garder l'instant prévu.
        const direct =
          complete !== null && complete <= debut && !vues.has(complete);
        if (direct) {
          vues.add(complete);
          debut = complete + 0.001;
        }
        const depart = performance.now();
        const { code, journal } = await lancer([
          ...['-ss', debut.toFixed(3), '-t', longueur.toFixed(2)],
          ...['-i', entree],
          ...PISTES,
          ...options,
          sortie
        ]);
        if (code !== 0) throw new Error(`extrait illisible (${code})`);
        temps.push({ ms: performance.now() - depart, direct });
        const { length } = (await ffmpeg.readFile(sortie)) as Uint8Array;
        await ffmpeg.deleteFile(sortie);
        extraits.push({ octets: length, images: lireImages(journal) });
        if (extraits.length >= 3 && extraits.length < nombre)
          onApercu(prevoir());
      }
      return prevoir();
    }
  );
}

/** Estime, avec un second essai sur un moteur neuf en cas d'échec */
export async function estimer(
  source: File,
  format: Format,
  poids: Poids,
  choisi: boolean,
  onApercu: (estimation: Estimation) => void,
  arrete: () => boolean
): Promise<Estimation | null | 'demande'> {
  try {
    const prevue = await estimerPuce(source, format, poids, arrete);
    if (prevue) return prevue;
  } catch (erreur) {
    if (!arrete())
      console.warn('Puce vidéo inutilisable, estimation par ffmpeg', erreur);
  }

  let apercu: Estimation | null = null;
  for (let essai = 0; essai < 2 && !arrete(); essai++) {
    try {
      return await estimerUneFois(source, format, poids, choisi, (e) => {
        apercu = e;
        onApercu(e);
      });
    } catch (erreur) {
      if (arrete()) break;
      console.warn('Estimation impossible', erreur);
      resetFFmpeg();
      // Une première prévision vaut mieux que rien
      if (apercu) break;
    }
  }
  return apercu;
}
