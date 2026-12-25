import { useState } from 'react';
import {
  Box,
  Container,
  InputAdornment,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { filterTools, tools } from '@tools/index';
import type { DefinedTool, ToolCategory } from '@tools/defineTool';
import { getBookmarkedToolPaths } from '@utils/bookmark';
import { validNamespaces } from '../i18n';
import { CATEGORIES, NOM_SITE } from './config';
import Grille from './Grille';

/** Accueil, ou une seule catégorie si `categorie` est fournie */
export default function Accueil({ categorie }: { categorie?: ToolCategory }) {
  const { t } = useTranslation(validNamespaces);
  const [recherche, setRecherche] = useState('');
  const [favoris, setFavoris] = useState(getBookmarkedToolPaths);

  const categories = CATEGORIES.filter(
    ({ type }) => !categorie || type === categorie
  );
  const section = (titre: string, outils: DefinedTool[]) => (
    <Box component="section" key={titre} mb={4}>
      {!categorie && (
        <Typography
          component="h2"
          fontSize={22}
          fontWeight={700}
          letterSpacing="-.01em"
          mb={1.25}
        >
          {titre}
        </Typography>
      )}
      <Grille outils={outils} onFavoris={setFavoris} />
    </Box>
  );

  const visibles = tools.filter(({ type }) => !categorie || type === categorie);
  // Un ancien favori qui vise un outil masqué est simplement ignoré
  const outilsFavoris = favoris.flatMap(
    (adresse) => visibles.find(({ path }) => path === adresse) ?? []
  );
  const trouves = recherche.trim()
    ? filterTools(visibles, recherche, [], t)
    : null;

  return (
    <Box sx={{ backgroundColor: 'background.default', minHeight: '80vh' }}>
      <Helmet>
        <title>
          {categorie ? `${categories[0].titre} - ${NOM_SITE}` : NOM_SITE}
        </title>
      </Helmet>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { md: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            mb: { xs: 3, md: 4 }
          }}
        >
          <Box>
            <Typography
              component="h1"
              fontWeight={700}
              fontSize={{ xs: 32, md: 40 }}
              lineHeight={1.15}
              letterSpacing="-.025em"
            >
              {categorie ? categories[0].titre : 'Que voulez-vous faire ?'}
            </Typography>
            <Typography
              color="text.secondary"
              mt={1}
              sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
            >
              <Box
                component="span"
                sx={{ color: 'success.main', display: 'flex' }}
              >
                <Icon icon="mdi:shield-lock" fontSize={20} />
              </Box>
              Vos fichiers restent sur votre appareil.
            </Typography>
          </Box>
          <TextField
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Photo, PDF, musique..."
            inputProps={{ 'aria-label': 'Rechercher un outil' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon icon="mdi:magnify" fontSize={24} />
                </InputAdornment>
              ),
              sx: {
                height: 50,
                borderRadius: '16px',
                bgcolor: 'background.paper',
                '& fieldset': { borderColor: 'transparent' }
              }
            }}
            sx={{ width: { xs: '100%', md: 400 }, flexShrink: 0 }}
          />
        </Box>
        {trouves ? (
          trouves.length > 0 ? (
            <Grille outils={trouves} onFavoris={setFavoris} />
          ) : (
            <Typography textAlign="center" role="status">
              Aucun outil trouvé. Essayez un autre mot.
            </Typography>
          )
        ) : (
          <>
            {!categorie &&
              outilsFavoris.length > 0 &&
              section('Favoris', outilsFavoris)}
            {categories.map(({ type, titre }) =>
              section(
                titre,
                visibles.filter((outil) => outil.type === type)
              )
            )}
          </>
        )}
      </Container>
    </Box>
  );
}
