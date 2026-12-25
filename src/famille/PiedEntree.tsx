import { ComponentProps, useEffect, useRef } from 'react';
import { Box, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ClearIcon from '@mui/icons-material/Clear';
import CopyIcon from '@mui/icons-material/ContentCopy';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import type InputFooter from 'components/input/InputFooter';
import BoutonColler, { peutCollerImage } from './BoutonColler';
import { styleBouton, styleRangee } from './styles';

type Props = ComponentProps<typeof InputFooter> & {
  /** Aucun fichier choisi : les boutons sont alors dans le cadre */
  vide?: boolean;
  /** Outil à plusieurs fichiers : formats acceptés et ajout d'une image */
  accept?: string[];
  onImage?: (image: File) => void;
  /** Zone de texte */
  onTexte?: (texte: string) => void;
};

/** Boutons sous le fichier ou le texte de départ */
export default function PiedEntree({
  handleImport,
  handleCopy,
  handleClear,
  vide,
  accept,
  onImage,
  onTexte
}: Props) {
  // L'auteur ne gère Ctrl+V que pour les outils à un seul fichier
  const collerImage = useRef(onImage);
  collerImage.current = onImage;
  const collable = !!onImage && !!accept && peutCollerImage(accept);
  useEffect(() => {
    if (!collable) return;
    const surCollage = (e: ClipboardEvent) => {
      const image = [...(e.clipboardData?.files ?? [])].find((f) =>
        f.type.startsWith('image/')
      );
      if (image) collerImage.current?.(image);
    };
    window.addEventListener('paste', surCollage);
    return () => window.removeEventListener('paste', surCollage);
  }, [collable]);

  if (vide) return null;
  return (
    <Box sx={styleRangee}>
      <Button
        variant="outlined"
        onClick={handleImport}
        startIcon={onImage || accept ? <AddIcon /> : <FolderOpenIcon />}
        sx={styleBouton}
      >
        {accept ? 'Ajouter' : onTexte ? 'Ouvrir un fichier' : 'Changer'}
      </Button>
      {collable && <BoutonColler onImage={onImage} />}
      {onTexte && !!navigator.clipboard?.readText && (
        <BoutonColler onTexte={onTexte} />
      )}
      {handleCopy && (
        <Button
          variant="outlined"
          onClick={handleCopy}
          startIcon={<CopyIcon />}
          sx={styleBouton}
        >
          Copier
        </Button>
      )}
      {handleClear && (
        <Button
          color="error"
          onClick={handleClear}
          startIcon={<ClearIcon />}
          sx={styleBouton}
        >
          {accept ? 'Tout effacer' : 'Effacer'}
        </Button>
      )}
    </Box>
  );
}
