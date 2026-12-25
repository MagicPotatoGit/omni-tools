import { useContext, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Slider,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PauseIcon from '@mui/icons-material/Pause';
import PlayIcon from '@mui/icons-material/PlayArrow';
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type PercentCrop
} from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import ToolVideoInput from '@components/input/ToolVideoInput';
import ToolFileResult from '@components/result/ToolFileResult';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import { cropVideo } from '../pages/tools/video/crop-video/service';
import { convertirPuce, type Cadre } from './convertir-video/puce';
import { arreterCalculs, lireTemps } from './convertir-video/service';
import { useEcranAllume } from './ecran';
import { PanneauEntree, PanneauResultat } from './Panneaux';
import { styleBouton, styleChoix, styleRangee } from './styles';

const FORMES: [string, number | undefined][] = [
  ['Libre', undefined],
  ['Carré', 1],
  ['Vertical 9:16', 9 / 16],
  ['Horizontal 16:9', 16 / 9]
];
const DEPART: PercentCrop = { unit: '%', x: 10, y: 10, width: 80, height: 80 };

/** Du cadre à l'écran aux pixels de la vidéo, en nombres pairs */
export function versPixels(
  zone: PercentCrop,
  largeur: number,
  hauteur: number
): Cadre {
  const pair = (n: number) => Math.round(n / 2) * 2;
  const borner = (debut: number, taille: number, total: number) => {
    const t = Math.min(total - (total % 2), Math.max(2, pair(taille)));
    return [Math.max(0, Math.min(pair(debut), total - t)), t];
  };
  const [left, width] = borner(
    (zone.x * largeur) / 100,
    (zone.width * largeur) / 100,
    largeur
  );
  const [top, height] = borner(
    (zone.y * hauteur) / 100,
    (zone.height * hauteur) / 100,
    hauteur
  );
  return { left, top, width, height };
}

async function recadrer(
  source: File,
  cadre: Cadre,
  onProgres: (pourcent: number | null) => void,
  arrete: () => boolean
): Promise<File> {
  const nom = `${source.name.replace(/\.[^/.]+$/, '')}-recadrée.mp4`;
  const type = { type: 'video/mp4' };
  try {
    const donnees = await convertirPuce(
      source,
      'mp4',
      'meilleur',
      onProgres,
      arrete,
      cadre
    );
    if (donnees) return new File([donnees], nom, type);
  } catch (erreur) {
    if (arrete()) throw erreur;
    console.warn('Puce vidéo inutilisable, passage à ffmpeg', erreur);
  }
  if (arrete()) throw new Error('arrêté');
  onProgres(null);
  const { left: x, top: y, width, height } = cadre;
  const fichier = await cropVideo(source, { x, y, width, height });
  if (!fichier.size) throw new Error('résultat vide');
  return new File([fichier], nom, type);
}

/**
 * Page « Recadrer une vidéo ». Chez l'auteur, il faut saisir la position et la
 * taille en pixels ; ici, un cadre se déplace sur la vidéo.
 */
