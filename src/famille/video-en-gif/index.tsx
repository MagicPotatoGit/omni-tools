import { useContext, useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ToolVideoInput from '@components/input/ToolVideoInput';
import ToolFileResult from '@components/result/ToolFileResult';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import BoutonChanger from '../BoutonChanger';
import { useCalculVideo } from '../calcul';
import { ecrireInstant } from '../decouper-audio/onde';
import { PanneauEntree, PanneauResultat } from '../Panneaux';
import PassageVideo, { VIDEO_ILLISIBLE, VIDEOS } from '../PassageVideo';
import Pastilles, { type Option } from '../Pastilles';
import Poids from '../Poids';
import { styleBouton, styleRangee } from '../styles';
import {
  creerGif,
  dureeFinale,
  LOURD,
  TAILLES,
  type Reglages
} from './service';

const VITESSES: Option<number>[] = [
  [0.5, 'Ralenti', 'Deux fois plus lent, et deux fois plus lourd.'],
  [1, 'Normale', 'La vitesse de la vidéo.'],
  [1.5, 'Rapide', 'Une fois et demie plus vite, et plus léger.'],
  [2, 'Très rapide', 'Deux fois plus vite, et deux fois plus léger.']
];
const MOUVEMENTS: Option<number>[] = [
  [
    5,
    'Saccadé',
    '5 images par seconde : effet diaporama, et deux fois plus léger.'
  ],
  [10, 'Normal', '10 images par seconde.'],
  [15, 'Fluide', '15 images par seconde : plus lourd.']
];
const REPETITIONS: Option<Reglages['repetition']>[] = [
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

/** Page « Vidéo en GIF » : le passage aux barres, et quatre réglages simples */
export default function VideoEnGif() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [duree, setDuree] = useState(0);
  const [reglages, setReglages] = useState<Reglages>({
    debut: 0,
    fin: 0,
    largeur: 320,
    vitesse: 1,
    images: 10,
    repetition: 'simple'
  });
  const video = useRef<HTMLVideoElement>(null);
  const { resultat, enCours, texte, bas, arreter, lancer } =
    useCalculVideo('Création du GIF');
  const { debut, fin } = reglages;

  const changer = (fichier: File | null) => {
    arreter();
    setSource(fichier);
    setDuree(0);
  };
  const regler = (nouveau: Partial<Reglages>) => {
    arreter();
    setReglages((r) => ({ ...r, ...nouveau }));
  };

  const creer = () => {
    const v = video.current;
    if (!source || !v) return;
    v.pause();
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
    lancer(
      () => creerGif(source, reglages),
      "Le GIF n'a pas pu être créé. Essayez un passage plus court ou une taille plus petite."
    );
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

  const reglage = { disabled: enCours };

  return (
    <Box id="tool">
      <PanneauEntree>
        <Typography mb={1.5}>
          Tirez les deux barres pour choisir le passage.
          {duree > CONSEIL &&
            ` Les ${CONSEIL} premières secondes sont proposées : au-delà, un GIF devient vite très lourd.`}
        </Typography>
        <PassageVideo
          video={video}
          source={source}
          duree={duree}
          debut={debut}
          fin={fin}
          vitesse={reglages.vitesse}
          muet
          disabled={enCours}
          onDuree={(d) => {
            setDuree(d);
            regler({ debut: 0, fin: Math.min(CONSEIL, d) });
          }}
          onPassage={(d, f) => regler({ debut: d, fin: f })}
          onIllisible={() => {
            changer(null);
            showSnackBar(VIDEO_ILLISIBLE, 'error');
          }}
        />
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
              onClick={creer}
              sx={styleBouton}
            >
              Créer le GIF
            </Button>
          )}
          <BoutonChanger accept={VIDEOS} onFichier={changer} />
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
              loadingText={texte}
            />
            <Poids avant={source} apres={resultat}>
              {resultat &&
                resultat.size > LOURD &&
                ' C’est lourd pour un message : essayez un passage plus court, « Petite » ou « Saccadé ».'}
            </Poids>
          </PanneauResultat>
        )}
      </Box>
    </Box>
  );
}
