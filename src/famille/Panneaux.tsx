import type { ComponentProps, ReactNode } from 'react';
import { Box, ThemeProvider } from '@mui/material';
import { Icon } from '@iconify/react';
import type ToolInputAndResult from 'components/ToolInputAndResult';
import { useCategorie } from './Ambiance';
import { CATEGORIES } from './config';
import { Collines } from './Paysage';
import { themeResultat } from './theme';

const PANNEAU = {
  position: 'relative',
  minWidth: 0,
  p: { xs: 2, md: 3.5 },
  borderRadius: { xs: '28px', md: '36px' }
} as const;

/** Ce que l'on donne à l'outil : panneau clair */
export function PanneauEntree({ children }: { children: ReactNode }) {
  return <Box sx={{ ...PANNEAU, bgcolor: 'background.paper' }}>{children}</Box>;
}

/** Ce que l'outil rend : panneau à la couleur de la catégorie */
export function PanneauResultat({ children }: { children: ReactNode }) {
  const type = useCategorie();
  const { accent, degrade } =
    CATEGORIES.find((c) => c.type === type) ?? CATEGORIES[0];
  return (
    <ThemeProvider theme={themeResultat(type)}>
      <Box
        sx={{
          ...PANNEAU,
          overflow: 'hidden',
          color: '#fff',
          background: `linear-gradient(140deg, ${accent[0]}, ${degrade[1]})`
        }}
      >
        <Collines hauteur="45%" />
        <Box position="relative">{children}</Box>
      </Box>
    </ThemeProvider>
  );
}

/** Départ et résultat côte à côte, reliés par une flèche */
export default function Panneaux({
  input,
  result
}: ComponentProps<typeof ToolInputAndResult>) {
  if (!input && !result) return null;
  const deux = !!input && !!result;
  return (
    <Box
      id="tool"
      sx={{
        position: 'relative',
        display: 'grid',
        gap: { xs: 1.25, md: 1.75 },
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: deux ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)'
        }
      }}
    >
      {input && <PanneauEntree>{input}</PanneauEntree>}
      {result && <PanneauResultat>{result}</PanneauResultat>}
      {deux && (
        <Box
          aria-hidden
          sx={{
            display: { xs: 'none', md: 'flex' },
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 60,
            height: 60,
            m: '-30px 0 0 -30px',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            color: 'primary.main',
            bgcolor: 'background.default',
            pointerEvents: 'none'
          }}
        >
          <Icon icon="mdi:arrow-right" fontSize={28} />
        </Box>
      )}
    </Box>
  );
}
