import { describe, expect, it, vi } from 'vitest';
import { choisirOptions } from './service';

vi.mock('lib/ffmpeg', () => ({ runFFmpegTask: vi.fn() }));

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
  it('refuse un fichier sans vidéo', () => {
    expect(() => choisirOptions(AAC, 'mp4', 'normal')).toThrow();
  });
});
