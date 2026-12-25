import { useState } from 'react';
import {
  Box,
  Container,
  InputAdornment,
  TextField,
  Typography,
  useTheme
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { filterTools, tools } from '@tools/index';
import type { ToolCategory } from '@tools/defineTool';
import { getBookmarkedToolPaths } from '@utils/bookmark';
import { validNamespaces } from '../i18n';
import Bandeau from './Bandeau';
import { CATEGORIES, NOM_SITE } from './config';
import Grille from './Grille';
import MenuCategories from './MenuCategories';
import { GrandPaysage } from './Paysage';

/** Accueil, ou une seule catégorie si `categorie` est fournie */
export default function Accueil({ categorie }: { categorie?: ToolCategory }) {
  const { t } = useTranslation(validNamespaces);
  const sombre = useTheme().palette.mode === 'dark';
  const [recherche, setRecherche] = useState('');
  const [favoris, setFavoris] = useState(getBookmarkedToolPaths);

  const seule = CATEGORIES.find(({ type }) => type === categorie);
  const visibles = tools.filter(({ type }) => !categorie || type === categorie);
  // Un ancien favori qui vise un outil masqué est simplement ignoré
  const outilsFavoris = favoris.flatMap(
    (adresse) => visibles.find(({ path }) => path === adresse) ?? []
  );
  const trouves = recherche.trim()
    ? filterTools(visibles, recherche, [], t)
    : null;

  const champ = (
    <TextField
      type="search"
      value={recherche}
      onChange={(e) => setRecherche(e.target.value)}
      placeholder="Rechercher : photo, PDF..."
      inputProps={{ 'aria-label': 'Rechercher un outil' }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Icon icon="mdi:magnify" fontSize={26} />
          </InputAdornment>
        ),
        sx: {
          height: 56,
          borderRadius: '28px',
          px: 2.5,
          bgcolor: 'background.paper',
          boxShadow: 8,
          '& fieldset': { borderColor: 'transparent' }
        }
      }}
      sx={{
        display: 'block',
        width: '100%',
        maxWidth: 560,
        mx: 'auto',
        borderRadius: '28px',
        '& > div': { width: '100%' }
      }}
    />
  );

  return (
    <Box sx={{ minHeight: '80vh' }}>
      <Helmet>
        <title>{seule ? `${seule.titre} - ${NOM_SITE}` : NOM_SITE}</title>
      </Helmet>
      <Container maxWidth="lg" sx={{ pt: { xs: 1, md: 3 }, pb: 4 }}>
        {seule ? (
          <Bandeau type={seule.type} icone={seule.icone} titre={seule.titre} />
        ) : (
          <Box
            sx={{
              position: 'relative',
              overflow: 'hidden',
              height: { xs: 232, md: 290 },
              px: { xs: 2.5, md: 5 },
              pt: { xs: 2.75, md: 4.5 },
              borderRadius: '32px',
              color: sombre ? '#fff' : '#2B2650'
            }}
          >
            <GrandPaysage sombre={sombre} />
            <Typography
              component="h1"
              position="relative"
              fontSize={{ xs: 'min(27px, 7vw)', md: 44 }}
              lineHeight={1.12}
            >
              Que voulez-vous faire&nbsp;?
            </Typography>
            <Typography
              position="relative"
              mt={1}
              fontWeight={600}
              sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
            >
              <Icon icon="mdi:shield-lock" fontSize={20} />
              Vos fichiers restent sur votre appareil.
            </Typography>
          </Box>
        )}
        {/* La recherche chevauche le bas du paysage */}
        <Box sx={{ position: 'relative', mt: '-28px', mb: 3, px: 2 }}>
          {champ}
        </Box>
        {trouves ? (
          trouves.length > 0 ? (
            <Grille outils={trouves} onFavoris={setFavoris} />
          ) : (
            <Typography textAlign="center" role="status">
              Aucun outil trouvé. Essayez un autre mot.
            </Typography>
          )
        ) : seule ? (
          <Grille outils={visibles} onFavoris={setFavoris} />
        ) : (
          <>
            {outilsFavoris.length > 0 && (
              <Box component="section" mb={3}>
                <Typography component="h2" fontSize={22} mb={1.25} px={0.5}>
                  Favoris
                </Typography>
                <Grille outils={outilsFavoris} onFavoris={setFavoris} />
              </Box>
            )}
            <MenuCategories onFavoris={setFavoris} />
          </>
        )}
      </Container>
    </Box>
  );
}
