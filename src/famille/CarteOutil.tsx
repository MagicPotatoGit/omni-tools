import { Box, IconButton, Paper, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { DefinedTool } from '@tools/defineTool';
import { validNamespaces } from '../i18n';
import { CATEGORIES } from './config';

export default function CarteOutil({
  outil,
  favori,
  onFavori
}: {
  outil: DefinedTool;
  favori: boolean;
  onFavori: () => void;
}) {
  const { t } = useTranslation(validNamespaces);
  const nom = t(outil.name);
  const couleur = CATEGORIES.find(({ type }) => type === outil.type)?.couleur;
  return (
    <Paper
      variant="outlined"
      sx={{
        display: 'flex',
        alignItems: 'center',
        height: '100%',
        borderRadius: 3,
        '&:hover': { borderColor: 'primary.main' }
      }}
    >
      <Box
        component={Link}
        to={`/${outil.path}`}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          flex: 1,
          minWidth: 0,
          p: 1.5,
          color: 'inherit',
          textDecoration: 'none'
        }}
      >
        <Box sx={{ color: couleur, display: 'flex', flexShrink: 0 }}>
          <Icon icon={outil.icon} fontSize={34} />
        </Box>
        <Box minWidth={0}>
          <Typography fontWeight={700} lineHeight={1.3}>
            {nom}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t(outil.shortDescription)}
          </Typography>
        </Box>
      </Box>
      <IconButton
        onClick={onFavori}
        aria-pressed={favori}
        aria-label={
          favori
            ? `Retirer « ${nom} » des favoris`
            : `Ajouter « ${nom} » aux favoris`
        }
        sx={{ mr: 0.5, color: favori ? 'primary.main' : 'text.disabled' }}
      >
        <Icon
          icon={favori ? 'mdi:bookmark' : 'mdi:bookmark-plus-outline'}
          fontSize={22}
        />
      </IconButton>
    </Paper>
  );
}
