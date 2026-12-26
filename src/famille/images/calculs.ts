import type { Dimensions } from '../compresser-image/service';

const RADIAN = Math.PI / 180;

/** Un quart de tour doit tomber juste, sinon les bords deviennent flous */
export function sinCos(degres: number): [sin: number, cos: number] {
  const a = degres * RADIAN;
  return degres % 90 === 0
    ? [Math.round(Math.sin(a)), Math.round(Math.cos(a))]
    : [Math.sin(a), Math.cos(a)];
}

/** Taille qu'il faut pour contenir toute l'image une fois tournée */
export function tournee([l, h]: Dimensions, degres: number): Dimensions {
  const [sin, cos] = sinCos(degres).map(Math.abs);
  return [Math.ceil(l * cos + h * sin), Math.ceil(l * sin + h * cos)];
}

/** Rend transparents les pixels proches d'une couleur, comme chez l'auteur */
export function effacerCouleur(
  pixels: Uint8ClampedArray,
  [r, v, b]: [number, number, number],
  tolerance: number
) {
  const maxi = ((tolerance / 100) * 510) ** 2;
  for (let i = 0; i < pixels.length; i += 4) {
    const [dr, dv, db] = [pixels[i] - r, pixels[i + 1] - v, pixels[i + 2] - b];
    if (dr * dr + dv * dv + db * db <= maxi) pixels[i + 3] = 0;
  }
}

/** Tourne autour du milieu, puis recentre dans le cadre agrandi */
export function deplacement(taille: Dimensions, degres: number): string {
  const [largeur, hauteur] = tournee(taille, degres);
  const [l, h] = taille;
  return `translate(${largeur / 2} ${
    hauteur / 2
  }) rotate(${degres}) translate(${-l / 2} ${-h / 2})`;
}

/** Tourne un dessin SVG dans un cadre agrandi ; chez l'auteur, il est coupé */
export function pivoterSvg(texte: string, taille: Dimensions, degres: number) {
  const [l, h] = taille;
  const [largeur, hauteur] = tournee(taille, degres);
  const espace = 'http://www.w3.org/2000/svg';
  const doc = new DOMParser().parseFromString(texte, 'image/svg+xml');
  const dessin = doc.documentElement;
  if (!dessin.getAttribute('viewBox'))
    dessin.setAttribute('viewBox', `0 0 ${l} ${h}`);
  dessin.setAttribute('width', String(l));
  dessin.setAttribute('height', String(h));
  const cadre = doc.createElementNS(espace, 'svg');
  cadre.setAttribute('width', String(largeur));
  cadre.setAttribute('height', String(hauteur));
  cadre.setAttribute('viewBox', `0 0 ${largeur} ${hauteur}`);
  const groupe = doc.createElementNS(espace, 'g');
  groupe.setAttribute('transform', deplacement(taille, degres));
  doc.replaceChild(cadre, dessin);
  groupe.appendChild(dessin);
  cadre.appendChild(groupe);
  return new XMLSerializer().serializeToString(doc);
}
