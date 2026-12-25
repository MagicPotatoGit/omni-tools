// Régénère src/famille/icones.json : les dessins des icônes, embarqués dans le
// site pour ne plus appeler api.iconify.design depuis le navigateur.
// Usage : node src/famille/generer-icones.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const lire = (dossier) =>
  readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    const chemin = join(dossier, e.name);
    if (e.isDirectory()) return lire(chemin);
    return /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [chemin] : [];
  });

const collections = [
  'mdi',
  'mdi-light',
  'ic',
  'material-symbols',
  'material-symbols-light',
  'fluent',
  'fluent-mdl2',
  'solar',
  'ph',
  'tabler',
  'carbon',
  'lets-icons',
  'icon-park-outline',
  'lsicon',
  'streamline-plump',
  'ix',
  'iconoir',
  'hugeicons'
];
// Icônes affichées par nos propres écrans : elles sont aussi dans src/
const motif = new RegExp(
  `['"\`]((?:${collections.join('|')}):[a-z0-9-]+)['"\`]`,
  'g'
);
const parCollection = {};
for (const fichier of lire('src')) {
  for (const [, icone] of readFileSync(fichier, 'utf8').matchAll(motif)) {
    const [collection, nom] = icone.split(':');
    (parCollection[collection] ??= new Set()).add(nom);
  }
}

const resultat = [];
for (const collection of Object.keys(parCollection).sort()) {
  const noms = [...parCollection[collection]].sort();
  const url = `https://api.iconify.design/${collection}.json?icons=${noms.join(
    ','
  )}`;
  const donnees = await (await fetch(url)).json();
  if (donnees.not_found)
    console.warn(collection, 'introuvables :', donnees.not_found);
  delete donnees.lastModified;
  resultat.push(donnees);
}
writeFileSync(
  'src/famille/icones.json',
  JSON.stringify(resultat, null, 1) + '\n'
);
console.log(
  resultat.reduce((n, c) => n + Object.keys(c.icons).length, 0),
  'icônes embarquées'
);
