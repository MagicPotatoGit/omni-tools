import { useContext, useRef, useState } from 'react';
import { Typography } from '@mui/material';
import ToolContent from '@components/ToolContent';
import ToolAudioInput from '@components/input/ToolAudioInput';
import ToolVideoInput from '@components/input/ToolVideoInput';
import type { GetGroupsType } from '@components/options/ToolOptions';
import ToolFileResult from '@components/result/ToolFileResult';
import type { ToolComponentProps } from '@tools/defineTool';
import type { AudioFormat } from 'pages/tools/converters/audio-converter/types';
import { useTranslation } from 'react-i18next';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { taille } from '../fichiers';
import Pastilles, { type Option } from '../Pastilles';
import Poids from '../Poids';
import { VITESSES } from '../vitesses';
import {
  ACCEPTE,
  convertirAudio,
  extraireAudio,
  poidsParMinute,
  reglable,
  SansSon,
  type Qualite
} from './service';

type Valeurs = { format: AudioFormat; qualite: Qualite; vitesse: number };
/** Trois outils partagent cette page */
type Travail = 'convertir' | 'extraire' | 'vitesse';

const TEXTES = {
  extraire: {
    depart: 'Vidéo de départ',
    resultat: 'Son de la vidéo',
    aide: "Cet outil garde seulement le son d'une vidéo. Pour écouter une chanson, choisissez « Musique ». Pour un exposé ou une interview, « Voix » donne un fichier bien plus léger."
  },
  vitesse: {
    depart: 'Audio de départ',
    resultat: 'Audio obtenu',
    aide: 'Cet outil accélère ou ralentit un son sans le rendre plus aigu ou plus grave.'
  }
};

const FORMATS: Option<AudioFormat>[] = [
  ['mp3', 'MP3', 'Conseillé : lu partout.'],
  ['aac', 'AAC'],
  ['ogg', 'OGG'],
  ['wav', 'WAV', 'Très lourd.'],
  ['flac', 'FLAC', 'Lourd.']
];
const QUALITES: Option<Qualite>[] = [
  [
    'mini',
    'Voix, très léger',
    'Le plus petit fichier. La voix reste claire, le son est plus étouffé.'
  ],
  [
    'voix',
    'Voix',
    'Pour un devoir, un exposé ou un mémo vocal. Déconseillé pour la musique.'
  ],
  ['musique', 'Musique', 'Bon équilibre pour une chanson.'],
  ['meilleur', 'Meilleure qualité', 'Le fichier le plus lourd.']
];

export default function ConvertirAudio({
  title,
  travail = 'convertir'
}: ToolComponentProps & { travail?: Travail }) {
  const { t } = useTranslation('converters');
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [resultat, setResultat] = useState<File | null>(null);
  const [enCours, setEnCours] = useState(false);
  /** Seul le dernier réglage choisi compte */
  const essai = useRef(0);

  const calculer = async (
    { format, qualite, vitesse }: Valeurs,
    fichier: File | null
  ) => {
    const numero = ++essai.current;
    setResultat(null);
    setEnCours(!!fichier);
    if (!fichier) return;
    try {
      const converti = await (travail === 'extraire'
        ? extraireAudio(fichier, format, qualite)
        : convertirAudio(fichier, format, qualite, undefined, vitesse));
      if (numero === essai.current) setResultat(converti);
    } catch (erreur) {
      if (numero !== essai.current) return;
      console.warn('Conversion impossible', erreur);
      showSnackBar(
        erreur instanceof SansSon
          ? "Cette vidéo n'a pas de son."
          : "Le son n'a pas pu être converti.",
        'error'
      );
    } finally {
      if (numero === essai.current) setEnCours(false);
    }
  };

  const textes =
    travail === 'convertir'
      ? {
          depart: t('audioConverter.inputTitle'),
          resultat: t('audioConverter.outputTitle'),
          aide: t('audioConverter.longDescription')
        }
      : TEXTES[travail];

  const getGroups: GetGroupsType<Valeurs> = ({ values, updateField }) => {
    const format = {
      title: t('audioConverter.outputFormat'),
      component: (
        <Pastilles
          nom="Format"
          valeur={values.format}
          options={FORMATS.map(
            ([format, nom, aide = '']): Option<AudioFormat> => [
              format,
              nom,
              reglable(format)
                ? aide
                : `${aide} Ce format garde tout le son : la qualité ne se règle pas. ${poidsParMinute(
                    format,
                    values.qualite
                  )}`
            ]
          )}
          onChange={(format) => updateField('format', format)}
        />
      )
    };
    const qualite = reglable(values.format)
      ? [
          {
            title: 'Qualité',
            component: (
              <Pastilles
                nom="Qualité"
                valeur={values.qualite}
                options={QUALITES.map(
                  ([qualite, nom, aide]): Option<Qualite> => [
                    qualite,
                    nom,
                    `${aide} ${poidsParMinute(values.format, qualite)}`
                  ]
                )}
                onChange={(qualite) => updateField('qualite', qualite)}
              />
            )
          }
        ]
      : [];
    if (travail !== 'vitesse') return [format, ...qualite];
    const vitesse = {
      title: 'Vitesse',
      component: (
        <Pastilles
          nom="Vitesse"
          valeur={values.vitesse}
          options={VITESSES}
          onChange={(vitesse) => updateField('vitesse', vitesse)}
        />
      )
    };
    return [vitesse, format, ...qualite];
  };

  return (
    <ToolContent
      title={title}
      input={source}
      setInput={setSource}
      inputComponent={
        <>
          {travail === 'extraire' ? (
            <ToolVideoInput
              value={source}
              onChange={setSource}
              title={textes.depart}
            />
          ) : (
            <ToolAudioInput
              value={source}
              onChange={setSource}
              accept={ACCEPTE}
              title={textes.depart}
            />
          )}
          {source && (
            <Typography variant="body2" color="text.secondary" mt={1}>
              {source.name}, {taille(source.size)}
            </Typography>
          )}
        </>
      }
      resultComponent={
        <>
          <ToolFileResult
            title={textes.resultat}
            value={resultat}
            loading={enCours}
          />
          {resultat && resultat === source ? (
            <Typography role="status" mt={1}>
              Déjà au bon format et assez léger : fichier inchangé.
            </Typography>
          ) : (
            <Poids avant={source} apres={resultat} />
          )}
        </>
      }
      initialValues={
        {
          format: 'mp3',
          qualite: travail === 'convertir' ? 'voix' : 'musique',
          vitesse: travail === 'vitesse' ? 2 : 1
        } as Valeurs
      }
      getGroups={getGroups}
      compute={calculer}
      toolInfo={{
        title:
          travail === 'convertir'
            ? t('audioConverter.title')
            : 'À quoi sert cet outil ?',
        description: textes.aide
      }}
    />
  );
}
