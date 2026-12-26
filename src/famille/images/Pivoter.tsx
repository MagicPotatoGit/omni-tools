import type { ToolComponentProps } from '@tools/defineTool';
import Pastilles from '../Pastilles';
import Reglage from '../Reglage';
import { pivoterSvg, sinCos, tournee } from './calculs';
import PageImages from './PageImages';
import { dessinerFichier, TROP_GRANDE } from './toile';

type Valeurs = { methode: 'quart' | 'libre'; angle: number };

const DEGRES = Array.from({ length: 361 }, (_, i) => i - 180);

/**
 * Page « Faire pivoter une image ». Chez l'auteur, ffmpeg s'en charge : lent, et
 * il se bloque sur une grande photo. Le navigateur sait le faire tout seul.
 */
export default function Pivoter({ title }: ToolComponentProps) {
  return (
    <PageImages<Valeurs>
      title={title}
      accept={['image/*']}
      titres={['Images de départ', 'Images pivotées']}
      archive="images-pivotées.zip"
      valeurs={{ methode: 'quart', angle: 90 }}
      traiter={async (fichier, { angle }, photo) => {
        const { image, largeur, hauteur } = await photo();
        // Un dessin SVG reste un dessin
        if (fichier.type === 'image/svg+xml')
          return new File(
            [pivoterSvg(await fichier.text(), [largeur, hauteur], angle)],
            fichier.name.replace(/(\.[^.]*)?$/, '-pivotée.svg'),
            { type: fichier.type }
          );
        const [l, h] = tournee([largeur, hauteur], angle);
        const [sin, cos] = sinCos(angle);
        return dessinerFichier(
          fichier,
          [l, h],
          (ctx) => {
            // Un JPG n'a pas de transparence : sans cela, ses coins sont noirs
            if (fichier.type === 'image/jpeg') {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, l, h);
            }
            ctx.setTransform(cos, sin, -sin, cos, l / 2, h / 2);
            ctx.drawImage(image, -largeur / 2, -hauteur / 2, largeur, hauteur);
          },
          { qualite: 0.95, suffixe: '-pivotée', trop: TROP_GRANDE }
        );
      }}
      reglages={() =>
        ({ values, updateField }) => [
          {
            title: 'Méthode de rotation',
            component: (
              <Pastilles
                nom="Méthode de rotation"
                valeur={values.methode}
                options={[
                  ['quart', 'Angle prédéfini'],
                  ['libre', 'Angle libre']
                ]}
                onChange={(m) => {
                  if (m === values.methode) return;
                  updateField('angle', m === 'quart' ? 90 : 0);
                  updateField('methode', m);
                }}
              />
            )
          },
          {
            title: 'Angle',
            component:
              values.methode === 'quart' ? (
                <Pastilles
                  nom="Angle"
                  valeur={String(values.angle)}
                  options={[
                    ['90', 'Quart de tour à droite'],
                    ['270', 'Quart de tour à gauche'],
                    ['180', 'Demi-tour']
                  ]}
                  onChange={(a) => updateField('angle', Number(a))}
                />
              ) : (
                <Reglage
                  nom="Angle"
                  unite="°"
                  crans={DEGRES}
                  mini={-360}
                  maxi={360}
                  pas={1}
                  valeur={values.angle}
                  aide="Vers la droite, ou vers la gauche avec un angle négatif. Pour redresser un horizon, quelques degrés suffisent. Les coins vides sont blancs sur un JPG, transparents sur un PNG."
                  onChange={(a) => updateField('angle', a)}
                />
              )
          }
        ]}
    />
  );
}
