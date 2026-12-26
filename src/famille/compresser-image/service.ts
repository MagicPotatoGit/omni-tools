import imageCompression from 'browser-image-compression';
import { poidsDepart } from '../fichiers';
import libURL from 'browser-image-compression/dist/browser-image-compression.js?url';

export type Reglages = {
  /** Plus grand côté en pixels ; 0 garde les dimensions d'origine */
  cote: number;
  /** En pourcentage */
  qualite: number;
  /** Poids à ne pas dépasser, en Mo */
  maxi: number;
};
export type Dimensions = [largeur: number, hauteur: number];
export type Compression = {
  fichier: File;
  poidsAvant: number;
  avant: Dimensions;
  apres: Dimensions;
  /** Il a fallu baisser la qualité ou les dimensions pour tenir le poids */
  force: boolean;
};

/** En dessous, l'image s'abîme trop : mieux vaut la rétrécir */
const QUALITE_MINI = 55;

export async function mesurer(fichier: File): Promise<Dimensions> {
  const adresse = URL.createObjectURL(fichier);
  try {
    const image = new Image();
    // Lire l'en-tête suffit : decode() déplierait toute la photo en mémoire
    await new Promise((suite, echec) => {
      image.onload = suite;
      image.onerror = () => echec(new Error('image illisible'));
      image.src = adresse;
    });
    return [image.naturalWidth, image.naturalHeight];
  } finally {
    URL.revokeObjectURL(adresse);
  }
}

/** Prochain côté à essayer quand l'image pèse encore trop lourd */
export const retrecir = (cote: number, poids: number, limite: number) =>
  Math.max(1, Math.floor(cote * Math.sqrt(limite / poids) * 0.97));

export async function compresser(
  source: File,
  { cote, qualite, maxi }: Reglages,
  signal?: AbortSignal
): Promise<Compression> {
  const avant = await mesurer(source);
  const limite = maxi * 1024 * 1024;
  const grand = Math.max(...avant);
  const poidsAvant = poidsDepart(source);
  const inchange = {
    fichier: source,
    poidsAvant,
    avant,
    apres: avant,
    force: false
  };
  let coteFinal = cote ? Math.min(cote, grand) : grand;
  // Rien à changer : recalculer l'image l'abîmerait pour rien
  if (coteFinal === grand && qualite >= 100 && source.size <= limite)
    return inchange;

  const calculer = (cote: number, qualite: number) =>
    imageCompression(source, {
      maxWidthOrHeight: cote,
      initialQuality: qualite / 100,
      // Les réductions sont décidées ici, pas en cachette par la bibliothèque
      alwaysKeepResolution: true,
      maxIteration: 1,
      preserveExif: true,
      useWebWorker: true,
      // Sans cela, la bibliothèque se télécharge elle-même depuis jsDelivr
      libURL: new URL(libURL, window.location.href).href,
      signal
    });
  let resultat = await calculer(coteFinal, qualite);
  const force = resultat.size > limite;
  let basse = qualite;
  // La qualité ne joue presque pas sur un PNG
  if (force && qualite > QUALITE_MINI && /jpe?g|webp/.test(source.type)) {
    basse = QUALITE_MINI;
    resultat = await calculer(coteFinal, basse);
    // La meilleure qualité qui tient sous le poids demandé
    let haute = qualite;
    while (resultat.size <= limite && haute - basse > 4) {
      const milieu = Math.round((basse + haute) / 2);
      const essai = await calculer(coteFinal, milieu);
      if (essai.size <= limite) [resultat, basse] = [essai, milieu];
      else haute = milieu;
    }
  }
  for (let i = 0; i < 8 && resultat.size > limite; i++) {
    coteFinal = retrecir(coteFinal, resultat.size, limite);
    resultat = await calculer(coteFinal, basse);
  }
  if (resultat.size >= source.size && source.size <= limite) return inchange;
  const fichier = new File([resultat], source.name, { type: resultat.type });
  return { fichier, poidsAvant, avant, apres: await mesurer(fichier), force };
}
