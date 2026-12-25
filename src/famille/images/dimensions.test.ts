import { describe, expect, it } from 'vitest';
import { prevoir } from './dimensions';

const base = {
  resizeMethod: 'percentage' as const,
  dimensionType: 'width' as const,
  width: '800',
  height: '600',
  percentage: '50',
  maintainAspectRatio: true
};

describe('dimensions prévues', () => {
  it('suit le pourcentage', () => {
    expect(prevoir([4000, 3001], base)).toEqual([2000, 1501]);
  });
  it('garde les proportions en pixels', () => {
    const pixels = { ...base, resizeMethod: 'pixels' as const };
    expect(prevoir([4000, 3000], pixels)).toEqual([800, 600]);
    expect(
      prevoir([4000, 2000], { ...pixels, dimensionType: 'height' })
    ).toEqual([1200, 600]);
    expect(
      prevoir([4000, 2000], { ...pixels, maintainAspectRatio: false })
    ).toEqual([800, 600]);
  });
});
