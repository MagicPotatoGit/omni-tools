import ColorSelector from '@components/options/ColorSelector';
import type { ToolComponentProps } from '@tools/defineTool';
import { convertToJPG } from 'pages/tools/converters/convert-to-jpg/service';
import type InitialValuesType from 'pages/tools/converters/convert-to-jpg/types';
import Reglage from '../Reglage';
import PageImages from './PageImages';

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
      traiter={async (fichier, v) =>
        (await convertToJPG([fichier], v))?.results[0]
      }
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
