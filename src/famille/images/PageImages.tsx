import { useContext, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import type { FormikValues } from 'formik';
import ToolContent from '@components/ToolContent';
import ToolMultipleImageInput, {
  type MultiImageInput
} from '@components/input/ToolMultipleImageInput';
import type { GetGroupsType } from '@components/options/ToolOptions';
import ToolFileResult from '@components/result/ToolFileResult';
import ToolMultiFileResult from '@components/result/ToolMultiFileResult';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { mesurer, type Dimensions } from '../compresser-image/service';
import { libererAdresse, poidsDepart, taille, zipper } from '../fichiers';
import { ouvrir, Refus, type Photo } from './toile';

export type Mesure = { fichier: File; dimensions: Dimensions };
type Fait = {
  source: File;
  fichier: File;
  avant: Dimensions | null;
  apres: Dimensions | null;
};

export const ecrireDimensions = ([l, h]: Dimensions) => `${l} × ${h}`;
/** Le navigateur ne lit pas tout : une photo HEIC, par exemple */
const lire = (fichier: File) => {
  let mesure = connues.get(fichier);
  if (!mesure)
    connues.set(fichier, (mesure = mesurer(fichier).catch(() => null)));
  return mesure;
};
const connues = new WeakMap<File, Promise<Dimensions | null>>();

const decrire = (poids: number, d?: Dimensions | null) =>
  `${d ? `${ecrireDimensions(d)} pixels, ` : ''}${taille(poids)}`;

function Bilan({ faits }: { faits: Fait[] }) {
  const avant = faits.reduce((n, f) => n + poidsDepart(f.source), 0);
  const apres = faits.reduce((n, f) => n + f.fichier.size, 0);
  const moins = Math.round((1 - apres / avant) * 100);
  return (
    <Box role="status" mt={1}>
      <Typography>
        {taille(avant)} au départ, <b>{taille(apres)}</b> maintenant
        {moins > 0 && `, soit ${moins} % de moins`}.
      </Typography>
      {faits.map(({ source, fichier, avant, apres }, i) => {
        const change = avant && apres && String(avant) !== String(apres);
        return (
          <Typography key={i} variant="body2" sx={{ overflowWrap: 'anywhere' }}>
            {faits.length > 1 && `${source.name} : `}
            {change && `${ecrireDimensions(avant)} → `}
            {faits.length > 1
              ? decrire(fichier.size, apres)
              : apres && `${ecrireDimensions(apres)} pixels`}
          </Typography>
        );
      })}
    </Box>
  );
}

/** Une ou plusieurs images, avec leurs dimensions et leur poids avant et après */
export default function PageImages<V extends FormikValues>({
  title,
  accept,
  titres: [depart, final],
  archive,
  valeurs,
  reglages,
  traiter,
  aide
}: {
  title: string;
  accept: string[];
  titres: [depart: string, final: string];
  /** Nom du zip, s'il y a plusieurs images */
  archive: string;
  valeurs: V;
  /** Reçoit les dimensions de départ, vides tant qu'elles sont inconnues */
  reglages: (images: Mesure[]) => GetGroupsType<V>;
  /** `photo` ouvre l'image ; elle se referme toute seule */
  traiter: (
    fichier: File,
    valeurs: V,
    photo: () => Promise<Photo>
  ) => Promise<File | null | undefined>;
  aide?: string;
}) {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [images, setImages] = useState<MultiImageInput[]>([]);
  const [mesures, setMesures] = useState<Map<File, Dimensions | null>>(
    new Map()
  );
  const [faits, setFaits] = useState<Fait[]>([]);
  const [zip, setZip] = useState<File | null>(null);
  const [enCours, setEnCours] = useState(false);
  /** Seul le dernier réglage choisi compte */
  const essai = useRef(0);
  /** Calcul en route : deux à la fois doubleraient la mémoire */
  const travail = useRef<Promise<unknown>>();

  useEffect(() => {
    let parti = false;
    (async () => {
      const lues = new Map<File, Dimensions | null>();
      for (const { file } of images) lues.set(file, await lire(file));
      if (!parti) setMesures(lues);
    })();
    return () => {
      parti = true;
    };
  }, [images]);

  /** Seule image de la page, gardée ouverte d'un réglage à l'autre */
  const gardee = useRef<{ file: File; photo: Promise<Photo> }>();
  const refermer = () => {
    gardee.current?.photo.then(
      (p) => p.fermer(),
      () => {}
    );
    gardee.current = undefined;
  };
  useEffect(() => refermer, [images]);
  useEffect(
    () => () => faits.forEach((f) => libererAdresse(f.fichier)),
    [faits]
  );

  const calculer = async (v: V, liste: MultiImageInput[]) => {
    const numero = ++essai.current;
    const perime = () => numero !== essai.current;
    setEnCours(liste.length > 0);
    if (!liste.length) {
      setFaits([]);
      setZip(null);
      return;
    }
    // Laisse finir d'écrire dans une case
    await new Promise((suite) => setTimeout(suite, 250));
    const nouveaux: Fait[] = [];
    // Une par une : un téléphone manquerait vite de mémoire
    for (const { file } of liste) {
      if (perime()) return;
      let refus = '';
      const ouverture = () => {
        if (gardee.current?.file !== file) {
          refermer();
          gardee.current = { file, photo: ouvrir(file) };
        }
        return gardee.current.photo;
      };
      await travail.current;
      if (perime()) return;
      const calcul = traiter(file, v, ouverture).catch((erreur) => {
        console.warn('Image impossible', erreur);
        if (erreur instanceof Refus) refus = erreur.message;
        return null;
      });
      travail.current = calcul;
      const fichier = await calcul;
      if (perime()) return;
      // Plusieurs photos ouvertes à la fois rempliraient la mémoire
      if (liste.length > 1) refermer();
      if (fichier?.size)
        nouveaux.push({
          source: file,
          fichier,
          avant: await lire(file),
          apres: await lire(fichier)
        });
      else
        showSnackBar(
          refus
            ? `${file.name} : ${refus}`
            : `${file.name} n'a pas pu être traitée.`,
          'error'
        );
    }
    const reuni =
      nouveaux.length > 1
        ? await zipper(
            nouveaux.map((f) => f.fichier),
            archive
          )
        : null;
    if (perime()) return;
    setFaits(nouveaux);
    setZip(reuni);
    setEnCours(false);
  };

  return (
    <ToolContent
      title={title}
      input={images}
      setInput={setImages}
      inputComponent={
        <>
          <ToolMultipleImageInput
            value={images}
            type="image"
            onChange={setImages}
            accept={accept}
            title={depart}
          />
          {images.map(({ file }, i) => (
            <Typography
              key={i}
              variant="body2"
              color="text.secondary"
              mt={i ? 0 : 1}
              sx={{ overflowWrap: 'anywhere' }}
            >
              {images.length > 1 && `${file.name} : `}
              {decrire(poidsDepart(file), mesures.get(file))}
            </Typography>
          ))}
        </>
      }
      resultComponent={
        <>
          {zip ? (
            <ToolMultiFileResult
              title={final}
              value={faits.map((f) => f.fichier)}
              zipFile={zip}
              loading={enCours}
            />
          ) : (
            <ToolFileResult
              title={final}
              value={faits[0]?.fichier ?? null}
              loading={enCours}
            />
          )}
          {faits.length > 0 && !enCours && <Bilan faits={faits} />}
        </>
      }
      initialValues={valeurs}
      getGroups={reglages(
        images.flatMap(({ file }) => {
          const d = mesures.get(file);
          return d ? [{ fichier: file, dimensions: d }] : [];
        })
      )}
      compute={calculer}
      toolInfo={
        aide
          ? { title: 'À quoi sert cet outil ?', description: aide }
          : undefined
      }
    />
  );
}
