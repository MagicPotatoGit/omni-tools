import { createContext, type ReactNode, useContext } from 'react';
import { ThemeProvider, useTheme } from '@mui/material';
import type { ToolCategory } from '@tools/defineTool';
import { themeCategorie } from './theme';

const Categorie = createContext<ToolCategory>('image-generic');
/** Catégorie de l'outil affiché */
export const useCategorie = () => useContext(Categorie);

/** Donne aux boutons et réglages la couleur de la catégorie */
export default function Ambiance({
  type,
  children
}: {
  type: ToolCategory;
  children: ReactNode;
}) {
  const sombre = useTheme().palette.mode === 'dark';
  return (
    <Categorie.Provider value={type}>
      <ThemeProvider theme={themeCategorie(type, sombre)}>
        {children}
      </ThemeProvider>
    </Categorie.Provider>
  );
}
