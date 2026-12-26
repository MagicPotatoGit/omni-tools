import type { Dimensions } from '../compresser-image/service';
import { estTactile } from '../fichiers';

/** Ce qu'une toile du navigateur peut contenir, en pixels */
export type Limite = { surface: number; cote: number };

/** iPhone récents, puis anciens. Un dépassement ne donne aucune image. */
const SURFACES_TELEPHONE = [8192 * 8192, 4096 * 4096];
/** Un ordinateur accepte plus, mais 134 Mpx occupent déjà 512 Mo */
const SURFACE_ORDINATEUR = 2 ** 27;
/** Le format WebP ne va pas plus loin ; les autres sont à l'aise */
const COTE = 16383;
/** Rester juste au bord échouerait dès que la mémoire manque un peu */
const MARGE = 0.95;

function accepte(surface: number): boolean {
  const toile = document.createElement('canvas');
  try {
    const cote = Math.sqrt(surface);
    toile.width = cote;
    toile.height = cote;
    const ctx = toile.getContext('2d');
    if (!ctx) return false;
    ctx.fillRect(cote - 1, cote - 1, 1, 1);
    return ctx.getImageData(cote - 1, cote - 1, 1, 1).data[3] === 255;
  } catch {
    return false;
  } finally {
    toile.width = toile.height = 0;
  }
}

let connue: Limite | undefined;

/**
 * Le téléphone est essayé une fois, pour de vrai : le numéro de version annoncé
 * par le navigateur n'est pas fiable.
 */
export function limiteAppareil(): Limite {
  connue ??= {
    surface: estTactile()
      ? SURFACES_TELEPHONE.find(accepte) ?? 2048 * 2048
      : SURFACE_ORDINATEUR,
    cote: COTE
  };
  return connue;
}

/** Agrandissement possible, marge comprise : 1,86 pour 186 % */
export const echelleMaxi = ([l, h]: Dimensions, { surface, cote }: Limite) =>
  Math.min(Math.sqrt((surface * MARGE) / (l * h)), cote / Math.max(l, h));

/** Le plus grand pourcentage qui passe pour toutes ces images, de 5 en 5 */
export function pourcentageMaxi(images: Dimensions[], limite: Limite): number {
  const maxi = Math.min(
    1000,
    ...images.map((d) => Math.floor(echelleMaxi(d, limite) * 100))
  );
  return maxi < 10 ? Math.max(1, maxi) : maxi - (maxi % 5);
}

/** Plus grandes largeur et hauteur, chacune selon l'autre côté */
export function pixelsMaxi(
  images: Dimensions[],
  limite: Limite,
  [largeur, hauteur]: Dimensions,
  garder: boolean
): Dimensions {
  const { surface, cote } = limite;
  if (!images.length) return [cote, cote];
  if (garder)
    return [0, 1].map((rang) =>
      Math.min(
        ...images.map((d) =>
          Math.max(1, Math.floor(d[rang] * echelleMaxi(d, limite)))
        )
      )
    ) as Dimensions;
  return [hauteur, largeur].map((autre) =>
    Math.max(
      1,
      Math.min(cote, Math.floor((surface * MARGE) / Math.max(1, autre)))
    )
  ) as Dimensions;
}
