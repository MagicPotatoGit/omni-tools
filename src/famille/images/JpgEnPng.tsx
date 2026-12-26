import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ColorSelector from '@components/options/ColorSelector';
import type { ToolComponentProps } from '@tools/defineTool';
import { parseColorToRgb } from 'utils/color';
import Reglage from '../Reglage';
import { effacerCouleur } from './calculs';
import PageImages from './PageImages';
import { dessinerFichier, TROP_GRANDE } from './toile';

type Valeurs = { transparence: boolean; couleur: string; tolerance: number };

const TOLERANCES = Array.from({ length: 51 }, (_, i) => i);
/** Lignes traitées d'un coup : toute la photo doublerait la mémoire */
const BANDE = 256;

/** Page « JPG en PNG », avec une couleur à rendre transparente si on le veut */
export default function JpgEnPng({ title }: ToolComponentProps) {
  return (
    <PageImages<Valeurs>
      title={title}
      accept={['image/jpeg']}
      titres={['Images JPG', 'Images PNG']}
      archive="images-png.zip"
      valeurs={{ transparence: false, couleur: '#ffffff', tolerance: 10 }}
      traiter={async (fichier, v, photo) => {
        const { image, largeur, hauteur } = await photo();
        return dessinerFichier(
          fichier,
          [largeur, hauteur],
          (ctx) => {
            ctx.drawImage(image, 0, 0, largeur, hauteur);
            if (!v.transparence) return;
            const { r, g, b } = parseColorToRgb(v.couleur);
            for (let y = 0; y < hauteur; y += BANDE) {
              const lignes = Math.min(BANDE, hauteur - y);
              const bande = ctx.getImageData(0, y, largeur, lignes);
              effacerCouleur(bande.data, [r, g, b], v.tolerance);
              ctx.putImageData(bande, 0, y);
            }
          },
          { type: 'image/png', trop: TROP_GRANDE }
        );
      }}
      reglages={() =>
        ({ values, updateField }) => [
          {
            title: 'Transparence',
            component: (
              <>
                <CheckboxWithDesc
                  title="Rendre une couleur transparente"
                  description="Par exemple le fond blanc d'un logo."
                  checked={values.transparence}
                  onChange={(t) => updateField('transparence', t)}
                />
                {values.transparence && (
                  <ColorSelector
                    value={values.couleur}
                    onColorChange={(c) => updateField('couleur', c)}
                    description="Couleur à rendre transparente"
                  />
                )}
              </>
            )
          },
          ...(values.transparence
            ? [
                {
                  title: 'Tolérance',
                  component: (
                    <Reglage
                      nom="Tolérance"
                      unite="%"
                      crans={TOLERANCES}
                      maxi={100}
                      valeur={values.tolerance}
                      aide="Blanc à 10 % prend aussi les gris très clairs."
                      onChange={(t) => updateField('tolerance', t)}
                    />
                  )
                }
              ]
            : [])
        ]}
    />
  );
}
