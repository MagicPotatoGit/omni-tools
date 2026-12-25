import { useContext, useRef, useState } from 'react';
import {
  Box,
  InputAdornment,
  Slider,
  TextField,
  Typography
} from '@mui/material';
import JSZip from 'jszip';
import { useTranslation } from 'react-i18next';
import ToolContent from '@components/ToolContent';
import ToolMultipleImageInput, {
  type MultiImageInput
} from '@components/input/ToolMultipleImageInput';
import type { GetGroupsType } from '@components/options/ToolOptions';
import ToolFileResult from '@components/result/ToolFileResult';
import ToolMultiFileResult from '@components/result/ToolMultiFileResult';
import type { ToolComponentProps } from '@tools/defineTool';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import Choix from '../Choix';
import { taille } from '../fichiers';
import {
  compresser,
  type Compression,
  type Dimensions,
  type Reglages
} from './service';

const COTES: [number, string, string][] = [
  [0, "D'origine", "L'image garde tous ses pixels. À choisir pour imprimer."],
  [2560, 'Grande', 'Le plus grand côté fera 2560 pixels au maximum.'],
  [
    1920,
    'Moyenne',
    'Le plus grand côté fera 1920 pixels au maximum : très bien pour un écran ou un envoi.'
  ],
  [
    1280,
    'Petite',
    'Le plus grand côté fera 1280 pixels au maximum : pour un message ou un document.'
  ]
];
const QUALITES = Array.from({ length: 19 }, (_, i) => 10 + i * 5);
/** Les petits poids, les plus utiles, prennent plus de place sur le curseur */
const POIDS = [0.1, 0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3, 4, 5, 7, 10];

const ecrire = (n: number) => String(n).replace('.', ',');

/** Curseur pour le doigt, et case pour une valeur précise */
function Reglage({
  nom,
  unite,
  crans,
  valeur,
  aide,
  onChange
}: {
  nom: string;
  unite: string;
  crans: number[];
  valeur: number;
  aide: string;
  onChange: (valeur: number) => void;
}) {
  const [saisie, setSaisie] = useState<string | null>(null);
  /** Pendant le glissement, l'image n'est pas encore recalculée */
  const [cran, setCran] = useState<number | null>(null);
  const [mini, maxi] = [crans[0], crans[crans.length - 1]];
  const proche = crans.reduce(
    (a, c, i) => (Math.abs(c - valeur) < Math.abs(crans[a] - valeur) ? i : a),
    0
  );
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        <Slider
          aria-label={nom}
          min={0}
          max={crans.length - 1}
          step={1}
          value={cran ?? proche}
          getAriaValueText={(i) => `${ecrire(crans[i])} ${unite}`}
          onChange={(_, i) => setCran(i as number)}
          onChangeCommitted={(_, i) => {
            setCran(null);
            onChange(crans[i as number]);
          }}
          sx={{ ml: 1.25 }}
        />
        {/* Largeur fixée ici : sur téléphone, une case prend toute la place */}
        <Box sx={{ width: 112, flexShrink: 0 }}>
          <TextField
            size="small"
            value={saisie ?? ecrire(cran === null ? valeur : crans[cran])}
            onChange={(e) => {
              setSaisie(e.target.value);
              const n = Number(e.target.value.replace(',', '.'));
              if (n >= mini && n <= maxi) onChange(n);
            }}
            onBlur={() => setSaisie(null)}
            inputProps={{
              inputMode: 'decimal',
              'aria-label': `${nom}, ${unite}`
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">{unite}</InputAdornment>
              )
            }}
          />
        </Box>
      </Box>
      <Typography fontSize={13.5} color="text.secondary" mt={0.5}>
        {aide}
      </Typography>
    </Box>
  );
}

const dimensions = ([l, h]: Dimensions) => `${l} × ${h}`;

function Bilan({ faits, maxi }: { faits: Compression[]; maxi: number }) {
  const avant = faits.reduce((n, f) => n + f.poidsAvant, 0);
  const apres = faits.reduce((n, f) => n + f.fichier.size, 0);
  const seul = faits.length === 1 ? faits[0] : null;
  const moins = Math.round((1 - apres / avant) * 100);
  return (
    <Box role="status" mt={1}>
      <Typography>
        {taille(avant)} au départ, <b>{taille(apres)}</b> maintenant
        {moins > 0 && `, soit ${moins} % de moins`}.
      </Typography>
      {seul && (
        <Typography variant="body2">
          {String(seul.avant) === String(seul.apres)
            ? `Dimensions inchangées : ${dimensions(seul.apres)} pixels.`
            : `Dimensions : ${dimensions(seul.avant)} → ${dimensions(
                seul.apres
              )} pixels.`}
        </Typography>
      )}
      {apres === avant && (
        <Typography variant="body2">
          Rien à gagner avec ces réglages : fichier inchangé.
        </Typography>
      )}
      {faits.some((f) => f.force) && (
        <Typography variant="body2">
          Qualité ou dimensions réduites pour tenir sous {ecrire(maxi)} Mo.
        </Typography>
      )}
    </Box>
  );
}

