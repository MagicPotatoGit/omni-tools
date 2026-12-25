import { useContext } from 'react';
import { Button } from '@mui/material';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import { isAcceptedFile } from '../hooks/useFileDrop';
import { imageRetenue } from './copier';
import { estTactile } from './fichiers';
import { styleBouton } from './styles';

/** Le navigateur sait lire ce qui est copié, et l'outil accepte une image */
export const peutCollerImage = (accept: string[]) =>
  !!navigator.clipboard?.read &&
  isAcceptedFile(new File([], 'image.png', { type: 'image/png' }), accept);

async function imageCopiee(): Promise<File | undefined> {
  for (const element of await navigator.clipboard.read()) {
    const type = element.types.find((t) => t.startsWith('image/'));
    if (type)
      return new File(
        [await element.getType(type)],
        `image-collee.${type.slice(6).replace(/\W.*/, '')}`,
        { type }
      );
  }
}

type Props =
  | { onImage: (image: File) => void; onTexte?: undefined }
  | { onTexte: (texte: string) => void; onImage?: undefined };

/** Pour ceux qui ne connaissent pas Ctrl+V, et pour les téléphones */
export default function BoutonColler({ onImage, onTexte }: Props) {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const coller = async () => {
    try {
      const contenu = onTexte
        ? await navigator.clipboard.readText()
        : await imageCopiee();
      if (!contenu)
        showSnackBar(
          onTexte
            ? "Rien à coller. Copiez d'abord un texte."
            : "Aucune image à coller. Copiez d'abord une image.",
          'error'
        );
      else if (onTexte) onTexte(contenu as string);
      else onImage(contenu as File);
    } catch {
      // Lecture interdite : reste ce qui a été copié depuis ce site
      const image = onImage && (await imageRetenue().catch(() => undefined));
      if (image) return onImage(image);
      showSnackBar(
        estTactile()
          ? 'Votre navigateur bloque ce bouton. Choisissez plutôt un fichier.'
          : 'Votre navigateur bloque ce bouton. Appuyez sur les touches Ctrl et V pour coller.',
        'error'
      );
    }
  };
  return (
    <Button
      variant="outlined"
      onClick={(e) => {
        // La zone entière ouvre le choix de fichier : pas ce bouton
        e.stopPropagation();
        coller();
      }}
      startIcon={<ContentPasteIcon />}
      sx={{ ...styleBouton, bgcolor: 'background.paper' }}
    >
      {onTexte ? 'Coller' : 'Coller une image'}
    </Button>
  );
}
