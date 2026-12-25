import type { ToolComponentProps } from '@tools/defineTool';
import ConvertirAudio from './index';

/** Page « Extraire l'audio d'une vidéo » */
export default function Extraire(props: ToolComponentProps) {
  return <ConvertirAudio {...props} travail="extraire" />;
}
