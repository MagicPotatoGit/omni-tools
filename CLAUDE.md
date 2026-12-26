# Les Outils de Coco

Fork d'[OmniTools](https://github.com/iib0011/omni-tools) (licence MIT) : 38 outils
choisis, en français, dans 5 catégories. Branche de travail : `famille`, partie du
tag `v0.7.0`.

## Règles

- Dépôt public : aucune information privée (serveur, accès, prénoms, sauvegardes).
- Garder `LICENSE` et la mention de l'auteur en pied de page.
- Ne supprimer aucun fichier de l'auteur et modifier les siens le moins possible :
  tout ce qui est à nous va dans `src/famille/`.
- Partir d'un tag publié, jamais de `main`.
- Liste blanche : un nouvel outil de l'auteur reste masqué par défaut.
- Les adresses d'origine ne changent pas, y compris la faute « jgp ».
- Aucun appel externe depuis le navigateur des visiteurs.

## Organisation de `src/famille/`

| Fichier                                                                                         | Rôle                                                                                                            |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `config.ts`                                                                                     | Liste blanche, catégories, mots-clés de recherche                                                               |
| `theme.ts`, `styles.ts`                                                                         | Apparence : couleurs, police, boutons (remplace `muiConfig.ts`)                                                 |
| `MenuCategories.tsx`, `Bandeau.tsx`, `Paysage.tsx`                                              | Catégories à déplier, titres illustrés (dessins SVG à nous)                                                     |
| `Panneaux.tsx`, `Choix.tsx`, `Exemples.tsx`                                                     | Page d'un outil : départ, résultat en couleur, réglages en pastilles, exemples                                  |
| `logo.svg`                                                                                      | Logo ; les icônes de `public/` en sont tirées, `favicon.svg` est simplifié                                      |
| `Ambiance.tsx`                                                                                  | Couleur de la catégorie sur les boutons et réglages d'un outil                                                  |
| `dessins.ts`, `Tuile.tsx`                                                                       | Icône de chaque outil, dans une tuile de la couleur de sa catégorie                                             |
| `outils.ts`                                                                                     | Filtre les outils et change leur catégorie affichée                                                             |
| `Barre`, `Accueil`, `Categorie`, `Grille`, `CarteOutil`, `EnTete`, `PiedDePage`                 | Écrans                                                                                                          |
| `textes/manquants.json`                                                                         | Traductions absentes chez l'auteur (la sienne l'emporte)                                                        |
| `textes/corrections.json`                                                                       | Traductions maladroites, corrigées tant qu'elles n'ont pas changé                                               |
| `textes/en-dur.ts`                                                                              | Textes anglais écrits dans le code, et petites corrections                                                      |
| `plugin.ts`, `remplacer.ts`                                                                     | Appliquent `en-dur.ts` à la compilation                                                                         |
| `moteurs.ts`                                                                                    | Récupère les moteurs lourds à la compilation, avec contrôle SHA-256                                             |
| `icones.json`                                                                                   | Icônes embarquées, à régénérer avec `node src/famille/generer-icones.mjs`                                       |
| `ZoneFichier`, `PiedEntree`, `PiedResultat`, `Bouton*.tsx`                                      | Choix de fichier, Coller, Copier, Partager, branchés par `en-dur.ts`                                            |
| `convertir-video/`                                                                              | Outil à nous : `puce.ts` (WebCodecs, rapide), sinon `service.ts` (ffmpeg)                                       |
| `convertir-audio/`                                                                              | Page de trois outils : convertir, extraire d'une vidéo, changer la vitesse                                      |
| `decouper-audio/`                                                                               | Dessin du son et deux barres à déplacer, à la place des temps à saisir                                          |
| `compresser-image/`                                                                             | Dimensions, qualité et poids au curseur ; l'outil d'origine réduit à 1920 px sans le dire                       |
| `Pastilles.tsx`, `Reglage.tsx`, `CasePixels.tsx`, `BoutonChanger.tsx`, `Poids.tsx`, `calcul.ts` | À réutiliser dans tout outil à nous : réglages, autre fichier, poids, calcul long                               |
| `Passage.tsx`, `PassageVideo.tsx`                                                               | Barres de début et de fin (audio), avec la vidéo au-dessus (découpe, GIF)                                       |
| `decouper-video/`                                                                               | Recalcule l'image : copier garderait, cachées, les images d'avant le début                                      |
| `images/PageImages.tsx`                                                                         | Base des outils d'image : dimensions et poids avant / après, une seule ouverture par photo, un calcul à la fois |
| `images/Redimensionner`, `Pivoter`, `ConvertirJpg`, `JpgEnPng`                                  | Pages bâties dessus ; calculs purs dans `calculs.ts` et `dimensions.ts`                                         |
| `images/Rogner.tsx`, `images/cadre.ts`                                                          | Recadrer : photo ouverte une seule fois, aperçu dessiné en direct, fichier créé 300 ms après le dernier geste   |
| `images/limite.ts`, `images/toile.ts`                                                           | Taille maximale d'image selon l'appareil ; ouvrir, dessiner et enregistrer en rendant la mémoire                |
| `images-en-gif/`, `vitesses.ts`                                                                 | GIF à partir de photos ; vitesses communes à l'audio et à la vidéo                                              |
| `video-en-gif/`                                                                                 | GIF : taille, vitesse, mouvement, boucle fondue ou aller-retour                                                 |
| `RecadrerVideo.tsx`                                                                             | Cadre à déplacer sur la vidéo, à la place des cases en pixels                                                   |
| `EditeurPdf.tsx`, `AutresOutils.tsx`, `Attente.tsx`                                             | Page de l’éditeur PDF, bas de page des outils, résultat vide                                                    |

