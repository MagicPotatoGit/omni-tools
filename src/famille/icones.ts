import { addCollection } from '@iconify/react';
import icones from './icones.json';

// Dessins embarqués : plus aucun appel à api.iconify.design
icones.forEach((collection) =>
  addCollection(collection as unknown as Parameters<typeof addCollection>[0])
);
