import { useEffect } from 'react';
import {
  AppBar,
  Box,
  GlobalStyles,
  IconButton,
  Toolbar,
  Tooltip
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Icon } from '@iconify/react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import type { Mode } from 'components/App';
import { tools } from '@tools/index';
import { CATEGORIES, NOM_SITE } from './config';
import Tuile from './Tuile';
import { POLICE } from './theme';

const MODES: Record<Mode, { icone: string; texte: string }> = {
  light: { icone: 'ic:round-light-mode', texte: 'Affichage clair' },
  dark: { icone: 'ic:round-dark-mode', texte: 'Affichage sombre' },
  system: { icone: 'ic:round-contrast', texte: 'Affichage automatique' }
};
/** Hauteur de la barre d'onglets du téléphone */
const ONGLETS = 58;
const VERRE = {
  backgroundColor: (t: { palette: { background: { paper: string } } }) =>
    alpha(t.palette.background.paper, 0.82),
  backgroundImage: 'none',
  backdropFilter: 'saturate(180%) blur(20px)',
  WebkitBackdropFilter: 'saturate(180%) blur(20px)'
} as const;

/** Barre du haut, et onglets en bas de l'écran sur téléphone et tablette */
export default function Barre({
  mode,
  onChangeMode
}: {
  mode: Mode;
  onChangeMode: () => void;
}) {
  const { icone, texte } = MODES[mode] ?? MODES.system;
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  useEffect(() => {
    // Une nouvelle page s'ouvre en haut ; « retour » garde sa position
    if (navigation !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigation]);

  const outil = tools.find(({ path }) => `/${path}` === pathname);
  const active = CATEGORIES.find(
    ({ type }) => type === outil?.type || pathname === `/categories/${type}`
  );
  const retour = outil && active;

  return (
    <>
      <GlobalStyles
        styles={(theme) => ({
          // L'auteur impose sa police à tout, avec !important
          'body, body *': { fontFamily: `${POLICE} !important` },
          'body code, body pre, body .monaco-editor *': {
            fontFamily: 'ui-monospace, Consolas, monospace !important'
          },
          html: { scrollPaddingTop: 76 },
          '#tool iframe': { border: 0, borderRadius: 20 },
          body: {
            WebkitTapHighlightColor: 'transparent',
            paddingLeft: 'env(safe-area-inset-left)',
            paddingRight: 'env(safe-area-inset-right)',
            [theme.breakpoints.down('md')]: {
              paddingBottom: `calc(${ONGLETS}px + env(safe-area-inset-bottom))`
            }
          },
          // Au survol, l'auteur met les liens en bleu nuit : illisible en sombre
          'body a, body a:hover': { color: theme.palette.primary.main },
          '@media (prefers-reduced-motion: reduce)': {
            '*': { transition: 'none !important' }
          }
        })}
      />
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          ...VERRE,
          pt: 'env(safe-area-inset-top)',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Toolbar
          sx={{
            justifyContent: 'space-between',
            gap: 2,
            width: '100%',
            maxWidth: 1200,
            mx: 'auto',
            minHeight: { xs: 52, md: 64 }
          }}
        >
          {retour && (
            <Box
              component={Link}
              to={`/categories/${active.type}`}
              sx={{
                display: { xs: 'flex', md: 'none' },
                alignItems: 'center',
                minHeight: 44,
                ml: -1,
                fontSize: 17,
                textDecoration: 'none'
              }}
            >
              <Icon icon="mdi:chevron-left" fontSize={30} />
              {active.titre}
            </Box>
          )}
          <Box
            component={Link}
            to="/"
            sx={{
              display: { xs: retour ? 'none' : 'flex', md: 'flex' },
              alignItems: 'center',
              gap: 1.25,
              '&&': { color: 'text.primary' },
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              fontSize: 17,
              fontWeight: 700
            }}
          >
            <Tuile icone="mdi:toolbox" cote={32} />
            {NOM_SITE}
          </Box>
          <Box
            component="nav"
            aria-label="Catégories"
            sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, ml: 'auto' }}
          >
            {CATEGORIES.map(({ type, titre }) => (
              <Box
                key={type}
                component={Link}
                to={`/categories/${type}`}
                aria-current={active?.type === type ? 'page' : undefined}
                sx={{
                  px: 1.75,
                  py: 1,
                  borderRadius: 99,
                  fontSize: 15,
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&&': {
                    color:
                      active?.type === type ? 'primary.main' : 'text.primary'
                  },
                  bgcolor:
                    active?.type === type ? 'action.selected' : 'transparent',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                {titre}
              </Box>
            ))}
          </Box>
          <Tooltip title={texte}>
            <IconButton
              color="inherit"
              onClick={onChangeMode}
              aria-label={`${texte}. Changer`}
              sx={{ width: 44, height: 44, mr: -1 }}
            >
              <Icon icon={icone} fontSize={24} />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        aria-label="Onglets"
        sx={{
          ...VERRE,
          display: { xs: 'flex', md: 'none' },
          position: 'fixed',
          zIndex: 'appBar',
          left: 0,
          right: 0,
          bottom: 0,
          justifyContent: 'space-evenly',
          px: 0.5,
          pb: 'env(safe-area-inset-bottom)',
          borderTop: 1,
          borderColor: 'divider'
        }}
      >
        {[{ type: '', titre: 'Accueil', icone: 'mdi:home' }, ...CATEGORIES].map(
          (onglet) => {
            const choisi = (active?.type ?? '') === onglet.type;
            return (
              <Box
                key={onglet.type}
                component={Link}
                to={onglet.type ? `/categories/${onglet.type}` : '/'}
                aria-current={choisi ? 'page' : undefined}
                sx={{
                  flex: 1,
                  maxWidth: 110,
                  height: ONGLETS,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.25,
                  fontSize: 11,
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&&': { color: choisi ? 'primary.main' : 'text.secondary' }
                }}
              >
                <Icon icon={onglet.icone} fontSize={26} />
                {onglet.titre}
              </Box>
            );
          }
        )}
      </Box>
    </>
  );
}
