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
import {
  convertirVideo,
  estimer,
  lireTemps,
  type Estimation,
  type Format,
  type Poids
} from './service';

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

const environ = (secondes: number) =>
  secondes < 8 ? lireTemps(secondes) : `environ ${lireTemps(secondes)}`;

/** Fourchette si l'écart dépasse 20 %, sinon une seule valeur */
const large = (e: Estimation) => e.max > e.octets * 1.2;
const poidsPrevu = (e: Estimation) =>
  large(e) ? `${taille(e.min)} à ${taille(e.max)}` : `≈ ${taille(e.octets)}`;

export default function ConvertirVideo() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [resultat, setResultat] = useState<File | null>(null);
  const [format, setFormat] = useState<Format>('mp4');
  const [poids, setPoids] = useState<Poids>('normal');
  const [progres, setProgres] = useState<number | null>(null);
  /** Par réglage ; null si l'estimation est impossible */
  const [estimations, setEstimations] = useState<
    Partial<Record<Poids, Estimation | null>>
  >({});
  /** Réglage dont la prévision s'affine encore */
  const [affinage, setAffinage] = useState<Poids | null>(null);
  /** Secondes avant la fin de la conversion, une fois le rythme connu */
  const [restant, setRestant] = useState<number | null>(null);
  /** « Meilleure qualité » trop gourmande : estimée seulement si on la choisit */
  const [surDemande, setSurDemande] = useState(false);
  const arreterEstimation = useRef(() => {});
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
  // Un téléphone qui se met en veille interrompt la conversion
  useEffect(() => {
    if (!enCours) return;
    let verrou: WakeLockSentinel | undefined;
    let fini = false;
    const garder = async () => {
      if (document.visibilityState !== 'visible') return;
      const v = await navigator.wakeLock?.request('screen').catch(() => {});
      if (fini) v?.release();
      else if (v) verrou = v;
    };
    garder();
    document.addEventListener('visibilitychange', garder);
    return () => {
      fini = true;
      document.removeEventListener('visibilitychange', garder);
      verrou?.release();
    };
  }, [enCours]);
  const demande = surDemande && poids === 'meilleur';

  // En arrière-plan : le réglage choisi d'abord, puis les autres
  useEffect(() => {
    if (!source || enCours || resultat) return;
    let arret = false;
    let calcul = false;
    const arreterCalcul = () => {
      if (arret) return;
      arret = true;
      if (calcul) resetFFmpeg();
    };
    arreterEstimation.current = arreterCalcul;
    setAffinage(null);
    (async () => {
      // Laisse passer les changements rapides de réglage
      await new Promise((suite) => setTimeout(suite, 400));
      const ordre = [
        poids,
        ...POIDS.map(([p]) => p).filter((p) => p !== poids)
      ];
      for (const p of ordre) {
        if (arret) return;
        if (estimations[p] !== undefined) continue;
        calcul = true;
        const noter = (estimation: Estimation | null) => {
          if (!arret) setEstimations((e) => ({ ...e, [p]: estimation }));
        };
        setAffinage(p);
        const resultat = await estimer(
          source,
          format,
          p,
          p === poids,
          noter,
          () => arret
        );
        calcul = false;
        if (resultat !== 'demande') noter(resultat);
        else if (!arret) setSurDemande(true);
        if (!arret) setAffinage(null);
      }
    })();
    return arreterCalcul;
    // Changer de poids ne relance rien : les trois sont déjà prévus
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, format, enCours, resultat, demande]);

  const changer = (action: () => void) => {
    if (enCours) arreter();
    setResultat(null);
    action();
  };

  const convertir = async () => {
    if (!source) return;
    arreterEstimation.current();
    const numero = ++essai.current;
    setResultat(null);
    setProgres(0);
    setRestant(null);
    let depart = performance.now();
    try {
      const suivre = (p: number) => {
        if (numero !== essai.current) return;
        if (p === 0) depart = performance.now();
        setProgres(p);
        const ecoule = (performance.now() - depart) / 1000;
        setRestant(p >= 3 && ecoule > 4 ? (ecoule * (100 - p)) / p : null);
      };
      const fichier = await convertirVideo(
        source,
        format,
        poids,
        suivre,
        () => numero !== essai.current
      );
      if (numero === essai.current) setResultat(fichier);
    } catch (erreur) {
      if (numero !== essai.current) return;
      console.warn('Conversion impossible', erreur);
      // Après un manque de mémoire, le moteur n'est plus utilisable
      resetFFmpeg();
      showSnackBar(
        "Cette vidéo n'a pas pu être convertie. Fermez les autres onglets et essayez « Léger », ou un ordinateur.",
        'error'
      );
    } finally {
      if (numero === essai.current) setProgres(null);
    }
  };

  const choix = <T extends string>(
    titre: string,
    valeur: T,
    options: [T, string, string?, string?][],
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
        {options.map(([v, texte, , detail]) => (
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
            <Box>
              {texte}
              {detail && (
                <Typography
                  component="span"
                  display="block"
                  fontSize={13}
                  whiteSpace="pre-line"
                >
                  {detail}
                </Typography>
              )}
            </Box>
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

  const prevu = estimations[poids];

  return (
    <Grid id="tool" container spacing={2}>
      <Grid item xs={12} md={6}>
        <ToolVideoInput
          value={source}
          onChange={(fichier) =>
            changer(() => {
              setSource(fichier);
              setEstimations({});
              setSurDemande(false);
            })
          }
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
          loadingText={`Conversion : ${progres ?? 0} %.${
            restant === null ? '' : ` Encore ${environ(restant)}.`
          } Laissez cette page ouverte.`}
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
          {choix('Format', format, FORMATS, (f) => {
            setFormat(f);
            setEstimations({});
            setSurDemande(false);
          })}
          {choix(
            'Poids',
            poids,
            POIDS.map(([p, texte, aide]) => {
              const e = estimations[p];
              const detail = e
                ? `${poidsPrevu(e)}\n${lireTemps(e.secondes)}`
                : e === null
                  ? 'inconnu'
                  : p === 'meilleur' && surDemande && !demande
                    ? 'très long'
                    : 'calcul...';
              return [p, texte, aide, source && !enCours ? detail : undefined];
            }),
            setPoids
          )}
          {source && !enCours && !resultat && (
            <Box role="status">
              <Typography>
                Au départ : <b>{taille(source.size)}</b>
                {prevu && (
                  <>
                    {' '}
                    → après conversion : <b>{poidsPrevu(prevu)}</b>
                  </>
                )}
              </Typography>
              {prevu && (
                <Typography>
                  Temps de conversion : <b>{environ(prevu.secondes)}</b> sur cet
                  appareil
                </Typography>
              )}
              <Typography variant="body2" color="text.secondary">
                {prevu
                  ? affinage === poids
                    ? 'Première estimation, elle se précise...'
                    : large(prevu) &&
                      'Les scènes de cette vidéo sont très différentes : le poids est difficile à prévoir.'
                  : prevu === null
                    ? "Impossible d'estimer le résultat pour cette vidéo."
                    : 'Estimation en cours. Vous pouvez convertir sans attendre.'}
              </Typography>
              {prevu && prevu.octets > source.size * 1.05 && (
                <Typography variant="body2" color="warning.main">
                  Le résultat sera plus lourd que la vidéo de départ.
                </Typography>
              )}
            </Box>
          )}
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
