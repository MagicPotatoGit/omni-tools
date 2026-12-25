import { useEffect, useState, type RefObject } from 'react';
import { Box, Button } from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import PlayIcon from '@mui/icons-material/PlayArrow';
import { Barres, bornerDebut, bornerFin, Bornes, useLecture } from './Passage';
import { styleBouton, styleRangee } from './styles';

export const VIDEOS = ['video/*', '.mkv'];
export const VIDEO_ILLISIBLE =
  "Ce navigateur ne sait pas afficher cette vidéo. Passez-la d'abord dans « Convertir une vidéo ».";

/** Une vidéo, et deux barres pour en choisir un passage */
export default function PassageVideo({
  video,
  source,
  duree,
  debut,
  fin,
  vitesse = 1,
  muet,
  disabled,
  onDuree,
  onPassage,
  onIllisible
}: {
  video: RefObject<HTMLVideoElement>;
  source: File;
  duree: number;
  debut: number;
  fin: number;
  /** Vitesse de l'aperçu */
  vitesse?: number;
  muet?: boolean;
  disabled: boolean;
  onDuree: (secondes: number) => void;
  onPassage: (debut: number, fin: number) => void;
  onIllisible: () => void;
}) {
  const [adresse, setAdresse] = useState('');
  const { lecture, setLecture, instant, setInstant } = useLecture(video, fin);
  useEffect(() => {
    const url = URL.createObjectURL(source);
    setAdresse(url);
    setInstant(null);
    setLecture(false);
    return () => URL.revokeObjectURL(url);
  }, [source, setInstant, setLecture]);

  /** La vidéo montre l'image de la barre que l'on déplace */
  const montrer = (secondes: number) => {
    const v = video.current;
    if (!v) return;
    v.pause();
    v.currentTime = Math.min(secondes, duree - 0.05);
    setInstant(null);
  };
  const passage = {
    duree,
    debut,
    fin,
    disabled,
    onDebut: (s: number) => {
      const d = bornerDebut(s, fin);
      onPassage(d, fin);
      montrer(d);
    },
    onFin: (s: number) => {
      const f = bornerFin(s, debut, duree);
      onPassage(debut, f);
      montrer(f);
    }
  };

  return (
    <>
      <Box
        component="video"
        ref={video}
        src={adresse || undefined}
        playsInline
        muted={muet}
        preload="auto"
        onLoadedMetadata={(e: React.SyntheticEvent<HTMLVideoElement>) => {
          const v = e.currentTarget;
          if (!v.videoWidth || !Number.isFinite(v.duration)) return;
          onDuree(v.duration);
          // Sans cela, l'iPhone affiche un cadre vide avant la lecture
          v.currentTime = Math.min(0.1, v.duration / 2);
        }}
        onPlay={() => setLecture(true)}
        onPause={() => setLecture(false)}
        onError={() => adresse && onIllisible()}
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
        <Box sx={{ height: '100%', bgcolor: 'primary.main', opacity: 0.35 }} />
      </Barres>
      <Box sx={styleRangee}>
        <Button
          variant="outlined"
          disabled={!duree || disabled}
          onClick={() => {
            const v = video.current;
            if (!v) return;
            if (lecture) return v.pause();
            v.currentTime = debut;
            v.playbackRate = vitesse;
            v.play().catch(() => {});
          }}
          startIcon={lecture ? <PauseIcon /> : <PlayIcon />}
          sx={styleBouton}
        >
          {lecture ? 'Arrêter' : 'Voir le passage'}
        </Button>
      </Box>
      <Bornes {...passage} />
    </>
  );
}
