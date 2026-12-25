import { IconButton } from '@mui/material';
import { Icon } from '@iconify/react';

export default function BoutonFavori({
  nom,
  favori,
  onClick,
  clair
}: {
  nom: string;
  favori: boolean;
  onClick: () => void;
  /** Posé sur un bandeau coloré */
  clair?: boolean;
}) {
  return (
    <IconButton
      onClick={onClick}
      aria-pressed={favori}
      aria-label={
        favori
          ? `Retirer « ${nom} » des favoris`
          : `Ajouter « ${nom} » aux favoris`
      }
      sx={{
        width: 44,
        height: 44,
        flexShrink: 0,
        color: clair
          ? favori
            ? '#FFD98A'
            : '#fff'
          : favori
            ? '#E08A2E'
            : 'text.disabled'
      }}
    >
      <Icon icon={favori ? 'mdi:star' : 'mdi:star-outline'} fontSize={24} />
    </IconButton>
  );
}
