import { Box, Slider } from '@mui/material';

/** Pourcentage au doigt, en plus de la case où l'écrire */
export default function Curseur({
  valeur,
  onChange
}: {
  valeur: string | number;
  onChange: (valeur: string) => void;
}) {
  return (
    <Box sx={{ px: 1.75, mb: 1 }}>
      <Slider
        aria-label="Pourcentage"
        min={5}
        max={200}
        step={5}
        value={Math.min(200, Math.max(5, Number(valeur) || 5))}
        onChange={(_, v) => onChange(String(v))}
      />
    </Box>
  );
}
