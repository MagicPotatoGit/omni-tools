import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import { Box, IconButton, Slider, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { ecrireInstant, lireInstant } from './decouper-audio/onde';

/** Passage le plus court, en secondes */
export const MINI = 0.1;

export const bornerDebut = (s: number, fin: number) =>
  Math.max(0, Math.min(s, fin - MINI));
/** Tout au bout, garder aussi les derniers centièmes */
export const bornerFin = (s: number, debut: number, duree: number) =>
  s > duree - MINI ? duree : Math.max(s, debut + MINI);

type Props = {
  duree: number;
  debut: number;
  fin: number;
  disabled: boolean;
  onDebut: (secondes: number) => void;
  onFin: (secondes: number) => void;
};

/** Suit la lecture d'un son ou d'une vidéo, et l'arrête pile à la fin */
export function useLecture(media: RefObject<HTMLMediaElement>, fin: number) {
  const [lecture, setLecture] = useState(false);
  const [instant, setInstant] = useState<number | null>(null);
  useEffect(() => {
    if (!lecture) return;
    let image = 0;
    const suivre = () => {
      const m = media.current;
      if (!m) return;
      setInstant(m.currentTime);
      if (m.currentTime >= fin) m.pause();
      else image = requestAnimationFrame(suivre);
    };
    suivre();
    return () => cancelAnimationFrame(image);
  }, [lecture, fin, media]);
  return { lecture, setLecture, instant, setInstant };
}

const masque = {
  position: 'absolute',
  top: 0,
  bottom: 0,
  bgcolor: 'background.paper',
  opacity: 0.78,
  pointerEvents: 'none'
} as const;

/** Deux barres à tirer sur un dessin ; ce qui est hors du passage s'estompe */
export function Barres({
  duree,
  debut,
  fin,
  disabled,
  onDebut,
  onFin,
  instant,
  hauteur,
  children
}: Props & {
  instant: number | null;
  hauteur: { xs: number; md: number };
  children?: ReactNode;
}) {
  const pour100 = (s: number) => `${(s / duree) * 100}%`;
  return (
    <Box
      sx={{
        height: hauteur,
        px: 2,
        borderRadius: '20px',
        overflow: 'hidden',
        bgcolor: 'action.hover'
      }}
    >
      <Box sx={{ position: 'relative', height: '100%' }}>
        {children}
        {duree > 0 && (
          <>
            <Box sx={{ ...masque, left: -16, right: pour100(duree - debut) }} />
            <Box sx={{ ...masque, left: pour100(fin), right: -16 }} />
            {instant !== null && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: pour100(Math.min(instant, duree)),
                  width: 2,
                  ml: '-1px',
                  bgcolor: 'text.primary',
                  pointerEvents: 'none'
                }}
              />
            )}
            <Slider
              value={[debut, fin]}
              min={0}
              max={duree}
              step={0.1}
              disableSwap
              disabled={disabled}
              getAriaLabel={(i) => (i ? 'Fin' : 'Début')}
              getAriaValueText={ecrireInstant}
              onChange={(_, v, barre) => {
                const [d, f] = v as number[];
                if (barre) onFin(f);
                else onDebut(d);
              }}
              sx={{
                position: 'absolute',
                inset: 0,
                height: '100%',
                p: '0 !important',
                '& .MuiSlider-rail, & .MuiSlider-track': { opacity: 0 },
                '& .MuiSlider-thumb': {
                  width: 6,
                  height: '100%',
                  borderRadius: '3px',
                  bgcolor: 'primary.main',
                  boxShadow: 'none',
                  // Poignée ronde, facile à viser
                  '&::before': {
                    inset: 'auto',
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    border: '3px solid',
                    borderColor: 'background.paper',
                    boxShadow: 'none'
                  },
                  '&::after': { width: 44, height: '100%' }
                }
              }}
            />
          </>
        )}
      </Box>
    </Box>
  );
}

/** Réglage fin d'une barre : − et +, ou le temps écrit à la main */
function Borne({
  nom,
  valeur,
  pas,
  disabled,
  onChange
}: {
  nom: string;
  valeur: number;
  pas: number;
  disabled: boolean;
  onChange: (secondes: number) => void;
}) {
  const [saisie, setSaisie] = useState<string | null>(null);
  const valider = () => {
    const lu = saisie === null ? null : lireInstant(saisie);
    if (lu !== null) onChange(lu);
    setSaisie(null);
  };
  const bouton = (signe: 1 | -1) => (
    <IconButton
      color="primary"
      disabled={disabled}
      aria-label={`${nom} : ${signe > 0 ? 'plus tard' : 'plus tôt'}`}
      onClick={() => onChange(valeur + signe * pas)}
      sx={{
        width: 44,
        height: 44,
        flexShrink: 0,
        bgcolor: 'action.hover'
      }}
    >
      {signe > 0 ? <AddIcon /> : <RemoveIcon />}
    </IconButton>
  );
  return (
    <Box sx={{ flex: { xs: '1 1 0', sm: 'none' }, minWidth: 0 }}>
      <Typography fontWeight={700} fontSize={14} mb={0.5}>
        {nom}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {bouton(-1)}
        <TextField
          size="small"
          disabled={disabled}
          value={saisie ?? ecrireInstant(valeur)}
          onChange={(e) => setSaisie(e.target.value)}
          onBlur={valider}
          onKeyDown={(e) => e.key === 'Enter' && valider()}
          inputProps={{
            'aria-label': `${nom} (minutes:secondes)`,
            style: { textAlign: 'center', paddingLeft: 0, paddingRight: 0 }
          }}
          sx={{
            width: { xs: '100%', sm: 104 },
            // En dessous de 16 px, l'iPhone zoome sur la page
            '& input': { fontSize: 16 }
          }}
        />
        {bouton(1)}
      </Box>
    </Box>
  );
}

/** Le temps de chaque barre, à régler finement */
export function Bornes({ duree, debut, fin, disabled, onDebut, onFin }: Props) {
  const commun = {
    pas: duree > 600 ? 1 : 0.1,
    disabled: !duree || disabled
  };
  return (
    <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 4 }, my: 2 }}>
      <Borne nom="Début" valeur={debut} onChange={onDebut} {...commun} />
      <Borne nom="Fin" valeur={fin} onChange={onFin} {...commun} />
    </Box>
  );
}
