import { beforeEach, describe, expect, it, vi } from 'vitest';
import { choisirOptions, convertirAudio, poidsParMinute } from './service';

const moteur = vi.hoisted(() => ({ code: 0, taille: 10, appels: 0 }));
vi.mock('lib/ffmpeg', () => ({
  runFFmpegTask: (tache: (c: object) => Promise<File>) => {
    moteur.appels++;
    return tache({
      tempFile: (e: string) => `x${e}`,
      ffmpeg: {
        writeFile: async () => true,
        exec: async () => moteur.code,
        readFile: async () => new Uint8Array(moteur.taille)
      }
    });
  }
}));
vi.mock('@ffmpeg/util', () => ({ fetchFile: async () => new Uint8Array() }));

const fichier = (nom: string, taille = 100) =>
  new File([new Uint8Array(taille)], nom);

describe('convertir un audio', () => {
  beforeEach(() => {
    Object.assign(moteur, { code: 0, taille: 10, appels: 0 });
  });

  it('passe la voix sur un seul canal, pas la musique', () => {
    expect(choisirOptions('mp3', 'voix').join(' ')).toBe(
      '-vn -ac 1 -ar 24000 -c:a libmp3lame -b:a 48k'
    );
    expect(choisirOptions('mp3', 'musique')).not.toContain('-ac');
  });
  it('ignore la qualité pour les formats sans perte', () => {
    expect(choisirOptions('wav', 'mini')).toEqual(['-c:a', 'pcm_s16le']);
  });
  it('annonce un poids par minute selon le format', () => {
    expect(poidsParMinute('mp3', 'mini')).toBe('Environ 230 Ko par minute.');
    expect(poidsParMinute('mp3', 'voix')).toBe('Environ 350 Ko par minute.');
    expect(poidsParMinute('mp3', 'meilleur')).toBe(
      'Environ 1,4 Mo par minute.'
    );
    expect(poidsParMinute('ogg', 'musique')).toBe("Jusqu'à 940 Ko par minute.");
    expect(poidsParMinute('wav', 'voix')).toContain('5 à 10 Mo');
  });
  it('allège un MP3 déjà en MP3', async () => {
    const f = await convertirAudio(fichier('memo.MP3'), 'mp3', 'voix');
    expect([f.name, f.size]).toEqual(['memo-léger.mp3', 10]);
  });
  it('rend l’original s’il est déjà plus léger', async () => {
    moteur.taille = 200;
    const source = fichier('memo.mp3');
    expect(await convertirAudio(source, 'mp3', 'voix')).toBe(source);
  });
  it('ne recalcule pas en meilleure qualité dans le même format', async () => {
    const source = fichier('memo.mp3');
    expect(await convertirAudio(source, 'mp3', 'meilleur')).toBe(source);
    expect(moteur.appels).toBe(0);
  });
  it('garde un passage, même dans le même format', async () => {
    const f = await convertirAudio(
      fichier('memo.mp3', 5),
      'mp3',
      'meilleur',
      [1, 2.5]
    );
    expect(f.name).toBe('memo-découpé.mp3');
    expect(moteur.appels).toBe(1);
  });
  it('signale un échec du moteur', async () => {
    moteur.code = 1;
    await expect(
      convertirAudio(fichier('memo.m4a'), 'mp3', 'voix')
    ).rejects.toThrow('code 1');
  });
});
