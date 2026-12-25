import { Box } from '@mui/material';

/** Cadre du résultat tant qu'il n'y a rien à montrer */
export default function Attente() {
  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        p: 2,
        color: 'text.secondary'
      }}
    >
      Le résultat s’affichera ici
    </Box>
  );
}
