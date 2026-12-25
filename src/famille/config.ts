import type { ToolCategory } from '@tools/defineTool';

/**
 * Configuration de « Les Outils de la Famille ».
 *
 * Liste blanche : seuls les outils cités ici sont visibles. Un nouvel outil
 * ajouté par l'auteur d'OmniTools reste donc masqué tant qu'on ne l'ajoute pas.
 * Les adresses sont celles de l'auteur, y compris la faute « jgp ».
 */
export const NOM_SITE = 'Les Outils de la Famille';

export interface CategorieFamille {
  /** Catégorie de l'auteur réutilisée pour l'affichage et l'adresse */
  type: ToolCategory;
  titre: string;
  icone: string;
  /** Dégradé des tuiles, du clair au foncé */
  degrade: [string, string];
  /** Adresse de l'outil → mots français supplémentaires pour la recherche */
  outils: Record<string, string[]>;
}

export const CATEGORIES: CategorieFamille[] = [
  {
    type: 'image-generic',
    titre: 'Images',
    icone: 'mdi:image-multiple',
    degrade: ['#4CC2FF', '#0A84FF'],
    outils: {
      'image-generic/crop': ['recadrer', 'couper', 'photo'],
      'image-generic/resize': ['agrandir', 'réduire', 'taille', 'photo'],
      'image-generic/rotate': ['tourner', 'pivoter', 'photo'],
      'image-generic/compress': ['alléger', 'réduire', 'poids', 'photo'],
      'image-generic/editor': ['retoucher', 'dessiner', 'filtre', 'photo'],
      'image-generic/remove-background': ['détourer', 'fond', 'transparent'],
      'image-generic/image-to-text': ['lire', 'scanner', 'ocr', 'copier'],
      'image-generic/qr-code': ['qrcode', 'wifi', 'lien'],
      'converters/convert-to-jpg': ['heic', 'iphone', 'jpeg', 'photo'],
      'png/convert-jgp-to-png': ['jpeg', 'photo'],
      'gif/images-to-gif': ['animation', 'animé', 'photo']
    }
  },
  {
    type: 'video',
    titre: 'Vidéo',
    icone: 'mdi:video',
    degrade: ['#C77DFF', '#8944E8'],
    outils: {
      'video/convertir': ['format', 'iphone', 'alléger', 'réduire', 'film'],
      'video/trim': ['couper', 'raccourcir', 'film'],
      'video/crop-video': ['rogner', 'cadrer', 'film'],
      'video/rotate': ['tourner', 'orientation', 'film'],
      'video/compress': ['alléger', 'réduire', 'poids', 'film'],
      'video/merge-video': ['assembler', 'coller', 'film'],
      'video/change-speed': ['accélérer', 'ralentir', 'ralenti'],
      'video/add-audio': ['musique', 'son', 'bande son'],
      'video/resize': ['taille', 'résolution', 'film'],
      'converters/video-to-gif': ['animation', 'animé']
    }
  },
  {
    type: 'audio',
    titre: 'Audio',
    icone: 'mdi:music-note',
    degrade: ['#FFB547', '#FF7A00'],
    outils: {
      'audio/trim': ['couper', 'sonnerie', 'musique', 'son'],
      'audio/merge-audio': ['assembler', 'coller', 'musique', 'son'],
      'audio/extract-audio': ['musique', 'son', 'mp3'],
      'converters/audio-converter': ['mp3', 'wav', 'musique', 'son'],
      'audio/change-speed': ['accélérer', 'ralentir', 'musique', 'son']
    }
  },
  {
    type: 'pdf',
    titre: 'PDF',
    icone: 'mdi:file-document',
    degrade: ['#FF7A70', '#E5342B'],
    outils: {
      'pdf/merge-pdf': ['assembler', 'réunir', 'joindre'],
      'pdf/split-pdf': ['séparer', 'découper', 'extraire', 'pages'],
      'pdf/rotate-pdf': ['tourner', 'orientation'],
      'pdf/compress-pdf': ['alléger', 'réduire', 'poids'],
      'pdf/convert-to-pdf': ['photo', 'jpg', 'heic', 'scanner'],
      'pdf/pdf-to-png': ['image', 'photo'],
      'pdf/editor': ['signer', 'remplir', 'annoter', 'formulaire'],
      'pdf/protect-pdf': ['mot de passe', 'verrouiller', 'sécuriser'],
      'pdf/extract-image-from-pdf': ['photo', 'récupérer']
    }
  },
  {
    type: 'string',
    titre: 'École',
    icone: 'mdi:school',
    degrade: ['#5BD778', '#1E9E45'],
    outils: {
      'string/statistics': ['compter', 'mots', 'caractères', 'rédaction'],
      'time/time-between-dates': ['durée', 'jours', 'âge', 'calendrier'],
      'number/number-to-words': ['écrire', 'chiffres', 'chèque', 'orthographe'],
      'number/random-number-generator': ['hasard', 'tirage', 'dé', 'loterie']
    }
  }
];
