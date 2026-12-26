import { useState } from 'react';
import { Box, TextField, Typography } from '@mui/material';

/** Case pour un nombre de pixels. En la quittant, on voit la valeur retenue. */
export default function CasePixels({
  nom,
  valeur,
  placeholder,
  onChange
}: {
  nom: string;
  valeur: string | number;
  placeholder?: string;
  onChange: (valeur: string) => void;
}) {
  const [saisie, setSaisie] = useState<string | null>(null);
  return (
    <Box sx={{ width: 140 }}>
      <Typography fontWeight={700} fontSize={14} mb={0.5}>
        {nom}
      </Typography>
      <TextField
        size="small"
        value={saisie ?? valeur}
        placeholder={placeholder}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, '').slice(0, 5);
          setSaisie(v);
          onChange(v);
        }}
        onBlur={() => setSaisie(null)}
        inputProps={{
          inputMode: 'numeric',
          'aria-label': `${nom}, en pixels`
        }}
        // Sous 16 px, l'iPhone agrandit la page
        sx={{ '& input': { fontSize: 16 } }}
      />
    </Box>
  );
}
