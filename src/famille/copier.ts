/**
 * Copie d'images. Les navigateurs n'acceptent que le PNG à la copie : une photo
 * JPG est donc convertie au moment du clic. Le fichier téléchargé ne change pas.
 */

/** Seules les images fixes se copient (ni vidéo, ni son, ni PDF, ni GIF animé) */
export const estCopiable = (fichier?: File | null): fichier is File =>
  !!fichier &&
  fichier.type.startsWith('image/') &&
  fichier.type !== 'image/gif';

async function enPng(fichier: File): Promise<Blob> {
  const adresse = URL.createObjectURL(fichier);
  try {
    const image = new Image();
    image.src = adresse;
    await image.decode();
    const toile = document.createElement('canvas');
    toile.width = image.naturalWidth;
    toile.height = image.naturalHeight;
    toile.getContext('2d')!.drawImage(image, 0, 0);
    return await new Promise((resolve, reject) =>
      toile.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('image illisible'))),
        'image/png'
      )
    );
  } finally {
    URL.revokeObjectURL(adresse);
  }
}

/** À créer sans attendre la conversion : Safari l'exige pendant le clic */
export const imageACopier = (fichier: File) =>
  new ClipboardItem({
    'image/png': fichier.type === 'image/png' ? fichier : enPng(fichier)
  });
