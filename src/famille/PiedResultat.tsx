import type { ComponentProps } from 'react';
import { Box, Button } from '@mui/material';
import CopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import type ResultFooter from 'components/result/ResultFooter';
import BoutonPartager from './BoutonPartager';
import { avecExtension, estPartageable } from './fichiers';
import { styleBouton, styleRangee } from './styles';

/** Boutons sous le résultat */
export default function PiedResultat({
  handleDownload,
  handleCopy,
  disabled,
  hideCopy,
  downloadLabel,
  fichiers = [],
  extension,
  texte
}: ComponentProps<typeof ResultFooter> & {
  fichiers?: File[];
  extension?: string;
  /** Résultat écrit : le copier passe avant le télécharger */
  texte?: boolean;
}) {
  const aPartager = fichiers.map((f) => avecExtension(f, extension));
  return (
    <Box sx={styleRangee}>
      <Button
        variant={texte ? 'outlined' : 'contained'}
        disabled={disabled}
        onClick={handleDownload}
        startIcon={<DownloadIcon />}
        sx={styleBouton}
      >
        {downloadLabel || 'Télécharger'}
      </Button>
      {estPartageable(aPartager) && (
        <BoutonPartager disabled={disabled} preparer={() => aPartager} />
      )}
      {!hideCopy && (
        <Button
          variant={texte ? 'contained' : 'outlined'}
          disabled={disabled}
          onClick={handleCopy}
          startIcon={<CopyIcon />}
          sx={{ ...styleBouton, order: texte ? -1 : 0 }}
        >
          Copier
        </Button>
      )}
    </Box>
  );
}
