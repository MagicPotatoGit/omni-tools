import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import type { ToolCategory } from '@tools/defineTool';
import { CATEGORIES } from './config';
import Paysage from './Paysage';

/** Titre d'une page, sur le paysage de sa catégorie */
export default function Bandeau({
  type,
  icone,
  titre,
  children
}: {
  type: ToolCategory;
  icone: string;
  titre: string;
  children?: ReactNode;
}) {
  const rang = CATEGORIES.findIndex((c) => c.type === type);
  const [clair, fonce] = CATEGORIES[Math.max(rang, 0)].degrade;
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        minHeight: { xs: 116, md: 148 },
        px: { xs: 2, md: 3.5 },
        py: 2,
        borderRadius: '28px',
        color: '#fff',
        background: `linear-gradient(120deg, ${clair}, ${fonce})`
      }}
    >
      <Paysage soleil={9} />
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          p: { xs: 1.5, md: 2 },
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,.2)'
        }}
      >
        <Icon icon={icone} fontSize={34} />
      </Box>
      <Typography
        component="h1"
        position="relative"
        flex={1}
        minWidth={0}
        fontSize={{ xs: 25, md: 36 }}
        lineHeight={1.15}
      >
        {titre}
      </Typography>
      <Box position="relative">{children}</Box>
    </Box>
  );
}
