import type { PDFViewerConfig } from '@embedpdf/react-pdf-viewer';
import wasmUrl from '@embedpdf/snippet/dist/pdfium.wasm?url';
import traductions from './textes/editeur-image.json';

/** Éditeur PDF : en français, sans jsDelivr ni Google Fonts */
export const editeurPdf: Partial<PDFViewerConfig> = {
  wasmUrl: new URL(wasmUrl, window.location.href).href,
  fontFallback: null,
  fonts: { ui: null, signature: null },
  stamp: { manifests: [] },
  i18n: { defaultLocale: 'fr' }
};

/** Éditeur d'images : en français, sans service de traduction en ligne */
export const editeurImage = {
  language: 'fr' as const,
  translations: traductions,
  useBackendTranslations: false
};
