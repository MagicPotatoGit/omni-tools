import { limiteAppareil } from './limite';

/** Erreur dont le message dit quoi faire ; il s'affiche tel quel */
export class Refus extends Error {}

export const TROP_GRANDE =
  "trop grande pour cet appareil. Réduisez-la d'abord dans « Redimensionner une image », ou faites-le sur un ordinateur.";

export type Photo = {
  image: HTMLImageElement;
  largeur: number;
  hauteur: number;
  /** Rend la mémoire ; l'image ne sert plus ensuite */
  fermer: () => void;
};

/** Décode une image, à garder ouverte tant que l'on s'en sert */
export async function ouvrir(fichier: File): Promise<Photo> {
  const adresse = URL.createObjectURL(fichier);
  const image = new Image();
  const fermer = () => {
    image.removeAttribute('src');
    URL.revokeObjectURL(adresse);
  };
  try {
    image.src = adresse;
    await image.decode();
    return {
      image,
      largeur: image.naturalWidth,
      hauteur: image.naturalHeight,
      fermer
    };
  } catch {
    fermer();
    throw new Refus(
      "cette image ne s'ouvre pas dans ce navigateur. Essayez-en une autre, ou un autre navigateur."
    );
  }
}

/** Les seuls formats que les navigateurs savent écrire */
const ECRITS = ['image/jpeg', 'image/png', 'image/webp'];

const nommer = (source: File, type: string, suffixe: string) =>
  type === source.type && !suffixe
    ? source.name
    : `${source.name.replace(/\.[^.]+$/, '')}${suffixe}.${type
        .replace('image/', '')
        .replace('jpeg', 'jpg')}`;

/**
 * Dessine puis enregistre une image. La toile est vidée à la fin : sans cela,
 * Safari garde sa mémoire et finit par tout refuser.
 */
export async function dessinerFichier(
  source: File,
  [largeur, hauteur]: [number, number],
  dessin: (ctx: CanvasRenderingContext2D) => void,
  {
    trop,
    type = source.type,
    qualite,
    suffixe = '',
    ensuite
  }: {
    /** Que faire si l'image est trop grande pour l'appareil */
    trop: string;
    type?: string;
    /** De 0 à 1, pour un JPG ou un WebP */
    qualite?: number;
    /** Ajouté au nom du fichier */
    suffixe?: string;
    /** Dernière occasion d'utiliser la toile */
    ensuite?: (toile: HTMLCanvasElement) => void;
  }
): Promise<File> {
  if (largeur * hauteur > limiteAppareil().surface) throw new Refus(trop);
  const toile = document.createElement('canvas');
  try {
    toile.width = largeur;
    toile.height = hauteur;
    const ctx = toile.getContext('2d');
    if (!ctx) throw new Refus(trop);
    dessin(ctx);
    const blob = await new Promise<Blob | null>((suite) =>
      toile.toBlob(suite, ECRITS.includes(type) ? type : 'image/png', qualite)
    );
    if (!blob?.size) throw new Refus(trop);
    ensuite?.(toile);
    // Safari écrit du PNG quand on lui demande du WebP
    return new File([blob], nommer(source, blob.type, suffixe), {
      type: blob.type
    });
  } finally {
    toile.width = toile.height = 0;
  }
}
