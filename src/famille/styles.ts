/** Bouton assez grand pour le doigt (44 px au moins) */
export const styleBouton = {
  minHeight: 44,
  px: 2.5,
  borderRadius: 3,
  fontWeight: 700,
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
