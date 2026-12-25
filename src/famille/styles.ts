/** Bouton assez grand pour le doigt (44 px au moins) */
export const styleBouton = {
  minHeight: 46,
  px: 2.75,
  fontSize: 16,
  fontWeight: 600,
  boxShadow: 'none'
} as const;

/** Rangée de boutons : ils se partagent la largeur sur téléphone */
export const styleRangee = {
  mt: 1.5,
  display: 'flex',
  flexWrap: 'wrap',
  gap: 1,
  '& > button': { flexGrow: { xs: 1, sm: 0 } }
} as const;

/** Choix côte à côte : gris, et bleu plein pour celui qui est retenu */
export const styleChoix = {
  minHeight: 46,
  px: 2.25,
  fontSize: 15,
  fontWeight: 600,
  textTransform: 'none',
  color: 'text.primary',
  '&&': {
    border: 0,
    borderRadius: '14px',
    m: 0,
    bgcolor: 'action.hover'
  },
  '&&.Mui-selected, &&.Mui-selected:hover': {
    color: '#fff',
    bgcolor: (theme: { palette: { mode: string } }) =>
      theme.palette.mode === 'dark' ? '#0A6FDB' : '#0071E3'
  }
} as const;
