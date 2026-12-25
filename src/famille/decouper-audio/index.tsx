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
import { useTheme } from '@mui/material/styles';
import ToolAudioInput from '@components/input/ToolAudioInput';
import ToolFileResult from '@components/result/ToolFileResult';
import type { AudioFormat } from 'pages/tools/converters/audio-converter/types';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import {
  ACCEPTE,
  convertirAudio,
  type Qualite
} from '../convertir-audio/service';
import { taille } from '../fichiers';
import { PanneauEntree, PanneauResultat } from '../Panneaux';
import {
  Barres,
  bornerDebut,
  bornerFin,
  Bornes,
  MINI,
  useLecture
} from '../Passage';
import { styleBouton, styleChoix, styleRangee } from '../styles';
import { ecrireInstant, lireSon } from './onde';

const SORTIES: [string, AudioFormat, Qualite][] = [
  ['Musique (MP3)', 'mp3', 'meilleur'],
  ['Voix (MP3 léger)', 'mp3', 'voix'],
  ['AAC', 'aac', 'meilleur'],
  ['WAV (lourd)', 'wav', 'meilleur']
];
const TRAITS = 160;

function Dessin({ traits }: { traits: number[] }) {
  const { palette } = useTheme();
  return (
    <svg
      viewBox={`0 0 ${TRAITS} 100`}
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      style={{ display: 'block' }}
      aria-hidden
    >
      {traits.map((t, i) => {
        const h = Math.max(2, t * 92);
        return (
          <rect
            key={i}
            x={i + 0.18}
            width={0.64}
            y={50 - h / 2}
            height={h}
            fill={palette.primary.main}
          />
        );
      })}
    </svg>
  );
}

/**
 * Page « Découper un audio ». Chez l'auteur, il faut saisir le début et la fin
 * en HH:MM:SS ; ici, deux barres se déplacent sur le dessin du son.
 */
