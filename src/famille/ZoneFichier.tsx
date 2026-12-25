import { Box, Button, Typography } from '@mui/material';
import ImageIcon from '@mui/icons-material/AddPhotoAlternate';
import VideoIcon from '@mui/icons-material/VideoFile';
import AudioIcon from '@mui/icons-material/AudioFile';
import PdfIcon from '@mui/icons-material/PictureAsPdf';
import BoutonColler, { peutCollerImage } from './BoutonColler';
import { estTactile } from './fichiers';
import { styleBouton } from './styles';

const TYPES = {
  image: { Icone: ImageIcon, un: 'une image', des: 'des images' },
  video: { Icone: VideoIcon, un: 'une vidéo', des: 'des vidéos' },
  audio: {
    Icone: AudioIcon,
    un: 'un fichier audio',
    des: 'des fichiers audio'
  },
  pdf: { Icone: PdfIcon, un: 'un PDF', des: 'des PDF' }
};

/** Contenu du cadre tant qu'aucun fichier n'est choisi */
export default function ZoneFichier({
  type,
  accept,
  plusieurs,
  survol,
  onChoisir,
  onImage
}: {
  type: keyof typeof TYPES;
  accept: string[];
  plusieurs?: boolean;
  /** Un fichier est en train d'être glissé au-dessus du cadre */
  survol: boolean;
  onChoisir: () => void;
  onImage: (image: File) => void;
}) {
  // « Images en PDF » se déclare de type pdf mais attend des images
  const { Icone, un, des } =
    TYPES[
      accept.every((a) => /^image|^\.(jpe?g|png|hei|webp)/.test(a))
        ? 'image'
        : type
    ];
  const nom = plusieurs ? des : un;
  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 1.5,
        p: 2
      }}
    >
      <Icone sx={{ fontSize: 52, color: 'primary.main' }} />
      {survol ? (
        <Typography color="primary" fontSize={18} fontWeight={700}>
          Lâchez pour ajouter
        </Typography>
      ) : (
        <>
          {!estTactile() && (
            <Typography color="text.secondary">
              Glissez {nom} ici, ou
            </Typography>
          )}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 1,
              width: { xs: '100%', sm: 'auto' },
              maxWidth: { xs: 280, sm: 'none' }
            }}
          >
            <Button
              variant="contained"
              onClick={(e) => {
                e.stopPropagation();
                onChoisir();
              }}
              sx={styleBouton}
            >
              Choisir {nom}
            </Button>
            {peutCollerImage(accept) && <BoutonColler onImage={onImage} />}
          </Box>
        </>
      )}
    </Box>
  );
}
