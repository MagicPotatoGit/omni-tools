import { describe, expect, it, vi } from 'vitest';
import { choisirFiltre, dureeFinale, type Reglages } from './service';

vi.mock('lib/ffmpeg', () => ({ runFFmpegTask: vi.fn() }));

const depart: Reglages = {
  debut: 1,
  fin: 5,
  largeur: 320,
  vitesse: 1,
  images: 10,
  repetition: 'simple'
};

describe('vidéo en GIF', () => {
  it('annonce la durée du GIF', () => {
    expect(dureeFinale(depart)).toBe(4);
    expect(dureeFinale({ ...depart, vitesse: 2 })).toBe(2);
    expect(dureeFinale({ ...depart, repetition: 'retour' })).toBe(7.8);
    expect(dureeFinale({ ...depart, repetition: 'boucle' })).toBe(3.5);
  });
  it('renonce au fondu sur un passage trop court', () => {
    const court = { ...depart, fin: 1.3, repetition: 'boucle' as const };
    expect(choisirFiltre(court)).not.toContain('xfade');
    expect(dureeFinale(court)).toBeCloseTo(0.3, 1);
  });
  it('règle la vitesse, le mouvement et la taille', () => {
    const filtre = choisirFiltre({ ...depart, vitesse: 1.5, images: 5 });
    expect(filtre).toContain('setpts=(PTS-STARTPTS)/1.5,fps=5');
    expect(filtre).toContain('min(320,iw)');
    expect(filtre).not.toMatch(/reverse|xfade/);
  });
  it('fond la fin dans le début pour la boucle', () => {
    expect(choisirFiltre({ ...depart, repetition: 'boucle' })).toContain(
      'duration=0.400:offset=3.000,trim=end_frame=35'
    );
    expect(choisirFiltre({ ...depart, repetition: 'retour' })).toContain(
      'reverse'
    );
  });
});