export default function RecadrerVideo() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [adresse, setAdresse] = useState('');
  const [resultat, setResultat] = useState<File | null>(null);
  const [zone, setZone] = useState<PercentCrop>(DEPART);
  const [forme, setForme] = useState(FORMES[0][0]);
  const [taille, setTaille] = useState<[number, number] | null>(null);
  const [duree, setDuree] = useState(0);
  const [instant, setInstant] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [progres, setProgres] = useState<number | null>(0);
  const [restant, setRestant] = useState<number | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bas = useRef<HTMLDivElement>(null);
  const essai = useRef(0);
  const actif = useRef(false);
  actif.current = enCours;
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

  // Le panneau du résultat vient d'apparaître : on l'amène à l'écran
  useEffect(() => {
    if (enCours) bas.current?.scrollIntoView({ behavior: 'smooth' });
  }, [enCours]);

  const arreter = () => {
    essai.current++;
    if (enCours) arreterCalculs();
    setEnCours(false);
  };
  const changer = (fichier: File | null) => {
    arreter();
    setSource(fichier);
    setResultat(null);
    setTaille(null);
    setZone(DEPART);
    setForme(FORMES[0][0]);
    setInstant(0);
    setLecture(false);
  };

  const rapport = FORMES.find(([nom]) => nom === forme)?.[1];
  const choisirForme = (nom: string) => {
    setForme(nom);
    setResultat(null);
    const voulu = FORMES.find(([n]) => n === nom)?.[1];
    if (!voulu || !taille) return;
    const [l, h] = taille;
    // Le plus grand cadre de cette forme qui tient dans la vidéo
    const cote = voulu > l / h ? { width: 100 } : { height: 100 };
    setZone(
      centerCrop(
        makeAspectCrop({ unit: '%', ...cote }, voulu, l, h),
        l,
        h
      ) as PercentCrop
    );
  };

  const cadre = taille && versPixels(zone, ...taille);

  const lancer = async () => {
    if (!source || !cadre) return;
    video.current?.pause();
    const numero = ++essai.current;
    const arrete = () => numero !== essai.current;
    setResultat(null);
    setEnCours(true);
    setProgres(0);
    setRestant(null);
    const depart = performance.now();
    try {
      const fichier = await recadrer(
        source,
        cadre,
        (p) => {
          if (arrete()) return;
          setProgres(p);
          const ecoule = (performance.now() - depart) / 1000;
          setRestant(
            p && p >= 3 && ecoule > 4 ? (ecoule * (100 - p)) / p : null
          );
        },
        arrete
      );
      if (!arrete()) setResultat(fichier);
    } catch (erreur) {
      if (arrete()) return;
      console.warn('Recadrage impossible', erreur);
      arreterCalculs();
      showSnackBar(
        "Cette vidéo n'a pas pu être recadrée. Essayez de la passer d'abord dans « Convertir une vidéo ».",
        'error'
      );
    } finally {
      if (!arrete()) setEnCours(false);
    }
  };

  if (!source)
    return (
      <Box id="tool">
        <PanneauEntree>
          <ToolVideoInput
            value={null}
            onChange={changer}
            title="Vidéo à recadrer"
          />
        </PanneauEntree>
      </Box>
    );

  return (
    <Box id="tool">
      <PanneauEntree>
        <Typography mb={1.5}>
          Déplacez le cadre et tirez ses coins, au doigt ou à la souris. Tout ce
          qui est assombri sera coupé.
        </Typography>
        <ToggleButtonGroup
          exclusive
          color="primary"
          value={forme}
          aria-label="Forme du cadre"
          disabled={!taille || enCours}
          onChange={(_, v: string | null) => v && choisirForme(v)}
          sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}
        >
          {FORMES.map(([nom]) => (
            <ToggleButton key={nom} value={nom} sx={styleChoix}>
              {nom}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Box
          sx={{
            textAlign: 'center',
            // Les bords du cadre restent faciles à attraper
            px: 1.5,
            '& .ReactCrop': {
              '--rc-drag-handle-size': '18px',
              '--rc-drag-handle-mobile-size': '30px',
              '--rc-drag-handle-bg-colour': '#9C4480',
              '--rc-border-color': '#fff',
              touchAction: 'none',
              maxWidth: '100%',
              // La vidéo en hérite : elle tient entière à l'écran
              maxHeight: '60vh'
            }
          }}
        >
          <ReactCrop
            crop={zone}
            onChange={(_, pourcent) => {
              setZone(pourcent);
              setResultat(null);
            }}
            aspect={rapport}
            disabled={!taille || enCours}
            keepSelection
            ruleOfThirds
            minWidth={40}
            minHeight={40}
            ariaLabels={{
              cropArea: 'Cadre : flèches du clavier pour le déplacer',
              nwDragHandle: 'Coin en haut à gauche',
              nDragHandle: 'Bord du haut',
              neDragHandle: 'Coin en haut à droite',
              eDragHandle: 'Bord de droite',
              seDragHandle: 'Coin en bas à droite',
              sDragHandle: 'Bord du bas',
              swDragHandle: 'Coin en bas à gauche',
              wDragHandle: 'Bord de gauche'
            }}
          >
            <video
              ref={video}
              src={adresse || undefined}
              playsInline
              muted
              loop
              preload="auto"
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                if (!v.videoWidth) return;
                setTaille([v.videoWidth, v.videoHeight]);
                // Tous les coins du cadre doivent être visibles à l'écran
                requestAnimationFrame(() =>
                  v.scrollIntoView({ block: 'center' })
                );
                setDuree(Number.isFinite(v.duration) ? v.duration : 0);
                // Sans cela, l'iPhone affiche un cadre vide avant la lecture
                v.currentTime = Math.min(0.1, v.duration / 2 || 0);
              }}
              onTimeUpdate={(e) => setInstant(e.currentTarget.currentTime)}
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
            />
          </ReactCrop>
        </Box>
        {duree > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1.5 }}>
            <IconButton
              color="primary"
              aria-label={lecture ? 'Pause' : 'Lire la vidéo'}
              onClick={() =>
                lecture
                  ? video.current?.pause()
                  : video.current?.play().catch(() => {})
              }
              sx={{ width: 44, height: 44 }}
            >
              {lecture ? <PauseIcon /> : <PlayIcon />}
            </IconButton>
            <Slider
              aria-label="Moment de la vidéo"
              min={0}
              max={duree}
              step={0.1}
              value={Math.min(instant, duree)}
              onChange={(_, v) => {
                if (video.current) video.current.currentTime = v as number;
                setInstant(v as number);
              }}
            />
          </Box>
        )}
        <Box sx={{ ...styleRangee, alignItems: 'center' }}>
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
              disabled={!cadre}
              onClick={lancer}
              sx={styleBouton}
            >
              Recadrer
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
          {cadre && (
            <Typography variant="body2" color="text.secondary">
              Image finale : {cadre.width} × {cadre.height}
            </Typography>
          )}
        </Box>
      </PanneauEntree>
      <Box ref={bas} mt={1.5}>
        {(enCours || resultat) && (
          <PanneauResultat>
            <ToolFileResult
              title="Vidéo recadrée"
              value={resultat}
              loading={enCours}
              loadingText={`Recadrage${
                progres === null ? ' en cours' : ` : ${progres} %`
              }.${
                restant === null
                  ? ''
                  : ` Encore ${restant < 8 ? '' : 'environ '}${lireTemps(
                      restant
                    )}.`
              } Gardez cette page affichée.`}
            />
          </PanneauResultat>
        )}
      </Box>
    </Box>
  );
}
