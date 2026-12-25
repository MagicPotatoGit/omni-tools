import { type ComponentProps, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import type ToolHeader from 'components/ToolHeader';
import ToolBreadcrumb from 'components/ToolBreadcrumb';
import { tools } from '@tools/index';
import { isBookmarked, toggleBookmarked } from '@utils/bookmark';
import BoutonFavori from './BoutonFavori';
import { CATEGORIES } from './config';

/** Haut d'une page d'outil. Sur téléphone, la barre du haut a déjà le retour */
export default function EnTete({
  title,
  description,
  type,
  path
}: ComponentProps<typeof ToolHeader>) {
  const [favori, setFavori] = useState(() => isBookmarked(path));
  const outil = tools.find((o) => o.path === path);
  const categorie = CATEGORIES.find((c) => c.type === type) ?? CATEGORIES[0];
  return (
    <Box mt={{ xs: 1, md: 3 }} mb={3}>
      <Box sx={{ display: { xs: 'none', md: 'block' }, mb: 2 }}>
        <ToolBreadcrumb
          items={[
            { title: 'Accueil', link: '/' },
            { title: categorie.titre, link: `/categories/${type}` },
            { title }
          ]}
        />
      </Box>
      <Box display="flex" alignItems="center" gap={{ xs: 1.5, md: 2 }}>
        <Box
          sx={{
            display: 'flex',
            p: { xs: 1.25, md: 1.75 },
            borderRadius: '50%',
            color: '#fff',
            bgcolor: 'primary.dark'
          }}
        >
          <Box
            component={Icon}
            icon={(outil?.icon as string) ?? categorie.icone}
            sx={{ fontSize: { xs: 24, md: 32 } }}
          />
        </Box>
        <Typography
          component="h1"
          flex={1}
          minWidth={0}
          fontSize={{ xs: 25, md: 38 }}
          lineHeight={1.15}
        >
          {title}
        </Typography>
        <BoutonFavori
          nom={title}
          favori={favori}
          onClick={() => {
            toggleBookmarked(path);
            setFavori(!favori);
          }}
        />
      </Box>
      <Typography
        mt={1.25}
        px={0.5}
        fontSize={{ xs: 16, md: 17 }}
        color="text.secondary"
      >
        {description}
      </Typography>
    </Box>
  );
}
