import { useState } from 'react';
import { Box } from '@mui/material';
import type { DefinedTool } from '@tools/defineTool';
import { getBookmarkedToolPaths, toggleBookmarked } from '@utils/bookmark';
import CarteOutil from './CarteOutil';

/** Liste d'outils : un seul panneau sur téléphone, des cartes au-delà */
export default function Grille({
  outils,
  onFavoris
}: {
  outils: DefinedTool[];
  onFavoris?: (favoris: string[]) => void;
}) {
  const [, rafraichir] = useState(0);
  const favoris = getBookmarkedToolPaths();
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          sm: 'repeat(2, minmax(0, 1fr))',
          md: 'repeat(3, minmax(0, 1fr))'
        },
        gap: { xs: 0, sm: 1.5 },
        bgcolor: { xs: 'background.paper', sm: 'transparent' },
        borderRadius: '20px',
        overflow: { xs: 'hidden', sm: 'visible' }
      }}
    >
      {outils.map((outil) => (
        <CarteOutil
          key={outil.path}
          outil={outil}
          favori={favoris.includes(outil.path)}
          onFavori={() => {
            toggleBookmarked(outil.path);
            rafraichir((n) => n + 1);
            onFavoris?.(getBookmarkedToolPaths());
          }}
        />
      ))}
    </Box>
  );
}
