import type { ReactNode } from 'react';
import { Typography } from '@mui/material';
import { taille } from './fichiers';

/** « 5 Mo au départ, 1,2 Mo maintenant. », sous le résultat */
export default function Poids({
  avant,
  apres,
  children
}: {
  avant?: File | null;
  apres?: File | null;
  children?: ReactNode;
}) {
  if (!avant || !apres) return null;
  return (
    <Typography role="status" mt={1}>
      {taille(avant.size)} au départ, <b>{taille(apres.size)}</b> maintenant.
      {children}
    </Typography>
  );
}
