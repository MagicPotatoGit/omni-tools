import type { Option } from './Pastilles';

/** Vitesses des outils audio et vidéo */
export const VITESSES: Option<number>[] = [
  [0.25, 'Super ralenti ×0,25', 'Quatre fois plus lent.'],
  [0.5, 'Ralenti ×0,5', 'Deux fois plus lent.'],
  [0.75, 'Un peu plus lent ×0,75', 'Pratique pour suivre ou recopier.'],
  [1.5, 'Rapide ×1,5', 'Une fois et demie plus vite.'],
  [2, 'Très rapide ×2', 'Deux fois plus vite.'],
  [4, 'Accéléré ×4', 'Quatre fois plus vite.']
];

/** Filtre audio : change la vitesse sans changer la hauteur du son */
export const filtreVitesse = (vitesse: number): string => {
  if (vitesse > 2) return `atempo=2,${filtreVitesse(vitesse / 2)}`;
  if (vitesse < 0.5) return `atempo=0.5,${filtreVitesse(vitesse * 2)}`;
  return `atempo=${vitesse}`;
};
