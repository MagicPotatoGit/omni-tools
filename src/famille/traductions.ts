import manquants from './textes/manquants.json';
import corrections from './textes/corrections.json';

type Noeud = { [cle: string]: Noeud | string };

const lire = (donnees: Noeud, cle: string) =>
  cle
    .split('.')
    .reduce<Noeud | string | undefined>(
      (noeud, morceau) =>
        typeof noeud === 'object' ? noeud[morceau] : undefined,
      donnees
    );

const ecrire = (donnees: Noeud, cle: string, texte: string) => {
  const morceaux = cle.split('.');
  const derniere = morceaux.pop()!;
  let noeud = donnees;
  for (const morceau of morceaux) {
    if (typeof noeud[morceau] !== 'object') noeud[morceau] = {};
    noeud = noeud[morceau] as Noeud;
  }
  noeud[derniere] = texte;
};

/**
 * Complète les traductions de l'auteur sans modifier ses fichiers :
 * - texte absent : on ajoute le nôtre ;
 * - texte maladroit : on le corrige seulement s'il n'a pas changé.
 * Une nouvelle traduction de l'auteur l'emporte donc toujours.
 */
export function completer(donnees: Noeud, espace: string): Noeud {
  const prefixe = `${espace}:`;
  for (const [cle, texte] of Object.entries(manquants)) {
    const chemin = cle.slice(prefixe.length);
    if (cle.startsWith(prefixe) && lire(donnees, chemin) === undefined)
      ecrire(donnees, chemin, texte);
  }
  for (const [cle, { avant, apres }] of Object.entries(corrections)) {
    const chemin = cle.slice(prefixe.length);
    if (cle.startsWith(prefixe) && lire(donnees, chemin) === avant)
      ecrire(donnees, chemin, apres);
  }
  return donnees;
}

/** Option `parse` de i18next-http-backend */
export function lireTraductions(
  contenu: string,
  langues?: string | string[],
  espaces?: string | string[]
): Noeud {
  const donnees = JSON.parse(contenu) as Noeud;
  return String(langues) === 'fr'
    ? completer(donnees, String(espaces))
    : donnees;
}
