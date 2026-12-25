import { Link, Typography } from '@mui/material';

/** Mention de l'auteur d'origine, à conserver */
export default function PiedDePage() {
  return (
    <Typography
      component="footer"
      variant="body2"
      color="text.secondary"
      textAlign="center"
      sx={{ py: 3, px: 2, backgroundColor: 'background.default' }}
    >
      D&apos;après{' '}
      <Link
        href="https://github.com/iib0011/omni-tools"
        target="_blank"
        rel="noopener noreferrer"
      >
        OmniTools
      </Link>{' '}
      d&apos;Ibrahima G. Coulibaly, logiciel libre sous licence MIT.
    </Typography>
  );
}
