import { beforeEach, describe, expect, it, vi } from 'vitest';
import imageCompression from 'browser-image-compression';
import { compresser, retrecir } from './service';

vi.mock('browser-image-compression', () => ({ default: vi.fn() }));
vi.mock(
  'browser-image-compression/dist/browser-image-compression.js?url',
  () => ({ default: '/moteur.js' })
);

const KO = 1024;
const photo = (ko: number, type = 'image/jpeg') =>
  new File([new Uint8Array(ko * KO)], 'photo.jpg', { type });
const moteur = vi.mocked(imageCompression);

describe('compresser une image', () => {
  beforeEach(() => {
    moteur.mockReset();
    vi.stubGlobal(
      'Image',
      class {
        naturalWidth = 3024;
        naturalHeight = 4032;
        onload?: () => void;
        set src(_: string) {
          queueMicrotask(() => this.onload?.());
        }
      }
    );
    URL.createObjectURL = () => 'blob:x';
    URL.revokeObjectURL = () => {};
    // Poids proportionnel au nombre de pixels et à la qualité
    moteur.mockImplementation(async (_, o) =>
      photo(
        Math.ceil(
          4000 *
            ((o.maxWidthOrHeight ?? 4032) / 4032) ** 2 *
            (o.initialQuality ?? 1)
        )
      )
    );
  });

  it('ne touche à rien si les réglages ne demandent rien', async () => {
    const source = photo(3500);
    const r = await compresser(source, { cote: 0, qualite: 100, maxi: 5 });
    expect(r.fichier).toBe(source);
    expect(moteur).not.toHaveBeenCalled();
  });
  it('garde les dimensions d’origine quand on le demande', async () => {
    await compresser(photo(3500), { cote: 0, qualite: 80, maxi: 5 });
    expect(moteur).toHaveBeenCalledTimes(1);
    expect(moteur.mock.calls[0][1]).toMatchObject({
      maxWidthOrHeight: 4032,
      initialQuality: 0.8,
      preserveExif: true
    });
  });
  it('tient toujours sous le poids demandé, et le signale', async () => {
    for (const maxi of [1, 0.3, 0.1]) {
      const r = await compresser(photo(3500), { cote: 0, qualite: 100, maxi });
      expect(r.fichier.size).toBeLessThanOrEqual(maxi * 1024 * KO);
      expect(r.force).toBe(true);
    }
  });
  it('rend l’original si le résultat est plus lourd', async () => {
    const source = photo(100);
    const r = await compresser(source, { cote: 0, qualite: 80, maxi: 1 });
    expect(r.fichier).toBe(source);
  });
  it('garde la meilleure qualité qui tient, sans rétrécir', async () => {
    const r = await compresser(photo(3900), { cote: 0, qualite: 100, maxi: 3 });
    expect(r.fichier.size).toBeGreaterThan(2.7 * 1024 * KO);
    for (const [, o] of moteur.mock.calls)
      expect(o.maxWidthOrHeight).toBe(4032);
  });
  it('rétrécit un peu plus que le strict nécessaire', () => {
    expect(retrecir(1000, 400, 100)).toBe(485);
  });
});
