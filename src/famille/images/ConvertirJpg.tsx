import ColorSelector from '@components/options/ColorSelector';
import type { ToolComponentProps } from '@tools/defineTool';
import type InitialValuesType from 'pages/tools/converters/convert-to-jpg/types';
import Reglage from '../Reglage';
import PageImages from './PageImages';
import { dessinerFichier, TROP_GRANDE } from './toile';

const QUALITES = Array.from({ length: 19 }, (_, i) => 10 + i * 5);

/** Page « Convertir des images en JPG » : le poids, avant et après */
export default function ConvertirJpg({ title }: ToolComponentProps) {
  return (
    <PageImages<InitialValuesType>
      title={title}
      accept={['image/*']}
      titres={['Images de départ', 'Images en JPG']}
      archive="images-jpg.zip"
      valeurs={{ quality: 85, backgroundColor: '#ffffff' }}
      traiter={async (fichier, v, photo) => {
        const { image, largeur, hauteur } = await photo();
        return dessinerFichier(
          fichier,
          [largeur, hauteur],
          (ctx) => {
            // Une couleur mal écrite est ignorée : le blanc reste
            ctx.fillStyle = '#ffffff';
            ctx.fillStyle = v.backgroundColor;
            ctx.fillRect(0, 0, largeur, hauteur);
            ctx.drawImage(image, 0, 0, largeur, hauteur);
          },
          { type: 'image/jpeg', qualite: v.quality / 100, trop: TROP_GRANDE }
        );
      }}
      reglages={() =>
        ({ values, updateField }) => [
          {
            title: 'Qualité',
            component: (
              <Reglage
                nom="Qualité"
                unite="%"
                crans={QUALITES}
                mini={1}
                valeur={values.quality}
                aide="85 % : la différence ne se voit presque pas. Plus bas, l'image est plus légère mais s'abîme ; le poids obtenu s'affiche sous le résultat."
                onChange={(v) => updateField('quality', v)}
              />
            )
          },
          {
            title: 'Couleur de fond',
            component: (
              <ColorSelector
                value={values.backgroundColor}
                onColorChange={(v) => updateField('backgroundColor', v)}
                description="Remplace les parties transparentes : un JPG ne peut pas en avoir."
              />
            )
          }
        ]}
    />
  );
}
