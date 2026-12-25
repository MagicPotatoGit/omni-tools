import { Box, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { DefinedTool } from '@tools/defineTool';
import { validNamespaces } from '../i18n';
import BoutonFavori from './BoutonFavori';
import Tuile from './Tuile';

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
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'background.paper',
        borderRadius: { xs: 0, sm: '20px' },
        transition: 'transform .15s, background-color .15s',
        // Sur téléphone, un trait fin entre deux lignes, aligné sur le texte
        '&:not(:last-of-type)::after': {
          content: '""',
          display: { xs: 'block', sm: 'none' },
          position: 'absolute',
          left: 72,
          right: 0,
          bottom: 0,
          borderBottom: 1,
          borderColor: 'divider'
        },
        '&:active': { bgcolor: 'background.hover' },
        '@media (hover: hover) and (min-width: 600px)': {
          '&:hover': {
            transform: 'translateY(-2px)',
            bgcolor: 'background.hover'
          }
        }
      }}
    >
      <Box
        component={Link}
        to={`/${outil.path}`}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.75,
          flex: 1,
          minWidth: 0,
          py: 1.5,
          pl: 1.75,
          '&&': { color: 'text.primary' },
          textDecoration: 'none'
        }}
      >
        <Tuile icone={outil.icon as string} type={outil.type} />
        <Box minWidth={0}>
          <Typography fontSize={16} fontWeight={600} lineHeight={1.3}>
            {nom}
          </Typography>
          <Typography fontSize={13.5} lineHeight={1.35} color="text.secondary">
            {t(outil.shortDescription)}
          </Typography>
        </Box>
      </Box>
      <Box px={0.5}>
        <BoutonFavori nom={nom} favori={favori} onClick={onFavori} />
      </Box>
    </Box>
  );
}
