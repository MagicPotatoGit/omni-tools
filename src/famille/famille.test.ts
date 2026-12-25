import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tools, getToolsByCategory } from '../tools';
import { CATEGORIES } from './config';
import { adressesFamille } from './outils';
import { EN_DUR } from './textes/en-dur';
import { remplacer } from './remplacer';
import icones from './icones.json';

type Collection = { prefix: string; icons: object; aliases?: object };

const t = ((cle: string) => cle) as unknown as Parameters<
  typeof getToolsByCategory
>[1];

describe('Les Outils de la Famille', () => {
  it('retrouve les 38 adresses de la liste blanche, et rien d’autre', () => {
    expect(adressesFamille).toHaveLength(38);
    expect(tools.map(({ path }) => path)).toEqual(adressesFamille);
  });

  it('affiche exactement 5 catégories', () => {
    expect(CATEGORIES).toHaveLength(5);
    expect(
      getToolsByCategory([], t)
        .map(({ type }) => type)
        .sort()
    ).toEqual(CATEGORIES.map(({ type }) => type).sort());
  });

  it.each(Object.keys(EN_DUR))('francise encore %s', (fichier) => {
    expect(existsSync(fichier)).toBe(true);
    const source = readFileSync(fichier, 'utf8');
    expect(remplacer(source, EN_DUR[fichier]).introuvables).toEqual([]);
  });

  it('embarque toutes les icônes affichées', () => {
    const presentes = new Set(
      (icones as Collection[]).flatMap(({ prefix, icons, aliases }) =>
        Object.keys({ ...icons, ...aliases }).map((nom) => `${prefix}:${nom}`)
      )
    );
    const utilisees = [
      ...CATEGORIES.map(({ icone }) => icone),
      ...tools.map(({ icon }) => icon as string)
    ];
    expect(utilisees.filter((icone) => !presentes.has(icone))).toEqual([]);
  });
});
