import { type ComponentProps, useState } from 'react';
import { Box, Typography } from '@mui/material';
import type ToolHeader from 'components/ToolHeader';
import ToolBreadcrumb from 'components/ToolBreadcrumb';
import { tools } from '@tools/index';
import { isBookmarked, toggleBookmarked } from '@utils/bookmark';
import Bandeau from './Bandeau';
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
      <Bandeau
        type={categorie.type}
        icone={(outil?.icon as string) ?? categorie.icone}
        titre={title}
      >
        <BoutonFavori
          clair
          nom={title}
          favori={favori}
          onClick={() => {
            toggleBookmarked(path);
            setFavori(!favori);
          }}
        />
      </Bandeau>
      <Typography
        mt={2}
        px={0.5}
        fontSize={{ xs: 16, md: 17 }}
        color="text.secondary"
      >
        {description}
      </Typography>
    </Box>
  );
}
