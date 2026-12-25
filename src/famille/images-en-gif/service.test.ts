import { describe, expect, it, vi } from 'vitest';
import { filtreVitesse } from '../vitesses';
import { ordre } from './service';

vi.mock('lib/ffmpeg', () => ({ runFFmpegTask: vi.fn() }));

describe('images en GIF', () => {
  it('fait l’aller-retour sans répéter les images des bouts', () => {
    expect(ordre(4, 'simple')).toEqual([0, 1, 2, 3]);
    expect(ordre(4, 'retour')).toEqual([0, 1, 2, 3, 2, 1]);
    expect(ordre(2, 'retour')).toEqual([0, 1]);
    expect(ordre(1, 'retour')).toEqual([0]);
  });
});

describe('vitesse du son', () => {
  it('reste dans les limites du filtre', () => {
    expect(filtreVitesse(1.5)).toBe('atempo=1.5');
    expect(filtreVitesse(4)).toBe('atempo=2,atempo=2');
    expect(filtreVitesse(0.25)).toBe('atempo=0.5,atempo=0.5');
  });
});
