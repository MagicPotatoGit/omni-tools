import { fetchFile } from '@ffmpeg/util';
import { runFFmpegTask } from 'lib/ffmpeg';
import {
  AUDIO_FORMATS,
  type AudioFormat
} from 'pages/tools/converters/audio-converter/types';
import { getFileExtension } from 'utils/file';
import { avecVideo } from '../convertir-video/service';
import { taille } from '../fichiers';
import { filtreVitesse } from '../vitesses';

export const ACCEPTE = 'audio/* .mp3 .m4a .aac .ogg .wav .flac .caf .amr'.split(
  ' '
);

export type Qualite = 'mini' | 'voix' | 'musique' | 'meilleur';

/** Une voix se contente d'un seul canal et de peu d'aigus, pas une musique */
const REGLAGES: Record<Qualite, { debit: number; voix: boolean }> = {
  mini: { debit: 32, voix: true },
  voix: { debit: 48, voix: true },
  musique: { debit: 128, voix: false },
  meilleur: { debit: 192, voix: false }
};

/** WAV et FLAC gardent tout : la qualité ne s'y règle pas */
export const reglable = (format: AudioFormat) =>
  AUDIO_FORMATS[format].bitrate !== null;

/** Mesuré : le MP3 suit le débit demandé, AAC et OGG restent souvent dessous */
export const poidsParMinute = (format: AudioFormat, qualite: Qualite) => {
  if (format === 'wav') return 'Environ 5 à 10 Mo par minute.';
  if (format === 'flac') return 'Environ 3 à 6 Mo par minute.';
  const { debit, voix } = REGLAGES[qualite];
  const dizaines = Math.round((debit * 1000 * 60) / 8 / 10240);
  return `${format === 'mp3' || voix ? 'Environ' : "Jusqu'à"} ${taille(
    dizaines * 10240
  )} par minute.`;
};

export const choisirOptions = (
  format: AudioFormat,
  qualite: Qualite
): string[] => {
  const codec = ['-c:a', AUDIO_FORMATS[format].codec];
  if (!reglable(format)) return codec;
  const { debit, voix } = REGLAGES[qualite];
  return [
    // Pas de pochette dans un enregistrement de voix
    ...(voix ? ['-vn', '-ac', '1', '-ar', '24000'] : []),
    ...codec,
    '-b:a',
    `${debit}k`
  ];
};

export async function convertirAudio(
  source: File,
  format: AudioFormat,
  qualite: Qualite,
  /** Début et fin du passage à garder, en secondes */
  passage?: [number, number],
  vitesse = 1
): Promise<File> {
  const extension = getFileExtension(source.name).toLowerCase();
  const memeFormat = !passage && vitesse === 1 && extension === format;
  if (memeFormat && (!reglable(format) || qualite === 'meilleur'))
    return source;

  return runFFmpegTask(async ({ ffmpeg, tempFile }) => {
    const entree = tempFile(extension ? `.${extension}` : '');
    const sortie = tempFile(`.${format}`);
    await ffmpeg.writeFile(entree, await fetchFile(source));
    const code = await ffmpeg.exec([
      '-i',
      entree,
      ...(passage
        ? ['-ss', passage[0].toFixed(3), '-to', passage[1].toFixed(3)]
        : []),
      ...(vitesse === 1 ? [] : ['-filter:a', filtreVitesse(vitesse)]),
      ...choisirOptions(format, qualite),
      sortie
    ]);
    if (code !== 0) throw new Error(`ffmpeg : code ${code}`);
    const donnees = new Uint8Array(
      (await ffmpeg.readFile(sortie)) as Uint8Array
    );
    // Déjà plus léger que demandé : le recalculer l'abîmerait pour rien
    if (memeFormat && donnees.length >= source.size) return source;
    const nom = source.name.replace(/\.[^.]+$/, '');
    const suite = passage
      ? '-découpé'
      : vitesse !== 1
        ? `-x${String(vitesse).replace('.', ',')}`
        : memeFormat
          ? '-léger'
          : '';
    return new File([donnees], `${nom}${suite}.${format}`, {
      type: AUDIO_FORMATS[format].mimeType
    });
  });
}

export class SansSon extends Error {}

/** Le son d'une vidéo, lue au fur et à mesure pour ménager la mémoire */
export function extraireAudio(
  source: File,
  format: AudioFormat,
  qualite: Qualite
): Promise<File> {
  return avecVideo(
    source,
    async ({ ffmpeg, tempFile, entree, description, lancer }) => {
      const son = description.match(/Stream #.*Audio: .*/)?.[0];
      if (!son) throw new SansSon();
      const sortie = tempFile(`.${format}`);
      const copie =
        format === 'aac' && qualite === 'meilleur' && /Audio: aac/.test(son);
      const { code } = await lancer([
        ...['-i', entree, '-map', '0:a:0', '-map_metadata', '-1'],
        // Déjà en AAC : le son d'origine, sans perte
        ...(copie ? ['-c', 'copy'] : choisirOptions(format, qualite)),
        sortie
      ]);
      if (code !== 0) throw new Error(`ffmpeg : code ${code}`);
      const donnees = (await ffmpeg.readFile(sortie)) as Uint8Array;
      return new File(
        [new Uint8Array(donnees)],
        `${source.name.replace(/\.[^.]+$/, '')}.${format}`,
        { type: AUDIO_FORMATS[format].mimeType }
      );
    }
  );
}
