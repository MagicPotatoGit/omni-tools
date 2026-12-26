import { describe, expect, it } from 'vitest';
import { contenir, depuisEcran, enCarre, versEcran } from './cadre';

describe('cadre de recadrage', () => {
  it('fait l’aller-retour entre l’écran et la photo', () => {
    const z = { x: 803, y: 1428, width: 1607, height: 2857 };
    expect(depuisEcran(versEcran(z, 3213, 5712), 3213, 5712)).toEqual(z);
  });
  it('ne sort jamais de la photo', () => {
    expect(
      contenir({ x: 900, y: -5, width: 400, height: 0 }, 1000, 800)
    ).toEqual({ x: 900, y: 0, width: 100, height: 1 });
    expect(
      contenir({ x: 5000, y: 0, width: 10, height: 10 }, 1000, 800)
    ).toEqual({ x: 999, y: 0, width: 1, height: 10 });
  });
  it('commence par un vrai rond, au milieu', () => {
    expect(enCarre({ x: 100, y: 0, width: 300, height: 100 })).toEqual({
      x: 200,
      y: 0,
      width: 100,
      height: 100
    });
  });
});
