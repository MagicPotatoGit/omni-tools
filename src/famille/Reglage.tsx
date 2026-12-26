import { useState, type ReactNode } from 'react';
import {
  Box,
  IconButton,
  InputAdornment,
  Slider,
  TextField,
  Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

/** Un nombre à la française */
export const ecrire = (n: number) => String(n).replace('.', ',');

/** Curseur pour le doigt, et case pour une valeur précise */
export default function Reglage({
  nom,
  unite,
  crans,
  valeur,
  aide,
  mini = crans[0],
  maxi = crans[crans.length - 1],
  pas,
  onChange
}: {
  nom: string;
  unite: string;
  crans: number[];
  valeur: number;
  /** Texte dessous ; suit le curseur pendant le glissement */
  aide: ReactNode | ((valeur: number) => ReactNode);
  /** Limites de la case, si elle va plus loin que le curseur */
  mini?: number;
  maxi?: number;
  /** Ajoute des boutons − et + */
  pas?: number;
  onChange: (valeur: number) => void;
}) {
  const [saisie, setSaisie] = useState<string | null>(null);
  /** Pendant le glissement, l'image n'est pas encore recalculée */
  const [cran, setCran] = useState<number | null>(null);
  const proche = crans.reduce(
    (a, c, i) => (Math.abs(c - valeur) < Math.abs(crans[a] - valeur) ? i : a),
    0
  );
  const affichee = cran === null ? valeur : crans[cran];
  const bouton = (signe: 1 | -1) =>
    pas && (
      <IconButton
        color="primary"
        aria-label={`${nom} : ${signe > 0 ? 'plus' : 'moins'}`}
        onClick={() =>
          onChange(Math.min(maxi, Math.max(mini, valeur + signe * pas)))
        }
        sx={{ width: 44, height: 44, flexShrink: 0, bgcolor: 'action.hover' }}
      >
        {signe > 0 ? <AddIcon /> : <RemoveIcon />}
      </IconButton>
    );
  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: pas ? 1 : 2.5,
          flexWrap: pas ? 'wrap' : 'nowrap'
        }}
      >
        <Slider
          aria-label={nom}
          min={0}
          max={crans.length - 1}
          step={1}
          value={cran ?? proche}
          getAriaValueText={(i) => `${ecrire(crans[i])} ${unite}`}
          onChange={(_, i) => setCran(i as number)}
          onChangeCommitted={(_, i) => {
            setCran(null);
            onChange(crans[i as number]);
          }}
          sx={{
            mx: 1.25,
            // Avec des boutons, le curseur garde toute la largeur
            ...(pas && { width: 'calc(100% - 20px)' })
          }}
        />
        {bouton(-1)}
        {/* Largeur fixée ici : sur téléphone, une case prend toute la place */}
        <Box sx={{ width: pas ? 92 : 112, flexShrink: 0 }}>
          <TextField
            size="small"
            value={saisie ?? ecrire(affichee)}
            onChange={(e) => {
              setSaisie(e.target.value);
              const n = Number(e.target.value.replace(',', '.'));
              // Au-delà du maximum, on retient le maximum
              if (e.target.value.trim() && n >= mini)
                onChange(Math.min(maxi, n));
            }}
            onBlur={() => setSaisie(null)}
            inputProps={{
              // Sur iPhone, le clavier à chiffres n'a pas le signe moins
              inputMode: mini < 0 ? 'text' : 'decimal',
              'aria-label': `${nom}, ${unite}`
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">{unite}</InputAdornment>
              )
            }}
          />
        </Box>
        {bouton(1)}
      </Box>
      <Typography fontSize={13.5} color="text.secondary" mt={0.5}>
        {typeof aide === 'function' ? aide(affichee) : aide}
      </Typography>
    </Box>
  );
}
