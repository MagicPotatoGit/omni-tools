import type { DefinedTool, ToolCategory } from '@tools/defineTool';
import { CATEGORIES } from './config';

const parAdresse = new Map(
  CATEGORIES.flatMap(({ type, outils }) =>
    Object.entries(outils).map(
      ([adresse, motsCles]) => [adresse, { type, motsCles }] as const
    )
  )
);

export const adressesFamille = [...parAdresse.keys()];

/** Catégorie affichée d'un outil (celle de l'auteur s'il est masqué) */
export const categorieAffichee = (
  adresse: string,
  origine: ToolCategory
): ToolCategory => parAdresse.get(adresse)?.type ?? origine;

/** Ne garde que la liste blanche, dans notre ordre, avec nos mots-clés */
export const garderOutilsFamille = (outils: DefinedTool[]): DefinedTool[] =>
  adressesFamille.flatMap((adresse) => {
    const outil = outils.find(({ path }) => path === adresse);
    if (!outil) return [];
    const { type, motsCles } = parAdresse.get(adresse)!;
    return [{ ...outil, type, keywords: [...outil.keywords, ...motsCles] }];
  });
