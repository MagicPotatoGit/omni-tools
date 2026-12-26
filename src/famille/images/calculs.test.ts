import { describe, expect, it } from 'vitest';
import { areColorsSimilar } from 'utils/color';
import { deplacement, effacerCouleur, sinCos, tournee } from './calculs';

describe('rotation', () => {
  it('échange exactement les côtés à chaque quart de tour', () => {
    for (const a of [90, -90, 270, 450])
      expect(tournee([3213, 5712], a)).toEqual([5712, 3213]);
    for (const a of [0, 180, -180, 360])
      expect(tournee([3213, 5712], a)).toEqual([3213, 5712]);
    expect(sinCos(90).map((n) => n + 0)).toEqual([1, 0]);
  });
  it('agrandit le cadre pour un angle libre', () => {
    expect(tournee([100, 100], 45)).toEqual([142, 142]);
    expect(tournee([400, 200], -10)).toEqual(tournee([400, 200], 10));
  });
});

describe('SVG pivoté', () => {
  it('recentre le dessin dans le cadre agrandi', () => {
    expect(deplacement([300, 200], 90)).toBe(
      'translate(100 150) rotate(90) translate(-150 -100)'
    );
  });
});

describe('couleur rendue transparente', () => {
  it("donne le même résultat que le calcul de l'auteur", () => {
    const blanc: [number, number, number] = [255, 255, 255];
    for (const tolerance of [0, 10, 40, 100])
      for (const gris of [0, 100, 200, 204, 230, 255]) {
        const pixel = new Uint8ClampedArray([gris, gris, gris, 255]);
        effacerCouleur(pixel, blanc, tolerance);
        expect(pixel[3] === 0).toBe(
          areColorsSimilar([gris, gris, gris], blanc, tolerance)
        );
      }
  });
});
