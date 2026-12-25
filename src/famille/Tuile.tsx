import { Box } from '@mui/material';
import { Icon } from '@iconify/react';
import type { ToolCategory } from '@tools/defineTool';
import { CATEGORIES } from './config';

/** Icône blanche dans un carré coloré, comme celle d'une application */
export default function Tuile({
  icone,
  type,
  cote = 44
}: {
  icone: string;
  type?: ToolCategory;
  cote?: number;
}) {
  const [clair, fonce] = CATEGORIES.find((c) => c.type === type)?.degrade ?? [
    '#4DA3FF',
    '#0071E3'
  ];
  return (
    <Box
      aria-hidden
      sx={{
        width: cote,
        height: cote,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        borderRadius: `${Math.round(cote * 0.26)}px`,
        background: `linear-gradient(160deg, ${clair}, ${fonce})`
      }}
    >
      <Icon icon={icone} fontSize={Math.round(cote * 0.58)} />
    </Box>
  );
}
