import { useContext, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import ToolVideoInput from '@components/input/ToolVideoInput';
import ToolFileResult from '@components/result/ToolFileResult';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { resetFFmpeg } from '../../lib/ffmpeg';
import { styleBouton } from '../styles';
import { convertirVideo, type Format, type Poids } from './service';

const FORMATS: [Format, string][] = [
  ['mp4', 'MP4 (conseillé)'],
  ['mov', 'MOV'],
  ['mkv', 'MKV'],
  ['webm', 'WebM (lent)']
];
const POIDS: [Poids, string, string][] = [
  ['leger', 'Léger', 'Pour envoyer par message. Image en 720p au maximum.'],
  ['normal', 'Normal', 'Bon équilibre. Image en 1080p au maximum.'],
  [
    'meilleur',
    'Meilleure qualité',
    "Taille d'image d'origine. Presque immédiat si la vidéo est déjà au bon format."
  ]
];
const ACCEPTE = ['video/*', '.mov', '.mkv', '.avi', '.webm', '.mp4', '.3gp'];
/** Au-delà, prévenir que le navigateur va peiner */
const GROS_FICHIER = 500 * 1024 * 1024;

const taille = (octets: number) =>
  octets < 1024 * 1024
    ? `${Math.max(1, Math.round(octets / 1024))} Ko`
    : `${(octets / 1024 / 1024).toLocaleString('fr-FR', {
        maximumFractionDigits: 1
      })} Mo`;

export default function ConvertirVideo() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [resultat, setResultat] = useState<File | null>(null);
  const [format, setFormat] = useState<Format>('mp4');
  const [poids, setPoids] = useState<Poids>('normal');
  const [progres, setProgres] = useState<number | null>(null);
  const essai = useRef(0);
  const enCours = progres !== null;

  const arreter = () => {
    essai.current++;
    resetFFmpeg();
    setProgres(null);
  };
  const actif = useRef(false);
  actif.current = enCours;
  // Quitter la page arrête le calcul
  useEffect(() => () => void (actif.current && resetFFmpeg()), []);

  const changer = (action: () => void) => {
    if (enCours) arreter();
    setResultat(null);
    action();
  };

  const convertir = async () => {
    if (!source) return;
    const numero = ++essai.current;
    setResultat(null);
    setProgres(0);
    try {
      const fichier = await convertirVideo(source, format, poids, (p) => {
        if (numero === essai.current) setProgres(p);
      });
      if (numero === essai.current) setResultat(fichier);
    } catch (erreur) {
      if (numero !== essai.current) return;
      console.warn('Conversion impossible', erreur);
      // Après un manque de mémoire, le moteur n'est plus utilisable
      resetFFmpeg();
      showSnackBar(
        "Cette vidéo n'a pas pu être convertie. Elle est peut-être trop lourde pour le navigateur : essayez « Léger », ou un ordinateur.",
        'error'
      );
    } finally {
      if (numero === essai.current) setProgres(null);
    }
  };

  const choix = <T extends string>(
    titre: string,
    valeur: T,
    options: [T, string, string?][],
    onChange: (valeur: T) => void
  ) => (
    <Box>
      <Typography fontWeight={700} mb={1}>
        {titre}
      </Typography>
      <ToggleButtonGroup
        exclusive
        color="primary"
        value={valeur}
        aria-label={titre}
        onChange={(_, v: T | null) => v && changer(() => onChange(v))}
        sx={{ flexWrap: 'wrap', gap: 1 }}
      >
        {options.map(([v, texte]) => (
          <ToggleButton
            key={v}
            value={v}
            sx={{
              ...styleBouton,
              textTransform: 'none',
              '&&': {
                border: 1,
                borderColor: 'divider',
                borderRadius: 3,
                m: 0
              },
              '&&.Mui-selected': { borderColor: 'primary.main' }
            }}
          >
            {texte}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {options.map(
        ([v, , aide]) =>
          v === valeur &&
          aide && (
            <Typography key={v} variant="body2" color="text.secondary" mt={1}>
              {aide}
            </Typography>
          )
      )}
    </Box>
  );

  return (
    <Grid id="tool" container spacing={2}>
      <Grid item xs={12} md={6}>
        <ToolVideoInput
          value={source}
          onChange={(fichier) => changer(() => setSource(fichier))}
          accept={ACCEPTE}
          title="Vidéo de départ"
        />
        {source && (
          <Typography variant="body2" color="text.secondary" mt={1}>
            {source.name}, {taille(source.size)}.
            {source.size > GROS_FICHIER &&
              " C'est une grosse vidéo : la conversion sera longue et peut échouer, surtout sur téléphone."}
          </Typography>
        )}
      </Grid>
      <Grid item xs={12} md={6} sx={{ order: { xs: 3, md: 2 } }}>
        <ToolFileResult
          title="Vidéo convertie"
          value={resultat}
          loading={enCours}
          loadingText={`Conversion : ${
            progres ?? 0
          } %. Laissez cette page ouverte.`}
        />
        {resultat && source && (
          <Typography variant="body2" color="text.secondary" mt={1}>
            {taille(source.size)} au départ, {taille(resultat.size)} maintenant.
          </Typography>
        )}
      </Grid>
      <Grid item xs={12} sx={{ order: { xs: 2, md: 3 } }}>
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5
          }}
        >
          {choix('Format', format, FORMATS, setFormat)}
          {choix('Poids', poids, POIDS, setPoids)}
          <Box>
            {enCours ? (
              <Button
                variant="outlined"
                color="error"
                onClick={arreter}
                sx={{ ...styleBouton, width: { xs: '100%', sm: 'auto' } }}
              >
                Annuler
              </Button>
            ) : (
              <Button
                variant="contained"
                disabled={!source}
                onClick={convertir}
                sx={{ ...styleBouton, width: { xs: '100%', sm: 'auto' } }}
              >
                Convertir
              </Button>
            )}
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
}