/**
 * Page « Compresser une image ». Chez l'auteur, l'image est toujours réduite à
 * 1920 pixels sans le dire ; ici, chaque réduction se choisit ou s'affiche.
 */
export default function CompresserImage({ title }: ToolComponentProps) {
  const { t } = useTranslation('image');
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [images, setImages] = useState<MultiImageInput[]>([]);
  const [faits, setFaits] = useState<Compression[]>([]);
  const [zip, setZip] = useState<File | null>(null);
  const [maxi, setMaxi] = useState(1);
  const [enCours, setEnCours] = useState(false);
  const arret = useRef<AbortController>();

  const calculer = async (reglages: Reglages, liste: MultiImageInput[]) => {
    arret.current?.abort();
    const { signal } = (arret.current = new AbortController());
    setEnCours(liste.length > 0);
    if (!liste.length) {
      setFaits([]);
      setZip(null);
      return;
    }
    // Laisse finir d'écrire dans une case
    await new Promise((suite) => setTimeout(suite, 250));
    const nouveaux: Compression[] = [];
    // Une par une : un téléphone manquerait vite de mémoire
    for (const { file } of liste) {
      if (signal.aborted) return;
      try {
        nouveaux.push(await compresser(file, reglages, signal));
      } catch (erreur) {
        if (signal.aborted) return;
        console.warn('Compression impossible', file.name, erreur);
        showSnackBar(`${file.name} n'a pas pu être compressée.`, 'error');
      }
    }
    let archive: File | null = null;
    if (nouveaux.length > 1) {
      const contenu = new JSZip();
      nouveaux.forEach(({ fichier }, i) => {
        // Deux photos du même nom ne doivent pas s'écraser
        const nom = contenu.file(fichier.name)
          ? `${i + 1}-${fichier.name}`
          : fichier.name;
        contenu.file(nom, fichier);
      });
      archive = new File(
        [await contenu.generateAsync({ type: 'blob' })],
        'images-compressées.zip',
        { type: 'application/zip' }
      );
    }
    if (signal.aborted) return;
    setFaits(nouveaux);
    setZip(archive);
    setMaxi(reglages.maxi);
    setEnCours(false);
  };

  const getGroups: GetGroupsType<Reglages> = ({ values, updateField }) => [
    {
      title: "Dimensions de l'image",
      component: (
        <Box role="radiogroup" aria-label="Dimensions de l'image">
          {COTES.map(([cote, nom, aide]) => (
            <Choix
              key={cote}
              title={nom}
              description={aide}
              checked={values.cote === cote}
              onClick={() => updateField('cote', cote)}
            />
          ))}
        </Box>
      )
    },
    {
      title: 'Qualité',
      component: (
        <Reglage
          nom="Qualité"
          unite="%"
          crans={QUALITES}
          valeur={values.qualite}
          aide="80 % : la différence ne se voit presque pas. Peu d'effet sur un PNG : une photo sera bien plus légère convertie en JPG."
          onChange={(v) => updateField('qualite', v)}
        />
      )
    },
    {
      title: 'Poids maximal par image',
      component: (
        <Reglage
          nom="Poids maximal"
          unite="Mo"
          crans={POIDS}
          valeur={values.maxi}
          aide="Si l'image dépasse, sa qualité puis ses dimensions baissent jusqu'à ce poids."
          onChange={(v) => updateField('maxi', v)}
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
          type="image"
          onChange={setImages}
          accept={['image/*']}
          title={t('compress.inputTitle')}
        />
      }
      resultComponent={
        <>
          {zip ? (
            <ToolMultiFileResult
              title={t('compress.resultTitle')}
              value={faits.map((f) => f.fichier)}
              zipFile={zip}
              loading={enCours}
            />
          ) : (
            <ToolFileResult
              title={t('compress.resultTitle')}
              value={faits[0]?.fichier ?? null}
              loading={enCours}
            />
          )}
          {faits.length > 0 && !enCours && <Bilan faits={faits} maxi={maxi} />}
        </>
      }
      initialValues={{ cote: 1920, qualite: 80, maxi: 1 } as Reglages}
      getGroups={getGroups}
      compute={calculer}
    />
  );
}
