import { relative } from 'node:path';
import type { Plugin } from 'vite';
import { EN_DUR } from './textes/en-dur';
import { remplacer } from './remplacer';
import { preparerMoteurs } from './moteurs';

/** Francise le code de l'auteur à la compilation et prépare les moteurs */
export function pluginFamille(): Plugin {
  let racine = process.cwd();
  return {
    name: 'outils-famille',
    enforce: 'pre',
    // Les tests de l'auteur vérifient ses textes anglais : on n'y touche pas
    apply: () => !process.env.VITEST,
    configResolved: (config) => {
      racine = config.root;
    },
    buildStart: () => preparerMoteurs(racine),
    transform(source, id) {
      const fichier = relative(racine, id.split('?')[0]).replace(/\\/g, '/');
      const remplacements = EN_DUR[fichier];
      if (!remplacements) return null;
      const { resultat, introuvables } = remplacer(source, remplacements);
      if (introuvables.length > 0)
        this.error(
          `Textes introuvables dans ${fichier}, à revoir dans ` +
            `src/famille/textes/en-dur.ts :\n- ${introuvables.join('\n- ')}`
        );
      return { code: resultat, map: null };
    }
  };
}
