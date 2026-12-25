import { alpha, createTheme, type Theme } from '@mui/material';

/**
 * Apparence du site, dans l'esprit d'une application de téléphone : fond gris
 * clair, panneaux blancs arrondis, boutons en gélule, interrupteurs.
 * Remplace `config/muiConfig.ts` de l'auteur, qui reste intact.
 */
const POLICE =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const creer = (sombre: boolean): Theme => {
  const bleu = sombre ? '#4DA3FF' : '#0071E3';
  // Texte blanc dessus : assez foncé pour rester lisible
  const plein = sombre ? '#0A6FDB' : '#0071E3';
  const douce = sombre ? 'none' : '0 1px 2px rgba(0,0,0,.04)';
  const portee = sombre
    ? '0 8px 30px rgba(0,0,0,.5)'
    : '0 8px 30px rgba(0,0,0,.12)';
  const base = createTheme({
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: POLICE,
      button: { textTransform: 'none', fontWeight: 600 }
    },
    zIndex: { snackbar: 100000 },
    palette: {
      mode: sombre ? 'dark' : 'light',
      primary: { main: bleu, contrastText: '#fff' },
      error: { main: sombre ? '#FF6961' : '#D70015' },
      success: { main: sombre ? '#30D158' : '#248A3D' },
      divider: sombre ? 'rgba(255,255,255,.14)' : 'rgba(60,60,67,.16)',
      text: sombre
        ? { primary: '#fff', secondary: '#A1A1A8' }
        : { primary: '#1C1C1E', secondary: '#65656B' },
      background: {
        default: sombre ? '#000' : '#F2F2F7',
        paper: sombre ? '#1C1C1E' : '#fff',
        hover: sombre ? '#2C2C2E' : '#F7F7FA',
        lightSecondary: sombre ? '#1C1C1E' : '#fff',
        darkSecondary: sombre ? '#3C5F8A' : '#5581b5'
      }
    }
  });
  const gris = sombre ? 'rgba(118,118,128,.36)' : 'rgba(118,118,128,.16)';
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
            '&:hover': { backgroundColor: sombre ? '#1C7FE8' : '#0062C4' },
            '&.Mui-disabled': {
              backgroundColor: gris,
              color: base.palette.text.disabled
            }
          },
          // Bouton secondaire : teinté, sans trait
          outlined: ({ ownerState }: { ownerState: { color?: string } }) => {
            const rouge = ownerState.color === 'error';
            const teinte = rouge ? base.palette.error.main : bleu;
            const fond = alpha(teinte, sombre ? 0.2 : 0.1);
            return {
              border: 0,
              color: rouge || sombre ? teinte : '#005FC1',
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
                backgroundColor: sombre ? '#30D158' : '#34C759',
                opacity: 1
              }
            },
            '&.Mui-focusVisible + .MuiSwitch-track': {
              outline: `3px solid ${alpha(bleu, 0.5)}`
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
            backgroundColor: sombre ? '#48484A' : '#D1D1D6'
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

export const lightTheme = creer(false);
export const darkTheme = creer(true);
export { POLICE };
