import { ComponentProps, useState } from 'react';
import { Box, Grid, Typography } from '@mui/material';
import type AllTools from 'components/allTools/AllTools';
import { tools } from '@tools/index';
import { getBookmarkedToolPaths, toggleBookmarked } from '@utils/bookmark';
import CarteOutil from './CarteOutil';

/** Bas de page d'un outil : mêmes cartes que sur l'accueil */
export default function AutresOutils({
  title,
  toolCards
}: ComponentProps<typeof AllTools>) {
  const [favoris, setFavoris] = useState(getBookmarkedToolPaths);
  return (
    <Box mt={5} mb={6}>
      <Typography component="h2" variant="h5" fontWeight={700} mb={2}>
        {title}
      </Typography>
      <Grid container spacing={1.5}>
        {toolCards.map(({ link }) => {
          const outil = tools.find(({ path }) => `/${path}` === link);
          if (!outil) return null;
          return (
            <Grid item xs={12} sm={6} md={4} key={link}>
              <CarteOutil
                outil={outil}
                favori={favoris.includes(outil.path)}
                onFavori={() => {
                  toggleBookmarked(outil.path);
                  setFavoris(getBookmarkedToolPaths());
                }}
              />
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
