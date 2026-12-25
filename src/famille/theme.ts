import { alpha, createTheme, darken, type Theme } from '@mui/material';
import { CATEGORIES } from './config';

/**
 * Apparence du site, dans l'esprit d'une application de téléphone : tons de
 * couchant, panneaux arrondis, boutons en gélule, interrupteurs.
 * Remplace `config/muiConfig.ts` de l'auteur, qui reste intact.
 */
const POLICE =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** Titres : arrondis comme ceux d'Apple, sinon la police du site */
export const POLICE_TITRE = `ui-rounded, Quicksand, ${POLICE}`;

const creer = (
  sombre: boolean,
  [clair, vif]: [string, string] = ['#BC4A42', '#FF9D85']
): Theme => {
  const teinteSite = sombre ? vif : clair;
  // Texte blanc dessus : assez foncé pour rester lisible
  const plein = clair;
  const douce = sombre ? 'none' : '0 2px 10px rgba(70,45,90,.07)';
  const portee = sombre
    ? '0 8px 30px rgba(0,0,0,.5)'
    : '0 8px 28px rgba(70,45,90,.18)';
  const base = createTheme({
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: POLICE,
      button: { textTransform: 'none', fontWeight: 600 }
    },
    zIndex: { snackbar: 100000 },
    palette: {
      mode: sombre ? 'dark' : 'light',
      primary: {
        main: teinteSite,
        // Fond des boutons pleins, toujours sous un texte blanc
        dark: plein,
        contrastText: sombre ? '#1D1B42' : '#fff'
      },
      error: { main: sombre ? '#FF6961' : '#D70015' },
      success: { main: sombre ? '#30D158' : '#248A3D' },
      action: {
        selected: alpha(teinteSite, 0.2),
        hover: sombre ? 'rgba(200,200,255,.09)' : 'rgba(70,45,90,.07)'
      },
      divider: sombre ? 'rgba(255,255,255,.13)' : 'rgba(60,45,90,.15)',
      text: sombre
        ? { primary: '#F7F3F6', secondary: '#B9B3CC' }
        : { primary: '#2B2650', secondary: '#5C5673' },
      background: {
        default: sombre ? '#191E35' : '#E9E1EA',
        paper: sombre ? '#282D49' : '#FBF6F5',
        hover: sombre ? '#323857' : '#F4EAEA',
        lightSecondary: sombre ? '#282D49' : '#FBF6F5',
        darkSecondary: sombre ? '#3C5F8A' : '#5581b5'
      }
    }
  });
  const gris = sombre ? 'rgba(150,150,190,.24)' : 'rgba(90,70,120,.14)';
  return createTheme(base, {
    // Les ombres marquées de l'auteur deviennent un simple relief
    shadows: base.shadows.map((ombre, i) =>
      i === 0 ? ombre : i <= 5 ? douce : portee
    ),
    components: {
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiMenu: { styleOverrides: { paper: { borderRadius: 14 } } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 999,
            transition: 'transform .12s, background-color .15s, opacity .15s',
            '&:active': { transform: 'scale(.97)' }
          },
          contained: {
            color: '#fff',
            backgroundColor: plein,
            '&:hover': { backgroundColor: plein, filter: 'brightness(1.08)' },
            '&.Mui-disabled': {
              backgroundColor: gris,
              color: base.palette.text.disabled
            }
          },
          // Bouton secondaire : teinté, sans trait
          outlined: ({ ownerState }: { ownerState: { color?: string } }) => {
            const rouge = ownerState.color === 'error';
            const teinte = rouge ? base.palette.error.main : teinteSite;
            const fond = alpha(teinte, sombre ? 0.17 : 0.11);
            return {
              border: 0,
              color: sombre ? teinte : darken(teinte, 0.25),
              backgroundColor: fond,
              '&:hover': {
                border: 0,
                backgroundColor: alpha(teinte, sombre ? 0.28 : 0.16)
              },
              '&.Mui-disabled': { border: 0, backgroundColor: gris }
            };
          }
        }
      },
      // L'auteur colore le champ entier : ses coins dépasseraient
      MuiTextField: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            [base.breakpoints.down('sm')]: { width: '100%' }
          }
        }
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: 12 },
          notchedOutline: { borderColor: base.palette.divider }
        }
      },
      MuiSwitch: {
        styleOverrides: {
          root: { width: 51, height: 31, padding: 0, margin: 8 },
          switchBase: {
            padding: 2,
            '&.Mui-checked': {
              transform: 'translateX(20px)',
              color: '#fff',
              '& + .MuiSwitch-track': {
                backgroundColor: plein,
                opacity: 1
              }
            },
            '&.Mui-focusVisible + .MuiSwitch-track': {
              outline: `3px solid ${alpha(teinteSite, 0.5)}`
            }
          },
          thumb: {
            width: 27,
            height: 27,
            color: '#fff',
            boxShadow: '0 2px 6px rgba(0,0,0,.25)'
          },
          track: {
            borderRadius: 16,
            opacity: 1,
            backgroundColor: sombre ? '#4A5075' : '#CFC4D3'
          }
        }
      },
      MuiSlider: {
        styleOverrides: {
          rail: { opacity: 1, backgroundColor: gris },
          track: { border: 0 },
          thumb: {
            width: 26,
            height: 26,
            backgroundColor: '#fff',
            boxShadow: '0 1px 6px rgba(0,0,0,.3)'
          }
        }
      },
      MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 8 } } }
    }
  });
};

const parCategorie = new Map<string, Theme>();
/** Thème du site, avec la couleur d'une catégorie */
export const themeCategorie = (type: string, sombre: boolean): Theme => {
  const cle = `${type} ${sombre}`;
  let theme = parCategorie.get(cle);
  if (!theme) {
    theme = creer(sombre, CATEGORIES.find((c) => c.type === type)?.accent);
    parCategorie.set(cle, theme);
  }
  return theme;
};

export const lightTheme = creer(false);
export const darkTheme = creer(true);
export { POLICE };
