/** Bouton assez grand pour le doigt (44 px au moins) */
export const styleBouton = {
  minHeight: 50,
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

/** Zone de texte posée à même le panneau : écrite en grand si elle est courte */
export const styleTexte = (texte: string) => ({
  '& .MuiOutlinedInput-root': { p: 0 },
  '& fieldset': { display: 'none' },
  '& textarea': {
    // Même hauteur quelle que soit la taille des lettres
    height: {
      xs: `${texte.length <= 80 ? 150 : 260}px !important`,
      md: '230px !important'
    },
    fontSize: texte.length <= 80 ? { xs: 24, md: 29 } : 17,
    fontWeight: texte && texte.length <= 80 ? 700 : 400,
    lineHeight: 1.4,
    '&:disabled, &::placeholder': { opacity: 0.75, fontWeight: 400 },
    '&::placeholder': { fontSize: 18 }
  }
});
