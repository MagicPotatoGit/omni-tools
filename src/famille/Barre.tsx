import { useEffect } from 'react';
import {
  AppBar,
  Box,
  GlobalStyles,
  IconButton,
  Toolbar,
  Tooltip
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import type { Mode } from 'components/App';
import { tools } from '@tools/index';
import { CATEGORIES, NOM_SITE } from './config';
import logo from './logo.svg';
import { POLICE, POLICE_TITRE } from './theme';

const MODES: Record<Mode, { icone: string; texte: string }> = {
  light: { icone: 'ic:round-light-mode', texte: 'Affichage clair' },
  dark: { icone: 'ic:round-dark-mode', texte: 'Affichage sombre' },
  system: { icone: 'ic:round-contrast', texte: 'Affichage automatique' }
};
/** Hauteur de la barre d'onglets du téléphone */
const ONGLETS = 64;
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
          'body h1, body h2, body .MuiButton-root': {
            fontFamily: `${POLICE_TITRE} !important`,
            fontWeight: '700 !important'
          },
          'body code, body pre, body .monaco-editor *': {
            fontFamily: 'ui-monospace, Consolas, monospace !important'
          },
          html: { scrollPaddingTop: 92 },
          '#tool iframe': { border: 0, borderRadius: 20 },
          body: {
            WebkitTapHighlightColor: 'transparent',
            paddingLeft: 'env(safe-area-inset-left)',
            paddingRight: 'env(safe-area-inset-right)',
            [theme.breakpoints.down('md')]: {
              paddingBottom: `calc(${
                ONGLETS + 20
              }px + env(safe-area-inset-bottom))`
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
          bgcolor: 'background.default',
          backgroundImage: 'none',
          pt: 'env(safe-area-inset-top)',
          color: 'text.primary'
        }}
      >
        <Toolbar
          sx={{
            justifyContent: 'space-between',
            gap: 2,
            width: '100%',
            maxWidth: 1200,
            mx: 'auto',
            minHeight: { xs: 60, md: 80 }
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
            aria-label={`${NOM_SITE}, accueil`}
            sx={{
              display: { xs: retour ? 'none' : 'flex', md: 'flex' },
              alignItems: 'center',
              gap: 1.25,
              flex: { md: '1 0 0' },
              minWidth: { md: 'max-content' },
              '&&': { color: 'text.primary' },
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              fontSize: 'min(19px, 5vw)',
              fontWeight: 700
            }}
          >
            <Box
              component="img"
              src={logo}
              alt=""
              sx={{ width: { xs: 46, md: 60 }, height: { xs: 46, md: 60 } }}
            />
            {/* Sur deux lignes si l'écran est étroit : le menu garde sa place */}
            <Box
              component="span"
              sx={{
                fontSize: { md: 18, lg: 21 },
                lineHeight: 1.15,
                minWidth: { md: 92, lg: 0 },
                width: { md: 92, lg: 'auto' },
                whiteSpace: { md: 'normal', lg: 'nowrap' },
                fontFamily: `${POLICE_TITRE} !important`
              }}
            >
              {NOM_SITE}
            </Box>
          </Box>
          <Box
            component="nav"
            aria-label="Catégories"
            sx={{
              display: { xs: 'none', md: 'flex' },
              gap: 0.25,
              p: 0.625,
              borderRadius: '28px',
              bgcolor: 'background.paper'
            }}
          >
            {CATEGORIES.map(({ type, titre, icone, accent }) => (
              <Box
                key={type}
                component={Link}
                to={`/categories/${type}`}
                aria-current={active?.type === type ? 'page' : undefined}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  minHeight: 44,
                  px: 2.25,
                  borderRadius: '22px',
                  fontSize: 16,
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&&': {
                    color: active?.type === type ? '#fff' : 'text.primary'
                  },
                  bgcolor: active?.type === type ? accent[0] : 'transparent',
                  transition: 'background-color .15s',
                  '&:hover': {
                    bgcolor: active?.type === type ? accent[0] : 'action.hover'
                  }
                }}
              >
                <Icon icon={icone} fontSize={20} />
                {titre}
              </Box>
            ))}
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              flex: { md: '1 0 0' },
              ml: 'auto'
            }}
          >
            <Tooltip title={texte}>
              <IconButton
                color="inherit"
                onClick={onChangeMode}
                aria-label={`${texte}. Changer`}
                sx={{
                  width: 46,
                  height: 46,
                  bgcolor: 'background.paper',
                  '&:hover': { bgcolor: 'background.hover' }
                }}
              >
                <Icon icon={icone} fontSize={23} />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        aria-label="Onglets"
        sx={{
          display: { xs: 'flex', md: 'none' },
          position: 'fixed',
          zIndex: 'appBar',
          left: 12,
          right: 12,
          bottom: 'calc(10px + env(safe-area-inset-bottom))',
          maxWidth: 560,
          mx: 'auto',
          px: 0.75,
          borderRadius: '32px',
          bgcolor: (t) => (t.palette.mode === 'dark' ? '#3A4066' : '#3B3563')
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
                // Un nouvel appui sur l'onglet affiché remonte en haut
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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
                  '&&': { color: choisi ? '#fff' : '#D3CCE4' }
                }}
              >
                <Box
                  component="span"
                  sx={{
                    display: 'flex',
                    px: 1.5,
                    py: 0.375,
                    borderRadius: 99,
                    bgcolor: choisi ? '#CC5A48' : 'transparent',
                    transition: 'background-color .2s'
                  }}
                >
                  <Icon icon={onglet.icone} fontSize={25} />
                </Box>
                {onglet.titre}
              </Box>
            );
          }
        )}
      </Box>
    </>
  );
}
