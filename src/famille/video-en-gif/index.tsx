import { useContext, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PauseIcon from '@mui/icons-material/Pause';
import PlayIcon from '@mui/icons-material/PlayArrow';
import ToolVideoInput from '@components/input/ToolVideoInput';
import ToolFileResult from '@components/result/ToolFileResult';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { arreterCalculs } from '../convertir-video/service';
import { ecrireInstant } from '../decouper-audio/onde';
import { useEcranAllume } from '../ecran';
import { taille } from '../fichiers';
import { PanneauEntree, PanneauResultat } from '../Panneaux';
import { Barres, bornerDebut, bornerFin, Bornes, useLecture } from '../Passage';
import { styleBouton, styleChoix, styleRangee } from '../styles';
import { creerGif, dureeFinale, type Reglages } from './service';

type Choix<T> = [valeur: T, nom: string, aide: string][];

const TAILLES: Choix<number> = [
  [240, 'Petite', '240 pixels de large : le plus léger.'],
  [320, 'Moyenne', '320 pixels de large : bien pour un message.'],
  [480, 'Grande', '480 pixels de large : environ deux fois plus lourd.'],
  [640, 'Très grande', '640 pixels de large : à garder pour 2 ou 3 secondes.']
];
const VITESSES: Choix<number> = [
  [0.5, 'Ralenti', 'Deux fois plus lent, et deux fois plus lourd.'],
  [1, 'Normale', 'La vitesse de la vidéo.'],
  [1.5, 'Rapide', 'Une fois et demie plus vite, et plus léger.'],
  [2, 'Très rapide', 'Deux fois plus vite, et deux fois plus léger.']
];
const MOUVEMENTS: Choix<number> = [
  [
    5,
    'Saccadé',
    '5 images par seconde : effet diaporama, et deux fois plus léger.'
  ],
  [10, 'Normal', '10 images par seconde.'],
  [15, 'Fluide', '15 images par seconde : plus lourd.']
];
const REPETITIONS: Choix<Reglages['repetition']> = [
  ['simple', 'Simple', 'Le GIF repart du début, avec un saut.'],
  [
    'boucle',
    'Boucle',
    'La fin se fond dans le début : on ne voit pas le raccord.'
  ],
  [
    'retour',
    'Aller-retour',
    "Le GIF repart à l'envers, façon Boomerang. Deux fois plus lourd."
  ]
];
/** Au-delà, un GIF devient vite trop lourd : c'est le passage proposé */
const CONSEIL = 10;
/** L'aller-retour garde toutes les images en mémoire */
const MEMOIRE = 500e6;

function Pastilles<T extends string | number>({
  titre,
  valeur,
  options,
  disabled,
  onChange
}: {
  titre: string;
  valeur: T;
  options: Choix<T>;
  disabled: boolean;
  onChange: (valeur: T) => void;
}) {
  return (
    <Box>
      <Typography fontWeight={700} mb={0.75}>
        {titre}
      </Typography>
      <ToggleButtonGroup
        exclusive
        color="primary"
        value={valeur}
        aria-label={titre}
        disabled={disabled}
        onChange={(_, v: T | null) => v !== null && onChange(v)}
        sx={{ flexWrap: 'wrap', gap: 1 }}
      >
        {options.map(([v, nom]) => (
          <ToggleButton key={v} value={v} sx={styleChoix}>
            {nom}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Typography variant="body2" color="text.secondary" mt={0.75}>
        {options.find(([v]) => v === valeur)?.[2]}
      </Typography>
    </Box>
  );
}

/** Page « Vidéo en GIF » : le passage aux barres, et quatre réglages simples */
export default function VideoEnGif() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [adresse, setAdresse] = useState('');
  const [duree, setDuree] = useState(0);
  const [reglages, setReglages] = useState<Reglages>({
    debut: 0,
    fin: 0,
    largeur: 320,
    vitesse: 1,
    images: 10,
    repetition: 'simple'
  });
  const [resultat, setResultat] = useState<File | null>(null);
  const [enCours, setEnCours] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const bas = useRef<HTMLDivElement>(null);
  const essai = useRef(0);
  const actif = useRef(false);
  actif.current = enCours;
  const { debut, fin } = reglages;
  const { lecture, setLecture, instant, setInstant } = useLecture(video, fin);
  useEcranAllume(enCours);

  // Quitter la page arrête le calcul
  useEffect(
    () => () => {
      essai.current++;
      if (actif.current) arreterCalculs();
    },
    []
  );
  useEffect(() => {
    if (!source) return;
    const url = URL.createObjectURL(source);
    setAdresse(url);
    return () => URL.revokeObjectURL(url);
  }, [source]);
  useEffect(() => {
    if (enCours) bas.current?.scrollIntoView({ behavior: 'smooth' });
  }, [enCours]);

  const arreter = () => {
    essai.current++;
    if (enCours) arreterCalculs();
    setEnCours(false);
    setResultat(null);
  };
  const changer = (fichier: File | null) => {
    arreter();
    setSource(fichier);
    setDuree(0);
    setInstant(null);
    setLecture(false);
  };
  const regler = (nouveau: Partial<Reglages>) => {
    arreter();
    setReglages((r) => ({ ...r, ...nouveau }));
  };
  /** La vidéo montre l'image de la barre que l'on déplace */
  const montrer = (secondes: number) => {
    const v = video.current;
    if (!v) return;
    v.pause();
    v.currentTime = Math.min(secondes, duree - 0.05);
    setInstant(null);
  };
  const deplacerDebut = (s: number) => {
    const d = bornerDebut(s, fin);
    regler({ debut: d });
    montrer(d);
  };
  const deplacerFin = (s: number) => {
    const f = bornerFin(s, debut, duree);
    regler({ fin: f });
    montrer(f);
  };

  const lancer = async () => {
    const v = video.current;
    if (!source || !v) return;
    v.pause();
    arreter();
    const largeur = Math.min(reglages.largeur, v.videoWidth);
    const image = (largeur * largeur * 1.5 * v.videoHeight) / v.videoWidth;
    if (
      reglages.repetition !== 'simple' &&
      image * dureeFinale(reglages) * reglages.images > MEMOIRE
    ) {
      showSnackBar(
        'Passage trop long pour cet effet : raccourcissez-le, ou choisissez une taille plus petite.',
        'error'
      );
      return;
    }
    const numero = essai.current;
    setEnCours(true);
    try {
      const gif = await creerGif(source, reglages);
      if (numero === essai.current) setResultat(gif);
    } catch (erreur) {
      if (numero !== essai.current) return;
      console.warn('GIF impossible', erreur);
      // Après un manque de mémoire, le moteur n'est plus utilisable
      arreterCalculs();
      showSnackBar(
        "Le GIF n'a pas pu être créé. Essayez un passage plus court ou une taille plus petite.",
        'error'
      );
    } finally {
      if (numero === essai.current) setEnCours(false);
    }
  };

  if (!source)
    return (
      <Box id="tool">
        <PanneauEntree>
          <ToolVideoInput
            value={null}
            onChange={changer}
            title="Vidéo de départ"
          />
        </PanneauEntree>
      </Box>
    );

  const passage = {
    duree,
    debut,
    fin,
    disabled: enCours,
    onDebut: deplacerDebut,
    onFin: deplacerFin
  };
  const reglage = { disabled: enCours };

  return (
    <Box id="tool">
      <PanneauEntree>
        <Typography mb={1.5}>
          Tirez les deux barres pour choisir le passage.
          {duree > CONSEIL &&
            ` Les ${CONSEIL} premières secondes sont proposées : au-delà, un GIF devient vite très lourd.`}
        </Typography>
        <Box
          component="video"
          ref={video}
          src={adresse || undefined}
          playsInline
          muted
          preload="auto"
          onLoadedMetadata={(e: React.SyntheticEvent<HTMLVideoElement>) => {
            const v = e.currentTarget;
            if (!v.videoWidth || !Number.isFinite(v.duration)) return;
            setDuree(v.duration);
            setReglages((r) => ({
              ...r,
              debut: 0,
              fin: Math.min(CONSEIL, v.duration)
            }));
            // Sans cela, l'iPhone affiche un cadre vide avant la lecture
            v.currentTime = Math.min(0.1, v.duration / 2);
          }}
          onPlay={() => setLecture(true)}
          onPause={() => setLecture(false)}
          onError={() => {
            if (!adresse) return;
            changer(null);
            showSnackBar(
              "Ce navigateur ne sait pas afficher cette vidéo. Passez-la d'abord dans « Convertir une vidéo ».",
              'error'
            );
          }}
          sx={{
            display: 'block',
            maxWidth: '100%',
            height: { xs: 240, md: 340 },
            mx: 'auto',
            mb: 1.5,
            borderRadius: '16px',
            objectFit: 'contain'
          }}
        />
        <Barres {...passage} instant={instant} hauteur={{ xs: 60, md: 64 }}>
          <Box
            sx={{
              height: '100%',
              bgcolor: 'primary.main',
              opacity: 0.35
            }}
          />
        </Barres>
        <Box sx={styleRangee}>
          <Button
            variant="outlined"
            disabled={!duree || enCours}
            onClick={() => {
              const v = video.current;
              if (!v) return;
              if (lecture) return v.pause();
              v.currentTime = debut;
              v.playbackRate = reglages.vitesse;
              v.play().catch(() => {});
            }}
            startIcon={lecture ? <PauseIcon /> : <PlayIcon />}
            sx={styleBouton}
          >
            {lecture ? 'Arrêter' : 'Voir le passage'}
          </Button>
        </Box>
        <Bornes {...passage} />
        <Box
          sx={{
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }
          }}
        >
          <Pastilles
            titre="Taille"
            valeur={reglages.largeur}
            options={TAILLES}
            onChange={(largeur) => regler({ largeur })}
            {...reglage}
          />
          <Pastilles
            titre="Vitesse"
            valeur={reglages.vitesse}
            options={VITESSES}
            onChange={(vitesse) => regler({ vitesse })}
            {...reglage}
          />
          <Pastilles
            titre="Mouvement"
            valeur={reglages.images}
            options={MOUVEMENTS}
            onChange={(images) => regler({ images })}
            {...reglage}
          />
          <Pastilles
            titre="Répétition"
            valeur={reglages.repetition}
            options={REPETITIONS}
            onChange={(repetition) => regler({ repetition })}
            {...reglage}
          />
        </Box>
        <Box sx={{ ...styleRangee, alignItems: 'center', mt: 2.5 }}>
          {enCours ? (
            <Button
              variant="outlined"
              color="error"
              onClick={arreter}
              sx={styleBouton}
            >
              Annuler
            </Button>
          ) : (
            <Button
              variant="contained"
              disabled={!duree}
              onClick={lancer}
              sx={styleBouton}
            >
              Créer le GIF
            </Button>
          )}
          <Button
            color="error"
            onClick={() => changer(null)}
            startIcon={<CloseIcon />}
            sx={styleBouton}
          >
            Changer
          </Button>
          {duree > 0 && (
            <Typography variant="body2" color="text.secondary">
              Durée du GIF : {ecrireInstant(dureeFinale(reglages))}
            </Typography>
          )}
        </Box>
      </PanneauEntree>
      <Box ref={bas} mt={1.5}>
        {(enCours || resultat) && (
          <PanneauResultat>
            <ToolFileResult
              title="GIF"
              value={resultat}
              loading={enCours}
              loadingText="Création du GIF... Gardez cette page affichée."
            />
            {resultat && (
              <Typography role="status" mt={1}>
                <b>{taille(resultat.size)}</b> pour{' '}
                {ecrireInstant(dureeFinale(reglages))}.
                {resultat.size > 8 * 1024 * 1024 &&
                  ' C’est lourd pour un message : essayez un passage plus court, « Petite » ou « Saccadé ».'}
              </Typography>
            )}
          </PanneauResultat>
        )}
      </Box>
    </Box>
  );
}
