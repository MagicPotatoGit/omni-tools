import { Box, TextField, Typography } from '@mui/material';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import type { ToolComponentProps } from '@tools/defineTool';
import { resizeImages } from 'pages/tools/image/generic/resize/service';
import type { InitialValuesType } from 'pages/tools/image/generic/resize/types';
import Pastilles from '../Pastilles';
import Reglage from '../Reglage';
import type { Dimensions } from '../compresser-image/service';
import { prevoir } from './dimensions';
import PageImages, { ecrireDimensions } from './PageImages';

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
      traiter={async (fichier, v) => {
        const [l, h] = [Number(v.width), Number(v.height)];
        // Case vidée ou nulle : la dernière taille n'aurait pas de sens
        if (v.resizeMethod === 'pixels' && !(l >= 1 && h >= 1)) return null;
        return (await resizeImages([fichier], v))?.results[0];
      }}
      reglages={(images) =>
        ({ values, updateField }) => {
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
            return (
              <Box sx={{ width: 140 }}>
                <Typography fontWeight={700} fontSize={14} mb={0.5}>
                  {nom}
                </Typography>
                <TextField
                  size="small"
                  value={
                    suivi
                      ? images.length === 1 && prevue?.[rang]
                        ? prevue[rang]
                        : ''
                      : values[champ]
                  }
                  placeholder={suivi ? 'auto' : undefined}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 5);
                    updateField('dimensionType', champ);
                    updateField(champ, v);
                  }}
                  inputProps={{
                    inputMode: 'numeric',
                    'aria-label': `${nom}, en pixels`
                  }}
                  sx={{ '& input': { fontSize: 16 } }}
                />
              </Box>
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
                    <Reglage
                      nom="Pourcentage"
                      unite="%"
                      crans={POURCENTAGES}
                      mini={1}
                      maxi={1000}
                      valeur={Number(values.percentage)}
                      aide={(p) =>
                        images.length ? (
                          <Prevision
                            images={images}
                            valeurs={{ ...values, percentage: String(p) }}
                          />
                        ) : (
                          '50 % : deux fois plus petite. 200 % : deux fois plus grande, mais pas plus nette.'
                        )
                      }
                      onChange={(p) =>
                        updateField('percentage', String(Math.round(p)))
                      }
                    />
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
