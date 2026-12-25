import type { ReactNode } from 'react';
import { ThemeProvider, useTheme } from '@mui/material';
import type { ToolCategory } from '@tools/defineTool';
import { themeCategorie } from './theme';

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
    <ThemeProvider theme={themeCategorie(type, sombre)}>
      {children}
    </ThemeProvider>
  );
}