Le plugin est inactif pendant les tests : ceux de l'auteur vérifient ses textes
anglais. Si un texte à remplacer a disparu, la compilation et
`famille.test.ts` échouent en le nommant.

Corrections de comportement, dans `en-dur.ts` :

- `number-to-words` : « and » ignoré, il donne un français faux ;
- `image-to-text` : français par défaut, français et anglais seulement.

Images sur iPhone : une toile (`canvas`) dépasse vite ce que Safari accepte, 67 108 864 pixels
aujourd'hui et 16 777 216 sur les anciens. Au-delà, il ne rend aucune image. Pour tout nouvel outil :
passer par `toile.ts`, qui refuse avec un message clair, remet la toile à 0 et libère l'adresse
`createObjectURL`. `limite.ts` essaie vraiment le téléphone, une fois. Un SVG ou un GIF ne passe pas
par une toile : pas de limite.

Masquer n'est pas un contrôle parental : le code des outils masqués reste dans le site.

## Compiler et tester

```sh
npm ci
npm run build      # Internet nécessaire la première fois (environ 110 Mo de moteurs)
npm run serve
npx vitest run
```

- Avec Node 25 ou plus, lancer les tests avec
  `NODE_OPTIONS=--no-experimental-webstorage`, sinon 20 tests de l'auteur échouent.
- La compilation a besoin du dossier `.git` (`git rev-parse` dans `vite.config.ts`).
- Les tests `*.e2e.spec.ts` de l'auteur cherchent des textes anglais : non adaptés.

À vérifier à la main dans un navigateur : un vrai fichier par catégorie, dont une photo
HEIC vers JPG ; aucun appel externe dans l'onglet réseau ; aucun texte anglais ;
affichage sur téléphone et tablette, en clair et en sombre.

## Mettre à jour depuis l'auteur

1. `git fetch upstream --tags`, puis `git merge <nouveau tag>` sur `famille`.
2. Lister les nouveaux outils et demander lesquels ajouter à `config.ts`.
3. Régénérer les icônes. Vérifier que les versions citées dans `moteurs.ts`
   correspondent toujours aux paquets installés.
4. Compiler et tester comme ci-dessus.

## Déployer

L'image se construit avec le `Dockerfile` de l'auteur, sans changement. L'étiqueter avec
version et date, pas seulement `latest`. La tester à côté de l'actuelle, basculer, et
garder l'ancien conteneur arrêté pour revenir en arrière. Demander l'accord avant toute
action sur le serveur. Les détails du serveur sont dans une note hors du dépôt.
