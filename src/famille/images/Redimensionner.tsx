import { useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import type { ToolComponentProps } from '@tools/defineTool';
import { resizeImages } from 'pages/tools/image/generic/resize/service';
import type { InitialValuesType } from 'pages/tools/image/generic/resize/types';
import CasePixels from '../CasePixels';
import Pastilles from '../Pastilles';
import Reglage from '../Reglage';
import type { Dimensions } from '../compresser-image/service';
import { prevoir } from './dimensions';
import {
  limiteAppareil,
  pixelsMaxi,
  pourcentageMaxi,
  type Limite
} from './limite';
import PageImages, { ecrireDimensions } from './PageImages';
import { dessinerFichier, ouvrir, Refus } from './toile';

const VALEURS: InitialValuesType = {
  resizeMethod: 'percentage',
  dimensionType: 'width',
  width: '800',
  height: '600',
  percentage: '50',
  maintainAspectRatio: true
};
const POURCENTAGES = Array.from({ length: 40 }, (_, i) => (i + 1) * 5);
const METHODES: ['percentage' | 'pixels', string][] = [
  ['percentage', 'Pourcentage'],
  ['pixels', 'Pixels']
];

/** L'auteur les redimensionne sans toile : la limite ne les concerne pas */
const sansToile = (f: File) =>
  f.type === 'image/svg+xml' || f.type === 'image/gif';

const TROP =
  'trop grande pour cet appareil à cette taille. Baissez le pourcentage ou les pixels, ou faites-le sur un ordinateur.';

async function redimensionner(
  fichier: File,
  v: InitialValuesType
): Promise<File | null | undefined> {
  if (
    v.resizeMethod === 'pixels' &&
    !(Number(v.width) >= 1 && Number(v.height) >= 1)
  )
    throw new Refus('indiquez une largeur et une hauteur en pixels.');
  if (sansToile(fichier)) return (await resizeImages([fichier], v))?.results[0];
  const photo = await ouvrir(fichier);
  try {
    const [l, h] = prevoir([photo.largeur, photo.hauteur], v);
    return await dessinerFichier(
      fichier,
      [Math.max(1, l), Math.max(1, h)],
      (ctx) =>
        ctx.drawImage(photo.image, 0, 0, ctx.canvas.width, ctx.canvas.height),
      { trop: TROP }
    );
  } finally {
    photo.fermer();
  }
}

/** Ramène au maximum un réglage devenu trop grand, avec une autre photo */
function Borner({ quand, faire }: { quand: boolean; faire: () => void }) {
  useEffect(() => {
    if (quand) faire();
  });
  return null;
}

/** « 4000 × 3000 → 2000 × 1500 pixels », avant même le calcul */
function Prevision({
  images,
  valeurs
}: {
  images: Dimensions[];
  valeurs: InitialValuesType;
}) {
  const lignes = images.map((d) => [d, prevoir(d, valeurs)]);
  if (!lignes.every(([, [l, h]]) => l >= 1 && h >= 1)) return null;
  return (
    <>
      {lignes.map(([avant, apres], i) => (
        <Typography key={i} component="span" display="block" fontSize={15}>
          {ecrireDimensions(avant)} → <b>{ecrireDimensions(apres)} pixels</b>
        </Typography>
      ))}
    </>
  );
}

/** Page « Redimensionner une image » : les dimensions, avant et après */
export default function Redimensionner({ title }: ToolComponentProps) {
  return (
    <PageImages<InitialValuesType>
      title={title}
      accept={[
        'image/jpeg',
        'image/png',
        'image/svg+xml',
        'image/gif',
        'image/webp'
      ]}
      titres={['Images de départ', 'Images redimensionnées']}
      archive="images-redimensionnées.zip"
      valeurs={VALEURS}
      aide="Cet outil change la taille d'une image JPG, PNG, WebP, SVG ou GIF, en pourcentage ou en pixels, en gardant si vous le souhaitez les proportions d'origine."
      traiter={redimensionner}
      reglages={(mesures) =>
        ({ values, updateField }) => {
          const images = mesures.map((m) => m.dimensions);
          const limitees = mesures
            .filter((m) => !sansToile(m.fichier))
            .map((m) => m.dimensions);
          const limite: Limite = limitees.length
            ? limiteAppareil()
            : { surface: Infinity, cote: 16383 };
          const maxi = pourcentageMaxi(limitees, limite);
          const [largeurMaxi, hauteurMaxi] = pixelsMaxi(
            limitees,
            limite,
            [Number(values.width), Number(values.height)],
            values.maintainAspectRatio
          );
          const cible = mesures.length > 1 ? 'ces images' : 'cette photo';
          const premiere = images[0];
          const prevue = premiere && prevoir(premiere, values);
          const garder = values.maintainAspectRatio;
          const cote = (
            nom: string,
            champ: 'width' | 'height',
            rang: 0 | 1
          ) => {
            // L'autre côté se calcule tout seul
            const suivi = garder && values.dimensionType !== champ;
            const calcule =
              images.length === 1 && prevue?.[rang] ? prevue[rang] : '';
            return (
              <CasePixels
                nom={nom}
                valeur={suivi ? calcule : values[champ]}
                placeholder={suivi ? 'auto' : undefined}
                onChange={(v) => {
                  updateField('dimensionType', champ);
                  updateField(champ, v);
                }}
              />
            );
          };
          return [
            {
              title: 'Méthode',
              component: (
                <Pastilles
                  nom="Méthode"
                  valeur={values.resizeMethod}
                  options={METHODES}
                  onChange={(m) => {
                    // Partir de la taille affichée, pas d'une taille au hasard
                    if (m === 'pixels' && prevue) {
                      updateField('width', String(prevue[0]));
                      updateField('height', String(prevue[1]));
                    }
                    updateField('resizeMethod', m);
                  }}
                />
              )
            },
            values.resizeMethod === 'percentage'
              ? {
                  title: 'Pourcentage',
                  component: (
                    <>
                      <Borner
                        quand={Number(values.percentage) > maxi}
                        faire={() => updateField('percentage', String(maxi))}
                      />
                      <Reglage
                        nom="Pourcentage"
                        unite="%"
                        crans={POURCENTAGES.filter((p) => p < maxi).concat(
                          maxi <= 200 ? maxi : []
                        )}
                        mini={1}
                        maxi={maxi}
                        valeur={Number(values.percentage)}
                        aide={(p) =>
                          images.length ? (
                            <>
                              <Prevision
                                images={images}
                                valeurs={{ ...values, percentage: String(p) }}
                              />
                              {limitees.length > 0 &&
                                maxi < 1000 &&
                                `Maximum pour ${cible} : ${maxi} %. Au-delà, l'image serait trop grande pour cet appareil.`}
                            </>
                          ) : (
                            '50 % : deux fois plus petite. 200 % : deux fois plus grande, mais pas plus nette.'
                          )
                        }
                        onChange={(p) =>
                          updateField('percentage', String(Math.round(p)))
                        }
                      />
                    </>
                  )
                }
              : {
                  title: 'Taille en pixels',
                  component: (
                    <Box>
                      <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
                        {cote('Largeur', 'width', 0)}
                        {cote('Hauteur', 'height', 1)}
                      </Box>
                      <Prevision images={images} valeurs={values} />
                      <Borner
                        quand={
                          values.dimensionType === 'width' &&
                          Number(values.width) > largeurMaxi
                        }
                        faire={() => updateField('width', String(largeurMaxi))}
                      />
                      <Borner
                        quand={
                          values.dimensionType === 'height' &&
                          Number(values.height) > hauteurMaxi
                        }
                        faire={() => updateField('height', String(hauteurMaxi))}
                      />
                      {limitees.length > 0 && garder && (
                        <Typography fontSize={13.5} color="text.secondary">
                          Maximum pour {cible} :{' '}
                          {ecrireDimensions([largeurMaxi, hauteurMaxi])} pixels.
                        </Typography>
                      )}
                      <CheckboxWithDesc
                        title="Conserver les proportions"
                        description="Changez un côté, l'autre suit. Sans cela, l'image peut être déformée."
                        checked={garder}
                        onChange={(v) => {
                          if (!v && prevue) {
                            updateField('width', String(prevue[0]));
                            updateField('height', String(prevue[1]));
                          }
                          updateField('maintainAspectRatio', v);
                        }}
                      />
                    </Box>
                  )
                }
          ];
        }}
    />
  );
}
