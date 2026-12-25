import {
  AppBar,
  Box,
  GlobalStyles,
  IconButton,
  Toolbar,
  Tooltip
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import type { Mode } from 'components/App';
import { NOM_SITE } from './config';

const MODES: Record<Mode, { icone: string; texte: string }> = {
  light: { icone: 'ic:round-light-mode', texte: 'Affichage clair' },
  dark: { icone: 'ic:round-dark-mode', texte: 'Affichage sombre' },
  system: { icone: 'ic:round-contrast', texte: 'Affichage automatique' }
};

export default function Barre({
  mode,
  onChangeMode
}: {
  mode: Mode;
  onChangeMode: () => void;
}) {
  const { icone, texte } = MODES[mode] ?? MODES.system;
  return (
    <>
      {/* Au survol, l'auteur met les liens en bleu nuit : illisible en sombre */}
      <GlobalStyles
        styles={(theme) => ({
          'body a:hover': { color: theme.palette.primary.main }
        })}
      />
      <AppBar
        position="static"
        elevation={0}
        sx={{
          backgroundColor: 'background.paper',
          backgroundImage: 'none',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Toolbar
          sx={{
            justifyContent: 'space-between',
            width: '100%',
            maxWidth: 1200,
            mx: 'auto'
          }}
        >
          <Box
            component={Link}
            to="/"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: 'inherit',
              textDecoration: 'none',
              fontSize: { xs: 18, sm: 22 },
              fontWeight: 700
            }}
          >
            <Box
              component="span"
              sx={{ color: 'primary.main', display: 'flex' }}
            >
              <Icon icon="mdi:toolbox" fontSize={28} />
            </Box>
            {NOM_SITE}
          </Box>
          <Tooltip title={texte}>
            <IconButton
              color="inherit"
              onClick={onChangeMode}
              aria-label={`${texte}. Changer`}
            >
              <Icon icon={icone} fontSize={26} />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>
    </>
  );
}
