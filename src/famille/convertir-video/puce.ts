import type { Conversion as TConversion } from 'mediabunny';
import type { Estimation, Format, Poids } from './service';

/**
 * Conversion par la puce vidéo de l'appareil (WebCodecs) : bien plus rapide que
 * ffmpeg, et presque sans mémoire. Renvoie null dès que l'appareil ou la vidéo
 * ne s'y prête pas : ffmpeg prend alors le relais.
 */
const DEBITS: Record<Exclude<Poids, 'meilleur'>, [number, number, number]> = {
  // Plus petit côté et bits par seconde au maximum, part du débit d'origine :
  // même une vidéo déjà petite doit maigrir
  mini: [480, 600_000, 0.3],
  leger: [720, 1_500_000, 0.5],
  normal: [1080, 3_500_000, 0.8]
};
const SON = 128_000;
/** Sans avancée pendant ce temps, la puce est considérée comme bloquée */
const BLOCAGE = 20_000;
/** Durée d'essai pour mesurer la vitesse, en secondes de vidéo */
const ESSAI = 2;

let enCours: TConversion | null = null;
export const arreterPuce = () => void enCours?.cancel().catch(() => {});

export interface Mesures {
  largeur: number;
  hauteur: number;
  cadence: number;
  /** Débit de l'image de départ, en bits par seconde */
  debit: number;
  codec: string | null;
}

