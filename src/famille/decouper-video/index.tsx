import { useContext, useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ToolVideoInput from '@components/input/ToolVideoInput';
import ToolFileResult from '@components/result/ToolFileResult';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import BoutonChanger from '../BoutonChanger';
import { useCalculVideo } from '../calcul';
import { decouperVideo } from '../convertir-video/service';
import { ecrireInstant } from '../decouper-audio/onde';
import { PanneauEntree, PanneauResultat } from '../Panneaux';
import PassageVideo, { VIDEO_ILLISIBLE, VIDEOS } from '../PassageVideo';
import Poids from '../Poids';
import { styleBouton, styleRangee } from '../styles';

/**
 * Page « Découper une vidéo ». L'outil d'origine garde, cachées dans le
 * fichier, les images d'avant le début choisi.
 */
export default function DecouperVideo() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [duree, setDuree] = useState(0);
  const [[debut, fin], setPassage] = useState([0, 0]);
  const video = useRef<HTMLVideoElement>(null);
  const { resultat, enCours, texte, bas, arreter, lancer } =
    useCalculVideo('Découpe');

  const changer = (fichier: File | null) => {
    arreter();
    setSource(fichier);
    setDuree(0);
  };

  if (!source)
    return (
      <Box id="tool">
        <PanneauEntree>
          <ToolVideoInput
            value={null}
            onChange={changer}
            title="Vidéo à découper"
          />
        </PanneauEntree>
      </Box>
    );

  return (
    <Box id="tool">
      <PanneauEntree>
        <Typography mb={1.5}>
          Tirez les deux barres, au doigt ou à la souris. Seul le passage en
          couleur sera gardé.
        </Typography>
        <PassageVideo
          video={video}
          source={source}
          duree={duree}
          debut={debut}
          fin={fin}
          disabled={enCours}
          onDuree={(d) => {
            setDuree(d);
            setPassage([0, d]);
          }}
          onPassage={(d, f) => {
            arreter();
            setPassage([d, f]);
          }}
          onIllisible={() => {
            changer(null);
            showSnackBar(VIDEO_ILLISIBLE, 'error');
          }}
        />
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
              disabled={!duree}
              onClick={() => {
                video.current?.pause();
                lancer(
                  (suivre, arrete) =>
                    decouperVideo(source, [debut, fin], suivre, arrete),
                  "Cette vidéo n'a pas pu être découpée. Essayez de la passer d'abord dans « Convertir une vidéo »."
                );
              }}
              sx={styleBouton}
            >
              Découper
            </Button>
          )}
          <BoutonChanger accept={VIDEOS} onFichier={changer} />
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
              title="Vidéo découpée"
              value={resultat}
              loading={enCours}
              loadingText={texte}
            />
            <Poids avant={source} apres={resultat} />
          </PanneauResultat>
        )}
      </Box>
    </Box>
  );
}
