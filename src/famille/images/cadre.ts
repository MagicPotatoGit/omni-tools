import type { PercentCrop } from 'react-image-crop';

/** Cadre en pixels de la photo */
export type Zone = { x: number; y: number; width: number; height: number };

const entre = (n: number, mini: number, maxi: number) =>
  Math.min(maxi, Math.max(mini, Math.round(n)));

/** Garde le cadre dans la photo, avec au moins un pixel */
export function contenir(z: Zone, largeur: number, hauteur: number): Zone {
  const x = entre(z.x, 0, largeur - 1);
  const y = entre(z.y, 0, hauteur - 1);
  return {
    x,
    y,
    width: entre(z.width, 1, largeur - x),
    height: entre(z.height, 1, hauteur - y)
  };
}

export const depuisEcran = (c: PercentCrop, l: number, h: number): Zone =>
  contenir(
    {
      x: (c.x * l) / 100,
      y: (c.y * h) / 100,
      width: (c.width * l) / 100,
      height: (c.height * h) / 100
    },
    l,
    h
  );

export const versEcran = (z: Zone, l: number, h: number): PercentCrop => ({
  unit: '%',
  x: (z.x / l) * 100,
  y: (z.y / h) * 100,
  width: (z.width / l) * 100,
  height: (z.height / h) * 100
});

/** Un vrai rond d'abord, au milieu du cadre ; il s'étire ensuite */
export function enCarre(z: Zone): Zone {
  const cote = Math.min(z.width, z.height);
  return {
    x: Math.round(z.x + (z.width - cote) / 2),
    y: Math.round(z.y + (z.height - cote) / 2),
    width: cote,
    height: cote
  };
}
