import { describe, expect, it } from 'vitest';
import { ecrireInstant, lireInstant, sommets } from './onde';

describe('découper un audio', () => {
  it('écrit et relit un instant', () => {
    expect(ecrireInstant(83.4)).toBe('1:23,4');
    expect(ecrireInstant(59.98)).toBe('1:00,0');
    expect(ecrireInstant(3725)).toBe('1:02:05,0');
    for (const s of [0, 0.1, 83.4, 3725.6])
      expect(lireInstant(ecrireInstant(s))).toBeCloseTo(s, 5);
  });
  it('accepte plusieurs écritures, refuse le reste', () => {
    expect(lireInstant('1:23')).toBe(83);
    expect(lireInstant('83.4')).toBeCloseTo(83.4);
    expect(lireInstant('00:01:30')).toBe(90);
    for (const t of ['', 'abc', '1:', '-3']) expect(lireInstant(t)).toBeNull();
  });
  it('dessine les pics, même d’un son faible', () => {
    const son = new Float32Array(100);
    son[10] = 0.1;
    son[90] = -0.2;
    expect(sommets(son, 4).map((n) => +n.toFixed(2))).toEqual([0.5, 0, 0, 1]);
    expect(sommets(new Float32Array(10), 2)).toEqual([0, 0]);
  });
});
