import type { ComponentProps } from 'react';
import { Box, Typography } from '@mui/material';
import type AllTools from 'components/allTools/AllTools';
import { tools } from '@tools/index';
import Grille from './Grille';

/** Bas de page d'un outil : mêmes cartes que sur l'accueil */
export default function AutresOutils({
  title,
  toolCards
}: ComponentProps<typeof AllTools>) {
  return (
    <Box mt={6} mb={4}>
      <Typography component="h2" fontSize={22} fontWeight={700} mb={1.5}>
        {title}
      </Typography>
      <Grille
        outils={toolCards.flatMap(
          ({ link }) => tools.find(({ path }) => `/${path}` === link) ?? []
        )}
      />
    </Box>
  );
}
