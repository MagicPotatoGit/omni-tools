import { Box, Typography } from '@mui/material';
import Choix, { styleReglages } from './Choix';

export type Option<T> = [
  valeur: T,
  nom: string,
  aide?: string,
  detail?: string
];

/** Un réglage en pastilles : le même dans tous les outils */
export default function Pastilles<T extends string | number>({
  titre,
  nom,
  valeur,
  options,
  disabled,
  onChange
}: {
  titre?: string;
  /** Pour les lecteurs d'écran, quand le titre est déjà affiché ailleurs */
  nom?: string;
  valeur: T;
  options: Option<T>[];
  disabled?: boolean;
  onChange: (valeur: T) => void;
}) {
  return (
    <Box sx={styleReglages}>
      {titre && (
        <Typography fontWeight={700} mb={1}>
          {titre}
        </Typography>
      )}
      <Box role="radiogroup" aria-label={titre ?? nom}>
        {options.map(([v, texte, aide, detail]) => (
          <Choix
            key={v}
            title={texte}
            description={aide}
            detail={detail}
            checked={v === valeur}
            disabled={disabled}
            onClick={() => v !== valeur && onChange(v)}
          />
        ))}
      </Box>
    </Box>
  );
}
