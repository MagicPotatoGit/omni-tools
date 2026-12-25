import { type ComponentProps, useState } from 'react';
import { Box, Typography } from '@mui/material';
import type ToolHeader from 'components/ToolHeader';
import ToolBreadcrumb from 'components/ToolBreadcrumb';
import { tools } from '@tools/index';
import { isBookmarked, toggleBookmarked } from '@utils/bookmark';
import BoutonFavori from './BoutonFavori';
import { CATEGORIES } from './config';
import Tuile from './Tuile';

/** Haut d'une page d'outil. Sur téléphone, la barre du haut a déjà le retour */
export default function EnTete({
  title,
  description,
  type,
  path
}: ComponentProps<typeof ToolHeader>) {
  const [favori, setFavori] = useState(() => isBookmarked(path));
  const outil = tools.find((o) => o.path === path);
  const categorie = CATEGORIES.find((c) => c.type === type);
  return (
    <Box mt={{ xs: 2, md: 3 }} mb={3}>
      <Box sx={{ display: { xs: 'none', md: 'block' }, mb: 2 }}>
        <ToolBreadcrumb
          items={[
            { title: 'Accueil', link: '/' },
            { title: categorie?.titre ?? '', link: `/categories/${type}` },
            { title }
          ]}
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {outil && (
          <Tuile icone={outil.icon as string} type={outil.type} cote={60} />
        )}
        <Typography
          component="h1"
          flex={1}
          minWidth={0}
          fontSize={{ xs: 25, md: 34 }}
          fontWeight={700}
          lineHeight={1.15}
          letterSpacing="-.02em"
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
      <Typography mt={1.5} fontSize={{ xs: 16, md: 17 }} color="text.secondary">
        {description}
      </Typography>
    </Box>
  );
}