export default function DecouperAudio() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [adresse, setAdresse] = useState('');
  const [duree, setDuree] = useState(0);
  /** null : pas encore dessiné ; vide : dessin impossible */
  const [traits, setTraits] = useState<number[] | null>(null);
  const [[debut, fin], setPassage] = useState([0, 0]);
  const [sortie, setSortie] = useState(SORTIES[0][0]);
  const [resultat, setResultat] = useState<File | null>(null);
  const [enCours, setEnCours] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const { lecture, setLecture, instant, setInstant } = useLecture(audio, fin);
  const bas = useRef<HTMLDivElement>(null);
  const essai = useRef(0);
  /** Les barres ont bougé : ne plus les remettre aux extrémités */
  const touche = useRef(false);

  useEffect(() => {
    if (!source) return;
    let parti = false;
    const url = URL.createObjectURL(source);
    setAdresse(url);
    lireSon(source, TRAITS).then((son) => {
      if (parti) return;
      setTraits(son?.traits ?? []);
      if (son) commencer(son.duree);
    });
    return () => {
      parti = true;
      URL.revokeObjectURL(url);
    };
  }, [source]);

  useEffect(() => {
    if (enCours) bas.current?.scrollIntoView({ behavior: 'smooth' });
  }, [enCours]);

  const commencer = (total: number) => {
    if (!Number.isFinite(total) || total <= 0) return;
    setDuree(total);
    setPassage(([d, f]) =>
      touche.current
        ? [Math.min(d, total - MINI), Math.min(f, total)]
        : [0, total]
    );
  };
  const oublier = () => {
    essai.current++;
    setResultat(null);
    setEnCours(false);
  };
  const changer = (fichier: File | null) => {
    oublier();
    touche.current = false;
    setSource(fichier);
    setDuree(0);
    setTraits(null);
    setInstant(null);
    setLecture(false);
  };
  const deplacer = (d: number, f: number) => {
    oublier();
    touche.current = true;
    audio.current?.pause();
    setInstant(null);
    setPassage([d, f]);
  };
  const deplacerDebut = (s: number) => deplacer(bornerDebut(s, fin), fin);
  const deplacerFin = (s: number) =>
    deplacer(debut, bornerFin(s, debut, duree));

  const ecouter = (depuis: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = depuis;
    a.play().catch(() =>
      showSnackBar('Ce navigateur ne sait pas lire ce fichier audio.', 'error')
    );
  };

  const lancer = async () => {
    if (!source) return;
    audio.current?.pause();
    oublier();
    const numero = essai.current;
    const [, format, qualite] =
      SORTIES.find(([nom]) => nom === sortie) ?? SORTIES[0];
    setEnCours(true);
    try {
      const fichier = await convertirAudio(source, format, qualite, [
        debut,
        fin
      ]);
      if (numero === essai.current) setResultat(fichier);
    } catch (erreur) {
      if (numero !== essai.current) return;
      console.warn('Découpe impossible', erreur);
      showSnackBar("Ce fichier audio n'a pas pu être découpé.", 'error');
    } finally {
      if (numero === essai.current) setEnCours(false);
    }
  };

  if (!source)
    return (
      <Box id="tool">
        <PanneauEntree>
          <ToolAudioInput
            value={null}
            onChange={changer}
            accept={ACCEPTE}
            title="Audio à découper"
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

  return (
    <Box id="tool">
      <PanneauEntree>
        <Typography mb={0.5}>
          Tirez les deux barres, au doigt ou à la souris. Seul le passage en
          couleur sera gardé.
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={1.5}>
          {source.name}, {taille(source.size)}
        </Typography>
        <audio
          ref={audio}
          src={adresse || undefined}
          preload="auto"
          onLoadedMetadata={(e) => {
            if (!duree) commencer(e.currentTarget.duration);
          }}
          onPlay={() => setLecture(true)}
          onPause={() => setLecture(false)}
          onError={() => {
            if (!adresse || duree) return;
            changer(null);
            showSnackBar(
              "Ce navigateur ne sait pas lire ce fichier. Passez-le d'abord dans « Convertisseur audio ».",
              'error'
            );
          }}
        />
        <Barres {...passage} instant={instant} hauteur={{ xs: 130, md: 170 }}>
          {traits === null ? (
            <Typography
              color="text.secondary"
              sx={{ pt: 1.5, textAlign: 'center' }}
            >
              Dessin du son en cours...
            </Typography>
          ) : (
            <Dessin traits={traits.length ? traits : Array(TRAITS).fill(0.3)} />
          )}
        </Barres>
        {traits?.length === 0 && duree > 0 && (
          <Typography variant="body2" color="text.secondary" mt={1}>
            Ce son ne peut pas être dessiné, mais les barres fonctionnent.
          </Typography>
        )}
        <Box sx={styleRangee}>
          <Button
            variant="outlined"
            disabled={!duree}
            onClick={() => (lecture ? audio.current?.pause() : ecouter(debut))}
            startIcon={lecture ? <PauseIcon /> : <PlayIcon />}
            sx={styleBouton}
          >
            {lecture ? 'Arrêter' : 'Écouter'}
          </Button>
          <Button
            variant="outlined"
            disabled={!duree || fin - debut <= 3}
            aria-label="Écouter les 3 dernières secondes"
            onClick={() => ecouter(fin - 3)}
            startIcon={<PlayIcon />}
            sx={styleBouton}
          >
            Écouter la fin
          </Button>
        </Box>
        <Bornes {...passage} />
        <ToggleButtonGroup
          exclusive
          color="primary"
          value={sortie}
          aria-label="Fichier final"
          disabled={enCours}
          onChange={(_, v: string | null) => {
            if (!v) return;
            oublier();
            setSortie(v);
          }}
          sx={{ flexWrap: 'wrap', gap: 1 }}
        >
          {SORTIES.map(([nom]) => (
            <ToggleButton key={nom} value={nom} sx={styleChoix}>
              {nom}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Box sx={{ ...styleRangee, alignItems: 'center' }}>
          <Button
            variant="contained"
            disabled={!duree || enCours}
            onClick={lancer}
            sx={styleBouton}
          >
            Découper
          </Button>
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
              Passage gardé : {ecrireInstant(fin - debut)} sur{' '}
              {ecrireInstant(duree)}
            </Typography>
          )}
        </Box>
      </PanneauEntree>
      <Box ref={bas} mt={1.5}>
        {(enCours || resultat) && (
          <PanneauResultat>
            <ToolFileResult
              title="Audio découpé"
              value={resultat}
              loading={enCours}
            />
            {resultat && (
              <Typography role="status" mt={1}>
                {taille(source.size)} au départ, <b>{taille(resultat.size)}</b>{' '}
                maintenant.
              </Typography>
            )}
          </PanneauResultat>
        )}
      </Box>
    </Box>
  );
}
