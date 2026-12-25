import { runFFmpegTask } from 'lib/ffmpeg';

export type Reglages = {
  largeur: number;
  /** Durée d'affichage de chaque image, en secondes */
  duree: number;
  repetition: 'simple' | 'retour';
};

/** Rang des images à montrer, sans répéter celle du demi-tour ni du départ */
export const ordre = (nombre: number, repetition: Reglages['repetition']) => {
  const aller = Array.from({ length: nombre }, (_, i) => i);
  return repetition === 'retour'
    ? [...aller, ...aller.slice(1, -1).reverse()]
    : aller;
};

async function ouvrir(fichier: File): Promise<HTMLImageElement> {
  const adresse = URL.createObjectURL(fichier);
  try {
    const image = new Image();
    image.src = adresse;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(adresse);
  }
}

/** L'image entière, centrée sur du blanc : elles n'ont pas toutes la même forme */
async function dessiner(
  image: HTMLImageElement,
  largeur: number,
  hauteur: number
) {
  const toile = document.createElement('canvas');
  toile.width = largeur;
  toile.height = hauteur;
  const dessin = toile.getContext('2d')!;
  dessin.fillStyle = '#fff';
  dessin.fillRect(0, 0, largeur, hauteur);
  const echelle = Math.min(
    largeur / image.naturalWidth,
    hauteur / image.naturalHeight
  );
  const [l, h] = [image.naturalWidth * echelle, image.naturalHeight * echelle];
  dessin.imageSmoothingQuality = 'high';
  dessin.drawImage(image, (largeur - l) / 2, (hauteur - h) / 2, l, h);
  const blob = await new Promise<Blob | null>((suite) =>
    toile.toBlob(suite, 'image/png')
  );
  if (!blob) throw new Error('image illisible');
  return new Uint8Array(await blob.arrayBuffer());
}

export async function imagesEnGif(
  fichiers: File[],
  { largeur, duree, repetition }: Reglages
): Promise<File> {
  // Une seule grande photo ouverte à la fois ; la première donne la forme
  const images: Uint8Array[] = [];
  let [l, h] = [0, 0];
  for (const fichier of fichiers) {
    const image = await ouvrir(fichier);
    if (!l) {
      l = Math.min(largeur, image.naturalWidth);
      h = Math.max(
        1,
        Math.round((l * image.naturalHeight) / image.naturalWidth)
      );
    }
    images.push(await dessiner(image, l, h));
  }
  return runFFmpegTask(async ({ ffmpeg, tempFile }) => {
    const base = tempFile('').replace(/%/g, '');
    const sortie = tempFile('.gif');
    const noms: string[] = [];
    try {
      for (const [rang, i] of ordre(images.length, repetition).entries()) {
        const nom = `${base}-${rang}.png`;
        // Copie : l'envoi au moteur vide le tableau
        await ffmpeg.writeFile(nom, images[i].slice());
        noms.push(nom);
      }
      const code = await ffmpeg.exec([
        ...['-framerate', String(1 / duree), '-i', `${base}-%d.png`],
        '-filter_complex',
        // Chaque photo a ses propres couleurs
        'split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1',
        sortie
      ]);
      if (code !== 0) throw new Error(`ffmpeg : code ${code}`);
      const donnees = new Uint8Array(
        (await ffmpeg.readFile(sortie)) as Uint8Array
      );
      return new File([donnees], 'animation.gif', { type: 'image/gif' });
    } finally {
      for (const nom of noms) await ffmpeg.deleteFile(nom).catch(() => {});
    }
  });
}