/** Partie de l'image à garder, en pixels de la vidéo telle qu'affichée */
export interface Cadre {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Début et fin à garder, en secondes */
export type Passage = [debut: number, fin: number];

/** Taille, cadence et débit de la vidéo convertie */
export function viser(m: Mesures, poids: Poids) {
  const [cote, debit, part] =
    poids === 'meilleur'
      ? // H.264 demande plus de place que HEVC ou AV1 à qualité égale
        [Infinity, Infinity, m.codec === 'avc' ? 1 : 1.5]
      : DEBITS[poids];
  const echelle = Math.min(1, cote / Math.min(m.largeur, m.hauteur));
  const pair = (taille: number) => Math.round((taille * echelle) / 2) * 2;
  return {
    width: pair(m.largeur),
    height: pair(m.hauteur),
    frameRate: poids !== 'meilleur' && m.cadence > 31 ? 30 : undefined,
    bitrate: Math.round(Math.min(debit, m.debit * part))
  };
}

/** Une puce défaillante peut rendre un fichier sans image, ou tronqué */
async function verifier(
  M: typeof import('mediabunny'),
  donnees: ArrayBuffer,
  duree: number
) {
  const input = new M.Input({
    source: new M.BufferSource(donnees),
    formats: M.ALL_FORMATS
  });
  try {
    const image = await input.getPrimaryVideoTrack();
    const obtenue = (await image?.computeDuration()) ?? 0;
    if (obtenue < duree - Math.max(1, duree * 0.05))
      throw new Error(`image incomplète : ${obtenue} s sur ${duree} s`);
  } finally {
    input.dispose();
  }
}

async function preparer(
  source: File,
  format: Format,
  poids: Poids,
  arrete: () => boolean,
  cadre?: Cadre,
  passage?: Passage
) {
  if (format === 'webm' || typeof VideoEncoder === 'undefined') return null;
  const M = await import('mediabunny');
  const input = new M.Input({
    source: new M.BlobSource(source),
    formats: M.ALL_FORMATS
  });
  try {
    const image = await input.getPrimaryVideoTrack();
    if (!image || !(await image.canDecode())) return null;
    const son = await input.getPrimaryAudioTrack();
    const [largeur, hauteur, codec, hdr, stats, duree] = await Promise.all([
      image.getDisplayWidth(),
      image.getDisplayHeight(),
      image.getCodec(),
      image.hasHighDynamicRange(),
      image.computePacketStats(120),
      input.computeDuration()
    ]);
    if (!duree) return null;
    const sonBon =
      !son || ['aac', 'mp3'].includes((await son.getCodec()) ?? '');
    // Même contenu, autre emballage : rien à recalculer. Un passage pris plus
    // loin que le début se recalcule : sinon le fichier garderait, cachées, les
    // images d'avant.
    const copie =
      !cadre &&
      !passage?.[0] &&
      poids === 'meilleur' &&
      codec === 'avc' &&
      !hdr &&
      sonBon;

    const debitSon = son
      ? Math.min(
          SON * 2,
          (await son.computePacketStats(120)).averageBitrate || SON
        )
      : 0;
    // Une image plus petite demande moins, mais pas tout à fait en proportion
    const partie = cadre
      ? Math.min(1, (1.3 * cadre.width * cadre.height) / (largeur * hauteur))
      : 1;
    const vise = viser(
      {
        largeur: cadre?.width ?? largeur,
        hauteur: cadre?.height ?? hauteur,
        cadence: stats.averagePacketRate,
        debit:
          partie *
          Math.max(
            200_000,
            stats.averageBitrate,
            // Le début d'une vidéo n'est pas toujours représentatif
            (source.size * 8) / duree - debitSon
          ),
        codec
      },
      poids
    );

    const longueur = passage && passage[1] - passage[0];
    const lancer = async (
      fin: number | undefined,
      onProgres: (part: number) => void
    ) => {
      const target = new M.BufferTarget();
      const output = new M.Output({
        format:
          format === 'mkv'
            ? new M.MkvOutputFormat()
            : format === 'mov'
              ? new M.MovOutputFormat({ fastStart: 'in-memory' })
              : new M.Mp4OutputFormat({ fastStart: 'in-memory' }),
        target
      });
      const { bitrate, ...taille } = vise;
      // Le HDR passe par une surface ordinaire : le navigateur adapte les
      // couleurs pour qu'elles soient justes sur tous les écrans
      // Recadrage : l'image entière est dessinée décalée, ce qui dépasse est
      // perdu. Demander au navigateur de découper l'image de la vidéo donne, sur
      // certains (iPhone), l'image entière écrasée dans le cadre.
      const toile =
        hdr || cadre ? new OffscreenCanvas(taille.width, taille.height) : null;
      const dessin = toile?.getContext('2d', { alpha: false });
      const conversion = await M.Conversion.init({
        input,
        output,
        tracks: 'primary',
        trim: passage
          ? { start: passage[0], end: passage[1] }
          : fin
            ? { start: 0, end: fin }
            : undefined,
        tags: {},
        showWarnings: false,
        video: copie
          ? {}
          : {
              ...(cadre
                ? {
                    processedWidth: taille.width,
                    processedHeight: taille.height
                  }
                : taille),
              fit: 'fill',
              codec: 'avc',
              quality: new M.Quality({ bitrate }),
              forceTranscode: true,
              allowTransformationMetadata: false,
              ...(toile &&
                dessin && {
                  process: (image) => {
                    const x = cadre ? toile.width / cadre.width : 1;
                    const y = cadre ? toile.height / cadre.height : 1;
                    if (cadre)
                      image.draw(
                        dessin,
                        -cadre.left * x,
                        -cadre.top * y,
                        largeur * x,
                        hauteur * y
                      );
                    else image.draw(dessin, 0, 0, toile.width, toile.height);
                    return toile;
                  }
                })
            },
        audio: copie ? {} : { codec: 'aac' }
      });
      if (
        !conversion.isValid ||
        conversion.utilizedTracks.length < (son ? 2 : 1)
      )
        return null;
      if (arrete()) throw new Error('arrêté');
      enCours = conversion;
      let dernier = performance.now();
      conversion.onProgress = (part) => {
        dernier = performance.now();
        onProgres(part);
      };
      let bloque = false;
      const garde = setInterval(() => {
        // Page cachée : le navigateur peut ralentir, ce n'est pas un blocage
        if (document.hidden) dernier = performance.now();
        else if (performance.now() - dernier > BLOCAGE) {
          bloque = true;
          conversion.cancel().catch(() => {});
        }
      }, 1000);
      try {
        await conversion.execute();
        if (!target.buffer) throw new Error('résultat vide');
        await verifier(M, target.buffer, longueur ?? fin ?? duree);
        return target.buffer;
      } catch (erreur) {
        throw bloque ? new Error('puce vidéo bloquée') : erreur;
      } finally {
        clearInterval(garde);
        if (enCours === conversion) enCours = null;
      }
    };
    return {
      duree,
      copie,
      octets: copie ? source.size : ((vise.bitrate + debitSon) * duree) / 8,
      lancer,
      fermer: () => input.dispose()
    };
  } catch (erreur) {
    input.dispose();
    throw erreur;
  }
}

export async function convertirPuce(
  source: File,
  format: Format,
  poids: Poids,
  onProgres: (pourcent: number) => void,
  arrete: () => boolean,
  cadre?: Cadre,
  passage?: Passage
): Promise<ArrayBuffer | null> {
  const travail = await preparer(source, format, poids, arrete, cadre, passage);
  if (!travail) return null;
  try {
    return await travail.lancer(undefined, (part) =>
      onProgres(Math.min(99, Math.round(part * 100)))
    );
  } finally {
    travail.fermer();
  }
}

/** Le poids se déduit du débit demandé ; seul le temps demande un essai */
export async function estimerPuce(
  source: File,
  format: Format,
  poids: Poids,
  arrete: () => boolean
): Promise<Estimation | null> {
  const travail = await preparer(source, format, poids, arrete);
  if (!travail) return null;
  try {
    const { duree, octets, copie } = travail;
    if (copie) return { octets, min: octets, max: octets, secondes: 0 };
    const fin = Math.min(ESSAI, duree);
    // Le démarrage de la puce ne compte qu'une fois : mesurer la suite
    let debut: [number, number] | null = null;
    let suite: [number, number] | null = null;
    const depart = performance.now();
    const essai = await travail.lancer(fin, (part) => {
      const point: [number, number] = [part, performance.now()];
      if (!debut && part > 0.2) debut = point;
      else suite = point;
    });
    if (!essai) return null;
    const total = performance.now() - depart;
    const [a, b] = [debut, suite] as ([number, number] | null)[];
    const rythme =
      a && b && b[0] - a[0] > 0.3 ? (b[1] - a[1]) / (b[0] - a[0]) : total;
    return {
      octets,
      min: octets,
      max: octets,
      secondes: (Math.max(rythme, total / 4) / 1000) * (duree / fin)
    };
  } finally {
    travail.fermer();
  }
}
