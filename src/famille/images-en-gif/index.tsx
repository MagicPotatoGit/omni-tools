import { useContext, useRef, useState } from 'react';
import { Typography } from '@mui/material';
import ToolContent from '@components/ToolContent';
import ToolMultipleImageInput, {
  type MultiImageInput
} from '@components/input/ToolMultipleImageInput';
import type { GetGroupsType } from '@components/options/ToolOptions';
import ToolFileResult from '@components/result/ToolFileResult';
import type { ToolComponentProps } from '@tools/defineTool';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { taille } from '../fichiers';
import Pastilles, { type Option } from '../Pastilles';
import { LOURD, TAILLES } from '../video-en-gif/service';
import { imagesEnGif, type Reglages } from './service';

const DUREES: Option<number>[] = [
  [2, 'Très lent', 'Chaque image reste 2 secondes.'],
  [1, 'Lent', 'Chaque image reste 1 seconde.'],
  [0.5, 'Normal', 'Chaque image reste une demi-seconde.'],
  [0.25, 'Rapide', '4 images par seconde.'],
  [0.1, 'Très rapide', '10 images par seconde : pour des photos en rafale.']
];
const REPETITIONS: Option<Reglages['repetition']>[] = [
  [
    'simple',
    'Simple',
    'Après la dernière image, le GIF repart de la première.'
  ],
  ['retour', 'Aller-retour', 'Le GIF revient en arrière, image par image.']
];

/** Page « Images en GIF animé » */
export default function ImagesEnGif({ title }: ToolComponentProps) {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [images, setImages] = useState<MultiImageInput[]>([]);
  const [resultat, setResultat] = useState<File | null>(null);
  const [enCours, setEnCours] = useState(false);
  /** Seul le dernier réglage choisi compte */
  const essai = useRef(0);

  const calculer = async (reglages: Reglages, choisies: MultiImageInput[]) => {
    const numero = ++essai.current;
    setResultat(null);
    setEnCours(choisies.length > 0);
    if (!choisies.length) return;
    try {
      const gif = await imagesEnGif(
        choisies.map(({ file }) => file),
        reglages
      );
      if (numero === essai.current) setResultat(gif);
    } catch (erreur) {
      if (numero !== essai.current) return;
      console.warn('GIF impossible', erreur);
      showSnackBar(
        "Le GIF n'a pas pu être créé. Une photo HEIC doit d'abord passer dans « Convertir en JPG ».",
        'error'
      );
    } finally {
      if (numero === essai.current) setEnCours(false);
    }
  };

  const getGroups: GetGroupsType<Reglages> = ({ values, updateField }) => [
    {
      title: 'Vitesse',
      component: (
        <Pastilles
          nom="Vitesse"
          valeur={values.duree}
          options={DUREES}
          onChange={(v) => updateField('duree', v)}
        />
      )
    },
    {
      title: 'Taille',
      component: (
        <Pastilles
          nom="Taille"
          valeur={values.largeur}
          options={TAILLES.map(
            ([v, nom]): Option<number> => [
              v,
              nom,
              `${v} pixels de large au maximum.`
            ]
          )}
          onChange={(v) => updateField('largeur', v)}
        />
      )
    },
    {
      title: 'Répétition',
      component: (
        <Pastilles
          nom="Répétition"
          valeur={values.repetition}
          options={REPETITIONS}
          onChange={(v) => updateField('repetition', v)}
        />
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      input={images}
      setInput={setImages}
      inputComponent={
        <ToolMultipleImageInput
          value={images}
          onChange={setImages}
          type="image"
          accept={['image/*']}
          title="Images de départ"
        />
      }
      resultComponent={
        <>
          <ToolFileResult
            title="GIF animé"
            value={resultat}
            loading={enCours}
            loadingText="Création du GIF..."
          />
          {resultat && (
            <Typography role="status" mt={1}>
              Poids du GIF : <b>{taille(resultat.size)}</b>.
              {resultat.size > LOURD &&
                ' C’est lourd pour un message : essayez une taille plus petite.'}
            </Typography>
          )}
        </>
      }
      initialValues={
        { largeur: 480, duree: 0.5, repetition: 'simple' } as Reglages
      }
      getGroups={getGroups}
      compute={calculer}
    />
  );
}
