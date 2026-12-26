import { describe, expect, it } from 'vitest';
import type { Dimensions } from '../compresser-image/service';
import { echelleMaxi, pixelsMaxi, pourcentageMaxi } from './limite';

const recent = { surface: 67108864, cote: 16383 };
const ancien = { surface: 16777216, cote: 16383 };
const photo: Dimensions = [3213, 5712];

describe('taille maximale sur un appareil', () => {
  it('limite une photo de 18 Mpx à 185 % sur un iPhone récent', () => {
    expect(pourcentageMaxi([photo], recent)).toBe(185);
  });
  it('descend sous 100 % sur un ancien iPhone', () => {
    expect(pourcentageMaxi([photo], ancien)).toBe(90);
  });
  it('reste sous le plafond pour toutes les tailles de photo', () => {
    for (const limite of [recent, ancien])
      for (const [l, h] of [
        photo,
        [4032, 3024],
        [8064, 6048],
        [640, 480],
        [12000, 90]
      ]) {
        const p = pourcentageMaxi([[l, h]], limite) / 100;
        const [x, y] = [Math.round(l * p), Math.round(h * p)];
        expect(x * y).toBeLessThan(limite.surface);
        expect(Math.max(x, y)).toBeLessThanOrEqual(limite.cote);
      }
  });
  it('suit la plus grande image, et ne dépasse jamais 1000 %', () => {
    expect(pourcentageMaxi([[100, 100], photo], recent)).toBe(185);
    expect(pourcentageMaxi([[100, 100]], recent)).toBe(1000);
    expect(pourcentageMaxi([], recent)).toBe(1000);
  });
  it('garde un pourcentage utilisable pour une image immense', () => {
    expect(pourcentageMaxi([[60000, 60000]], ancien)).toBe(6);
  });
  it('limite aussi les pixels', () => {
    const [l, h] = pixelsMaxi([photo], recent, [0, 0], true);
    expect(l * h).toBeLessThan(recent.surface);
    expect(l / 3213).toBeCloseTo(echelleMaxi(photo, recent), 3);
    // Sans les proportions, un côté dépend de l'autre
    expect(pixelsMaxi([photo], recent, [8000, 1000], false)).toEqual([
      16383, 7969
    ]);
  });
});
