import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync
} from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Moteurs trop lourds pour Git : récupérés une fois à la compilation, contrôlés
 * par leur empreinte, puis servis par notre site. Les visiteurs ne contactent
 * donc plus les serveurs d'origine.
 *
 * Après une mise à jour de tesseract.js ou de @imgly/background-removal,
 * vérifier que les versions ci-dessous correspondent toujours.
 */
interface Fichier {
  chemin: string;
  url: string;
  sha256: string;
}

const LANGUES = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data';
const DETOURAGE =
  'https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist';

const FICHIERS: Fichier[] = [
  {
    // Ghostscript : compresser et protéger un PDF
    chemin: 'gs-worker.wasm',
    url: 'https://cdn-wasm.b-cdn.net/gs-worker.wasm',
    sha256: '2d093d358b088dfa678ad3edc1ccaddfbd5d42addecb452b4d16e5bd13db0232'
  },
  {
    chemin: 'texte/fra.traineddata.gz',
    url: `${LANGUES}/fra/4.0.0_best_int/fra.traineddata.gz`,
    sha256: 'd611139672b3752c7097e671e4a1d9209dfd37f2aeb081ef6487fba3351e9255'
  },
  {
    chemin: 'texte/eng.traineddata.gz',
    url: `${LANGUES}/eng/4.0.0_best_int/eng.traineddata.gz`,
    sha256: '45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91'
  }
];
const INDEX_DETOURAGE: Fichier = {
  chemin: 'detourage/resources.json',
  url: `${DETOURAGE}/resources.json`,
  sha256: '4e2a359d0436f1e55cb0e4e29a1c943f5d86d639ba4f4b5ea874a699b1f742d3'
};
/** Le modèle « medium » et son moteur, les seuls utilisés par l'outil */
const PARTIES_DETOURAGE = [
  '/models/isnet_fp16',
  '/onnxruntime-web/ort-wasm-simd-threaded.wasm',
  '/onnxruntime-web/ort-wasm-simd-threaded.mjs'
];
/** Déjà installés par npm : simple copie */
const COPIES = [
  'tesseract.js/dist/worker.min.js',
  'tesseract.js-core/tesseract-core-lstm.wasm.js',
  'tesseract.js-core/tesseract-core-simd-lstm.wasm.js'
];

const empreinte = (donnees: Uint8Array) =>
  createHash('sha256').update(donnees).digest('hex');

export async function preparerMoteurs(racine: string): Promise<void> {
  const dossier = join(racine, 'public/famille/moteurs');

  const recuperer = async ({ chemin, url, sha256 }: Fichier) => {
    const cible = join(dossier, chemin);
    if (existsSync(cible) && empreinte(readFileSync(cible)) === sha256) return;
    const reponse = await fetch(url);
    if (!reponse.ok) throw new Error(`${url} : erreur ${reponse.status}`);
    const donnees = new Uint8Array(await reponse.arrayBuffer());
    if (empreinte(donnees) !== sha256)
      throw new Error(`${chemin} : le fichier reçu n'est pas celui attendu`);
    mkdirSync(dirname(cible), { recursive: true });
    writeFileSync(cible, donnees);
  };

  await recuperer(INDEX_DETOURAGE);
  const index = JSON.parse(
    readFileSync(join(dossier, INDEX_DETOURAGE.chemin), 'utf8')
  ) as Record<string, { chunks: { name: string; hash: string }[] }>;
  const file = [
    ...FICHIERS,
    ...PARTIES_DETOURAGE.flatMap((partie) =>
      index[partie].chunks.map(({ name, hash }) => ({
        chemin: `detourage/${name}`,
        url: `${DETOURAGE}/${name}`,
        sha256: hash
      }))
    )
  ];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let f = file.shift(); f; f = file.shift()) await recuperer(f);
    })
  );

  mkdirSync(join(dossier, 'texte'), { recursive: true });
  for (const source of COPIES)
    copyFileSync(
      join(racine, 'node_modules', source),
      join(dossier, 'texte', source.split('/').pop()!)
    );
}
