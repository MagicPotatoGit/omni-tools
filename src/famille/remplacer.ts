import type { Remplacements } from './textes/en-dur';

const echapper = (texte: string) =>
  texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Applique les remplacements et liste ceux dont le texte est introuvable */
export function remplacer(
  source: string,
  { textes = {}, code = [], exemples }: Remplacements
): { resultat: string; introuvables: string[] } {
  let resultat = source.replace(/\r\n/g, '\n');
  const introuvables: string[] = [];

  if (exemples) {
    const motif = /(const exampleCards[^=]*= )\[\n[\s\S]*?\n\];/;
    if (motif.test(resultat))
      resultat = resultat.replace(motif, (_, debut) => `${debut}${exemples};`);
    else introuvables.push('const exampleCards');
  }
  for (const [avant, apres] of code) {
    if (resultat.includes(avant)) resultat = resultat.split(avant).join(apres);
    else introuvables.push(avant);
  }
  for (const [avant, apres] of Object.entries(textes)) {
    const motif = new RegExp(`(['"\`])${echapper(avant)}\\1`, 'g');
    if (motif.test(resultat))
      // Guillemets doubles : valables en JavaScript comme en attribut JSX
      resultat = resultat.replace(motif, () => `"${apres}"`);
    else introuvables.push(avant);
  }
  return { resultat, introuvables };
}
