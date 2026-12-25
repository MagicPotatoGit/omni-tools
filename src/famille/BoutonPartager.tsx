import { useContext } from 'react';
import { Button } from '@mui/material';
import IosShareIcon from '@mui/icons-material/IosShare';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import { styleBouton } from './styles';

/**
 * Menu de partage du téléphone. Sur iPhone, c'est lui qui permet d'enregistrer
 * une image ou une vidéo dans Photos.
 */
export default function BoutonPartager({
  preparer
}: {
  preparer: () => File[] | Promise<File[]>;
}) {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const partager = async () => {
    try {
      await navigator.share({ files: await preparer() });
    } catch (erreur) {
      // Fermer le menu de partage n'est pas une erreur
      if ((erreur as Error).name !== 'AbortError')
        showSnackBar(
          "Le partage n'a pas marché. Utilisez plutôt Télécharger.",
          'error'
        );
    }
  };
  return (
    <Button
      variant="outlined"
      onClick={partager}
      startIcon={<IosShareIcon />}
      sx={styleBouton}
    >
      Partager
    </Button>
  );
}
