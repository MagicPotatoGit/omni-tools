import type { ToolComponentProps } from '@tools/defineTool';
import ConvertirAudio from './index';

/** Page « Changer la vitesse d'un audio » */
export default function Vitesse(props: ToolComponentProps) {
  return <ConvertirAudio {...props} travail="vitesse" />;
}
