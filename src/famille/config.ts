import type { ToolCategory } from '@tools/defineTool';

/**
 * Configuration de « Les Outils de Coco ».
 *
 * Liste blanche : seuls les outils cités ici sont visibles. Un nouvel outil
 * ajouté par l'auteur d'OmniTools reste donc masqué tant qu'on ne l'ajoute pas.
 * Les adresses sont celles de l'auteur, y compris la faute « jgp ».
 */
export const NOM_SITE = 'Les Outils de Coco';

export interface CategorieFamille {
  /** Catégorie de l'auteur réutilisée pour l'affichage et l'adresse */
  type: ToolCategory;
  titre: string;
  icone: string;
  /** Dégradé des tuiles, du clair au foncé */
  degrade: [string, string];
  /** Boutons et réglages : en clair, en sombre */
  accent: [string, string];
  /** Adresse de l'outil → mots français supplémentaires pour la recherche */
  outils: Record<string, string[]>;
}

export const CATEGORIES: CategorieFamille[] = [
  {
    type: 'image-generic',
    titre: 'Images',
    icone: 'mdi:image-multiple',
    degrade: ['#CC5A48', '#9E3557'],
    accent: ['#BC4A42', '#FF9D85'],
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
    degrade: ['#A9528A', '#6F3D80'],
    accent: ['#9C4480', '#EE9CCB'],
    outils: {
      'video/convertir': [
        'format',
        'iphone',
        'compresser',
        'alléger',
        'réduire',
        'poids',
        'film'
      ],
      'video/trim': ['couper', 'raccourcir', 'film'],
      'video/crop-video': ['rogner', 'cadrer', 'film'],
      'video/rotate': ['tourner', 'orientation', 'film'],
      'video/merge-video': ['assembler', 'coller', 'film'],
      'video/change-speed': ['accélérer', 'ralentir', 'ralenti'],
      'video/add-audio': ['musique', 'son', 'bande son'],
      'video/resize': ['taille', 'résolution', 'film'],
      'converters/video-to-gif': [
        'animation',
        'animé',
        'boomerang',
        'boucle',
        'ralenti',
        'accéléré'
      ]
    }
  },
  {
    type: 'audio',
    titre: 'Audio',
    icone: 'mdi:music-note',
    degrade: ['#6462B8', '#3F438A'],
    accent: ['#5553AE', '#B0B1FF'],
    outils: {
      'audio/trim': ['couper', 'sonnerie', 'musique', 'son'],
      'audio/merge-audio': ['assembler', 'coller', 'musique', 'son'],
      'audio/extract-audio': ['musique', 'son', 'mp3'],
      'converters/audio-converter': [
        'mp3',
        'm4a',
        'wav',
        'musique',
        'son',
        'voix',
        'devoir',
        'dictaphone',
        'enregistrement',
        'compresser',
        'alléger',
        'taille'
      ],
      'audio/change-speed': ['accélérer', 'ralentir', 'musique', 'son']
    }
  },
  {
    type: 'pdf',
    titre: 'PDF',
    icone: 'mdi:file-document',
    degrade: ['#2F7F8B', '#24566F'],
    accent: ['#27707F', '#7FD0D6'],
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
    degrade: ['#AF7029', '#85492A'],
    accent: ['#93581E', '#F2BE7C'],
    outils: {
      'string/statistics': ['compter', 'mots', 'caractères', 'rédaction'],
      'time/time-between-dates': ['durée', 'jours', 'âge', 'calendrier'],
      'number/number-to-words': ['écrire', 'chiffres', 'chèque', 'orthographe'],
      'number/random-number-generator': ['hasard', 'tirage', 'dé', 'loterie']
    }
  }
];
