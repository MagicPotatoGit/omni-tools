import { useContext, useEffect, useRef, useState } from 'react';
import { Box, Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import SaveIcon from '@mui/icons-material/Save';
import { ExportPlugin, PDFViewer } from '@embedpdf/react-pdf-viewer';
import type { PluginRegistry } from '@embedpdf/react-pdf-viewer';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import useFileDrop from '../hooks/useFileDrop';
import BoutonPartager from './BoutonPartager';
import ZoneFichier from './ZoneFichier';
import { editeurPdf } from './editeurs';
import { estPartageable, telecharger } from './fichiers';
import { styleBouton, styleRangee } from './styles';

const ACCEPTE = ['application/pdf'];

/**
 * Page « Éditeur de PDF ». Chez l'auteur, l'enregistrement est caché dans un
 * menu (« Exporter ») et donne un nom de fichier illisible.
 */
export default function EditeurPdf() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [document, setDocument] = useState<{ nom: string; src: string }>();
  const [registre, setRegistre] = useState<PluginRegistry>();
  const choix = useRef<HTMLInputElement>(null);

  const ouvrir = (fichier: File) => {
    setRegistre(undefined);
    setDocument({ nom: fichier.name, src: URL.createObjectURL(fichier) });
  };
  const { isDragging, dropHandlers, addFiles } = useFileDrop({
    accept: ACCEPTE,
    onFiles: ([fichier]) => ouvrir(fichier)
  });
  useEffect(
    () => () => {
      if (document) URL.revokeObjectURL(document.src);
    },
    [document]
  );

  const nom = `${document?.nom.replace(/\.pdf$/i, '')}-modifié.pdf`;
  const preparer = async () => {
    const copie = registre
      ?.getPlugin<ExportPlugin>(ExportPlugin.id)
      ?.provides()
      .saveAsCopy();
    if (!copie) throw new Error('éditeur pas prêt');
    return new File([await copie.toPromise()], nom, {
      type: 'application/pdf'
    });
  };
  const enregistrer = () =>
    preparer()
      .then(telecharger)
      .catch(() =>
        showSnackBar("Le PDF n'a pas pu être enregistré. Réessayez.", 'error')
      );

  return (
    <Box id="tool">
      <input
        ref={choix}
        type="file"
        accept={ACCEPTE.join(',')}
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = '';
        }}
      />
      {document ? (
        <>
          <Box sx={{ ...styleRangee, mt: 0, mb: 1.5 }}>
            <Button
              variant="contained"
              disabled={!registre}
              onClick={enregistrer}
              startIcon={<SaveIcon />}
              sx={styleBouton}
            >
              Enregistrer
            </Button>
            {registre &&
              estPartageable([
                new File([], nom, { type: 'application/pdf' })
              ]) && (
                <BoutonPartager preparer={async () => [await preparer()]} />
              )}
            <Button
              variant="outlined"
              onClick={() => choix.current?.click()}
              startIcon={<FolderOpenIcon />}
              sx={styleBouton}
            >
              Changer
            </Button>
            <Button
              color="error"
              onClick={() => setDocument(undefined)}
              startIcon={<CloseIcon />}
              sx={styleBouton}
            >
              Fermer
            </Button>
          </Box>
          <Box
            sx={{
              height: '85vh',
              overflow: 'hidden',
              borderRadius: 2,
              border: 1,
              borderColor: 'divider'
            }}
          >
            <PDFViewer
              key={document.src}
              config={{
                src: document.src,
                theme: { preference: 'system' },
                ...editeurPdf
              }}
              onReady={setRegistre}
              style={{ height: '100%' }}
            />
          </Box>
        </>
      ) : (
        <Box
          {...dropHandlers}
          onClick={() => choix.current?.click()}
          sx={{
            minHeight: 300,
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            bgcolor: 'background.paper',
            borderRadius: 3,
            border: '2px dashed',
            borderColor: isDragging ? 'primary.main' : 'divider'
          }}
        >
          <ZoneFichier
            type="pdf"
            accept={ACCEPTE}
            survol={isDragging}
            onChoisir={() => choix.current?.click()}
            onImage={() => {}}
          />
        </Box>
      )}
    </Box>
  );
}
