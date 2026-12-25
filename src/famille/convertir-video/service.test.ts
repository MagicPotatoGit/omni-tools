import { describe, expect, it, vi } from 'vitest';
import { viser } from './puce';
import {
  choisirOptions,
  gourmand,
  lireDuree,
  lireImages,
  lireInstant,
  lireTemps,
  ordreExtraits,
  prevoirPoids
} from './service';

vi.mock('lib/ffmpeg', () => ({ resetFFmpeg: vi.fn(), runFFmpegTask: vi.fn() }));

const H264 =
  'Stream #0:0: Video: h264 (High), yuv420p(progressive), 1920x1080, 30 fps';
const AAC = 'Stream #0:1: Audio: aac (LC), 48000 Hz, stereo';
const HLG =
  'Stream #0:0: Video: hevc (Main 10), yuv420p10le(tv, bt2020nc/bt2020/arib-std-b67), 1080x1920, 59.94 fps';

describe('choisirOptions', () => {
  it('ne recalcule pas une vidéo déjà au bon format', () => {
    expect(choisirOptions(`${H264}\n${AAC}`, 'mp4', 'meilleur')).toContain(
      'copy'
    );
  });
  it('recalcule pour alléger, ou si le format l’impose', () => {
    for (const options of [
      choisirOptions(`${H264}\n${AAC}`, 'mp4', 'leger'),
      choisirOptions(`${H264}\n${AAC}`, 'webm', 'meilleur'),
      choisirOptions(HLG, 'mp4', 'meilleur')
    ])
      expect(options).not.toContain('copy');
  });
  it('traite vite le HDR des téléphones, avec soin en meilleure qualité', () => {
    expect(choisirOptions(HLG, 'mp4', 'normal')[1]).toMatch(/^fps=30.*eq=/);
    expect(choisirOptions(HLG, 'mp4', 'meilleur')[1]).toContain('tonemap');
  });
  it('repère les calculs trop gourmands pour un téléphone', () => {
    const uhd = HLG.replace('1080x1920', '3840x2160');
    const juger = (description: string, poids: 'normal' | 'meilleur') =>
      gourmand(description, poids, choisirOptions(description, 'mp4', poids));
    expect(juger(uhd, 'meilleur')).toBe(true);
    expect(juger(uhd, 'normal')).toBe(false);
    expect(juger(HLG, 'meilleur')).toBe(false);
    expect(juger(H264.replace('1920x1080', '3840x2160'), 'meilleur')).toBe(
      false
    );
  });
  it('refuse un fichier sans vidéo', () => {
    expect(() => choisirOptions(AAC, 'mp4', 'normal')).toThrow();
  });
});

describe('viser', () => {
  const tel = {
    largeur: 2160,
    hauteur: 3840,
    cadence: 59.94,
    debit: 17_000_000,
    codec: 'hevc'
  };
  it('réduit la taille et la cadence selon le réglage', () => {
    expect(viser(tel, 'leger')).toEqual({
      width: 720,
      height: 1280,
      frameRate: 30,
      bitrate: 1_500_000
    });
    expect(viser(tel, 'meilleur')).toEqual({
      width: 2160,
      height: 3840,
      frameRate: undefined,
      bitrate: 25_500_000
    });
  });
  it('n’alourdit pas une petite vidéo', () => {
    const petite = { ...tel, largeur: 640, hauteur: 361, debit: 800_000 };
    expect(viser(petite, 'normal')).toMatchObject({
      width: 640,
      height: 362,
      bitrate: 800_000
    });
  });
});

describe('estimation', () => {
  it('lit la durée de la vidéo', () => {
    expect(lireDuree('  Duration: 00:01:02.50, start: 0')).toBe(62.5);
    expect(lireDuree('  Duration: N/A')).toBe(0);
  });
  it('annonce un temps lisible', () => {
    expect([3, 21, 57, 95, 170, 400].map(lireTemps)).toEqual([
      'quelques secondes',
      '30 secondes',
      '1 min',
      '1 min 30',
      '3 min',
      '7 min'
    ]);
  });
  it("lit l'instant d'une image complète", () => {
    expect(
      lireInstant('#tb 0: 1/15360\n0,     127488,     128000,  512, 9, 0x1')
    ).toBeCloseTo(8.3333, 3);
    expect(lireInstant('')).toBeNull();
  });
  it('répartit les trois premiers extraits sur toute la vidéo', () => {
    expect(ordreExtraits(8)).toEqual([0, 3, 6, 1, 4, 7, 2, 5]);
    expect(ordreExtraits(3)).toEqual([0, 1, 2]);
  });
  it('lit le bilan de x264', () => {
    expect(
      lireImages(
        '[libx264 @ 0x1] frame I:1     Avg QP:20.10  size: 43210\n' +
          '[libx264 @ 0x1] frame P:8     Avg QP:23.00  size:  1000'
      )
    ).toEqual([
      { complete: true, nombre: 1, octets: 43210 },
      { complete: false, nombre: 8, octets: 8000 }
    ]);
  });
  it('ne compte pas une image complète par extrait', () => {
    const extrait = (octets: number) => ({
      octets: 100000 + 29 * octets,
      images: [
        { complete: true, nombre: 1, octets: 100000 },
        { complete: false, nombre: 29, octets: 29 * octets }
      ]
    });
    const stable = prevoirPoids(Array(5).fill(extrait(1000)), 1, 50, false);
    // 1 500 images : 6 complètes, et 1 000 octets pour les autres
    expect(stable.octets).toBe(6 * 100000 + 1500 * 1000);
    expect(stable.max).toBe(stable.octets);
    const varie = prevoirPoids(
      [extrait(100), extrait(9000), extrait(500)],
      1,
      50,
      false
    );
    expect(varie.max).toBeGreaterThan(varie.octets * 1.5);
    expect(varie.min).toBeLessThan(varie.octets / 1.5);
  });
});
