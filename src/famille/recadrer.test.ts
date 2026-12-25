import { describe, expect, it, vi } from 'vitest';
import { versPixels } from './RecadrerVideo';

vi.mock('lib/ffmpeg', () => ({ resetFFmpeg: vi.fn(), runFFmpegTask: vi.fn() }));

describe('versPixels', () => {
  const zone = (x: number, y: number, width: number, height: number) =>
    versPixels({ unit: '%', x, y, width, height }, 1080, 1919);
  it('donne des tailles paires, toujours dans la vidéo', () => {
    expect(zone(10, 10, 50, 50)).toEqual({
      left: 108,
      top: 192,
      width: 540,
      height: 960
    });
    for (const c of [zone(0, 0, 100, 100), zone(33.3, 66.7, 66.7, 33.3)]) {
      expect((c.width % 2) + (c.height % 2)).toBe(0);
      expect(c.left + c.width).toBeLessThanOrEqual(1080);
      expect(c.top + c.height).toBeLessThanOrEqual(1919);
    }
  });
});
