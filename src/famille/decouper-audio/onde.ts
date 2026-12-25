/** Hauteur de chaque trait du dessin, entre 0 et 1 */
export function sommets(son: Float32Array, nombre: number): number[] {
  const pas = son.length / nombre;
  const traits = Array.from({ length: nombre }, (_, i) => {
    let haut = 0;
    const fin = Math.min(son.length, Math.ceil((i + 1) * pas));
    for (let j = Math.floor(i * pas); j < fin; j++)
      haut = Math.max(haut, Math.abs(son[j]));
    return haut;
  });
  // Un enregistrement faible reste lisible
  const plafond = traits.reduce((a, b) => Math.max(a, b), 0.01);
  return traits.map((t) => t / plafond);
}

/** 83.4 → « 1:23,4 » */
export function ecrireInstant(secondes: number): string {
  const dixiemes = Math.round(secondes * 10);
  const s = Math.floor(dixiemes / 10);
  const deux = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  return `${h ? `${h}:${deux(m)}` : m}:${deux(s % 60)},${dixiemes % 10}`;
}

/** « 1:23,4 », « 1:23 » ou « 83.4 » → secondes ; null si illisible */
export function lireInstant(texte: string): number | null {
  const propre = texte.trim().replace(',', '.');
  if (!/^(\d+:){0,2}\d+(\.\d*)?$/.test(propre)) return null;
  return propre.split(':').reduce((total, n) => total * 60 + Number(n), 0);
}

export type Son = { duree: number; traits: number[] };

/** Au-delà, le dessin demanderait trop de mémoire à un téléphone */
const TROP_GROS = 150 * 1024 * 1024;

/** Décode le son pour le dessiner ; null si le navigateur n'y arrive pas */
export async function lireSon(fichier: File, traits: number) {
  if (fichier.size > TROP_GROS) return null;
  // Peu d'échantillons suffisent au dessin, et la mémoire reste petite
  for (const frequence of [8000, 44100]) {
    try {
      const contexte = new OfflineAudioContext(1, 1, frequence);
      const son = await contexte.decodeAudioData(await fichier.arrayBuffer());
      return {
        duree: son.duration,
        traits: sommets(son.getChannelData(0), traits)
      } as Son;
    } catch (erreur) {
      console.warn('Dessin du son impossible', frequence, erreur);
    }
  }
  return null;
}
