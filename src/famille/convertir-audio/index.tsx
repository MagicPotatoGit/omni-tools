import { useContext, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import ToolContent from '@components/ToolContent';
import ToolAudioInput from '@components/input/ToolAudioInput';
import SelectWithDesc from '@components/options/SelectWithDesc';
import type { GetGroupsType } from '@components/options/ToolOptions';
import ToolFileResult from '@components/result/ToolFileResult';
import type { ToolComponentProps } from '@tools/defineTool';
import type { AudioFormat } from 'pages/tools/converters/audio-converter/types';
import { useTranslation } from 'react-i18next';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import Choix from '../Choix';
import { taille } from '../fichiers';
import {
  convertirAudio,
  poidsParMinute,
  reglable,
  type Qualite
} from './service';

type Valeurs = { format: AudioFormat; qualite: Qualite };

const FORMATS: { value: AudioFormat; label: string }[] = [
  { value: 'mp3', label: 'MP3 (conseillé, lu partout)' },
  { value: 'aac', label: 'AAC' },
  { value: 'ogg', label: 'OGG' },
  { value: 'wav', label: 'WAV (très lourd)' },
  { value: 'flac', label: 'FLAC (lourd)' }
];
const QUALITES: [Qualite, string, string][] = [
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
const ACCEPTE = 'audio/* .mp3 .m4a .aac .ogg .wav .flac .caf .amr'.split(' ');

export default function ConvertirAudio({ title }: ToolComponentProps) {
  const { t } = useTranslation('converters');
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [resultat, setResultat] = useState<File | null>(null);
  const [enCours, setEnCours] = useState(false);
  /** Seul le dernier réglage choisi compte */
  const essai = useRef(0);

  const calculer = async (
    { format, qualite }: Valeurs,
    fichier: File | null
  ) => {
    const numero = ++essai.current;
    setResultat(null);
    setEnCours(!!fichier);
    if (!fichier) return;
    try {
      const converti = await convertirAudio(fichier, format, qualite);
      if (numero === essai.current) setResultat(converti);
    } catch (erreur) {
      if (numero !== essai.current) return;
      console.warn('Conversion impossible', erreur);
      showSnackBar("Ce fichier audio n'a pas pu être converti.", 'error');
    } finally {
      if (numero === essai.current) setEnCours(false);
    }
  };

  const getGroups: GetGroupsType<Valeurs> = ({ values, updateField }) => [
    {
      title: t('audioConverter.outputFormat'),
      component: (
        <SelectWithDesc
          selected={values.format}
          onChange={(format) => updateField('format', format)}
          options={FORMATS}
          description={
            reglable(values.format)
              ? ''
              : `Ce format garde tout le son : la qualité ne se règle pas. ${poidsParMinute(
                  values.format,
                  values.qualite
                )}`
          }
        />
      )
    },
    ...(reglable(values.format)
      ? [
          {
            title: 'Qualité',
            component: (
              <Box role="radiogroup" aria-label="Qualité">
                {QUALITES.map(([qualite, texte, aide]) => (
                  <Choix
                    key={qualite}
                    title={texte}
                    description={`${aide} ${poidsParMinute(
                      values.format,
                      qualite
                    )}`}
                    checked={values.qualite === qualite}
                    onClick={() => updateField('qualite', qualite)}
                  />
                ))}
              </Box>
            )
          }
        ]
      : [])
  ];

  return (
    <ToolContent
      title={title}
      input={source}
      setInput={setSource}
      inputComponent={
        <>
          <ToolAudioInput
            value={source}
            onChange={setSource}
            accept={ACCEPTE}
            title={t('audioConverter.inputTitle')}
          />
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
            title={t('audioConverter.outputTitle')}
            value={resultat}
            loading={enCours}
          />
          {source && resultat && (
            <Typography role="status" mt={1}>
              {resultat === source ? (
                'Déjà au bon format et assez léger : fichier inchangé.'
              ) : (
                <>
                  {taille(source.size)} au départ,{' '}
                  <b>{taille(resultat.size)}</b> maintenant.
                </>
              )}
            </Typography>
          )}
        </>
      }
      initialValues={{ format: 'mp3', qualite: 'voix' } as Valeurs}
      getGroups={getGroups}
      compute={calculer}
      toolInfo={{
        title: t('audioConverter.title'),
        description: t('audioConverter.longDescription')
      }}
    />
  );
}
