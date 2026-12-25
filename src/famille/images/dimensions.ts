import type { InitialValuesType } from 'pages/tools/image/generic/resize/types';
import type { Dimensions } from '../compresser-image/service';

/** Dimensions que donnera l'outil de l'auteur avec ces réglages */
export function prevoir([l, h]: Dimensions, v: InitialValuesType): Dimensions {
  const [largeur, hauteur] = [Number(v.width), Number(v.height)];
  if (v.resizeMethod === 'percentage') {
    const echelle = Number(v.percentage) / 100;
    return [Math.round(l * echelle), Math.round(h * echelle)];
  }
  if (!v.maintainAspectRatio) return [largeur, hauteur];
  return v.dimensionType === 'width'
    ? [largeur, Math.round((largeur / l) * h)]
    : [Math.round((hauteur / h) * l), hauteur];
}
