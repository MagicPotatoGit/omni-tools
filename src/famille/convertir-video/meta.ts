import { defineTool } from '@tools/defineTool';
import type { FullI18nKey } from '../../i18n';
import { lazy } from 'react';

// Outil à nous : ses textes sont dans textes/manquants.json
const cle = (nom: string) => `video:convertir.${nom}` as FullI18nKey;

export const convertirVideo = defineTool('video', {
  path: 'convertir',
  icon: 'mdi:file-video-outline',
  keywords: ['mp4', 'mov', 'mkv', 'avi', 'webm'],
  component: lazy(() => import('./index')),
  i18n: {
    name: cle('title'),
    description: cle('description'),
    shortDescription: cle('shortDescription')
  }
});
