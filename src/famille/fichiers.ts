import JSZip from 'jszip';

/** Enregistre un fichier sur l'appareil */
export function telecharger(fichier: File) {
  const adresse = URL.createObjectURL(fichier);
  const lien = document.createElement('a');
  lien.href = adresse;
  lien.download = fichier.name;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(adresse), 10000);
}

/** Même règle que le bouton Télécharger de l'auteur pour le nom du fichier */
export function avecExtension(fichier: File, extension?: string): File {
  if (!extension) return fichier;
  const nom = fichier.name.replace(/\.[^.]*$/, '');
  return new File([fichier], `${nom}.${extension}`, { type: fichier.type });
}

/** Téléphone ou tablette : on touche l'écran, pas de glisser-déposer */
export const estTactile = () =>
  window.matchMedia?.('(pointer: coarse)').matches ?? false;

export const estPartageable = (fichiers: File[]) =>
  fichiers.length > 0 &&
  estTactile() &&
  !!navigator.canShare?.({ files: fichiers });

/** « 850 Ko », « 3,4 Mo » */
export const taille = (octets: number) =>
  octets < 1024 * 1024
    ? `${Math.max(1, Math.round(octets / 1024))} Ko`
    : `${(octets / 1024 / 1024).toLocaleString('fr-FR', {
        maximumFractionDigits: 1
      })} Mo`;

/** Réunit des fichiers ; deux photos du même nom ne s'écrasent pas */
export async function zipper(fichiers: File[], nom: string): Promise<File> {
  const contenu = new JSZip();
  fichiers.forEach((fichier, i) =>
    contenu.file(
      contenu.file(fichier.name) ? `${i + 1}-${fichier.name}` : fichier.name,
      fichier
    )
  );
  return new File([await contenu.generateAsync({ type: 'blob' })], nom, {
    type: 'application/zip'
  });
}
