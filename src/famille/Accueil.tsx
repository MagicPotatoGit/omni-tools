import { useState } from 'react';
import {
  Box,
  Container,
  Grid,
  InputAdornment,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { filterTools, tools } from '@tools/index';
import type { DefinedTool, ToolCategory } from '@tools/defineTool';
import { getBookmarkedToolPaths, toggleBookmarked } from '@utils/bookmark';
import { validNamespaces } from '../i18n';
import CarteOutil from './CarteOutil';
import { CATEGORIES, NOM_SITE } from './config';

/** Accueil, ou une seule catégorie si `categorie` est fournie */
export default function Accueil({ categorie }: { categorie?: ToolCategory }) {
  const { t } = useTranslation(validNamespaces);
  const [recherche, setRecherche] = useState('');
  const [favoris, setFavoris] = useState(getBookmarkedToolPaths);

  const categories = CATEGORIES.filter(
    ({ type }) => !categorie || type === categorie
  );
  const basculer = (adresse: string) => {
    toggleBookmarked(adresse);
    setFavoris(getBookmarkedToolPaths());
  };

  const grille = (outils: DefinedTool[]) => (
    <Grid container spacing={1.5}>
      {outils.map((outil) => (
        <Grid item xs={12} sm={6} md={4} key={outil.path}>
          <CarteOutil
            outil={outil}
            favori={favoris.includes(outil.path)}
            onFavori={() => basculer(outil.path)}
          />
        </Grid>
      ))}
    </Grid>
  );
  const section = (
    titre: string,
    icone: string,
    couleur: string,
    outils: DefinedTool[]
  ) => (
    <Box component="section" key={titre} mb={4}>
      <Typography
        component="h2"
        variant="h5"
        fontWeight={700}
        sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}
      >
        <Box component="span" sx={{ color: couleur, display: 'flex' }}>
          <Icon icon={icone} fontSize={28} />
        </Box>
        {titre}
      </Typography>
      {grille(outils)}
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
        <Typography
          component="h1"
          textAlign="center"
          fontWeight={700}
          fontSize={{ xs: 24, md: 32 }}
        >
          Que voulez-vous faire ?
        </Typography>
        <Typography textAlign="center" color="text.secondary" mb={3}>
          Vos fichiers restent sur votre appareil, ils ne sont pas envoyés.
        </Typography>
        <TextField
          fullWidth
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher : photo, PDF, musique..."
          inputProps={{ 'aria-label': 'Rechercher un outil' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon icon="mdi:magnify" fontSize={24} />
              </InputAdornment>
            ),
            sx: { borderRadius: 3, backgroundColor: 'background.paper' }
          }}
          sx={{ display: 'block', maxWidth: 640, mx: 'auto', mb: 4 }}
        />
        {trouves ? (
          trouves.length > 0 ? (
            grille(trouves)
          ) : (
            <Typography textAlign="center" role="status">
              Aucun outil trouvé. Essayez un autre mot.
            </Typography>
          )
        ) : (
          <>
            {!categorie &&
              outilsFavoris.length > 0 &&
              section('Favoris', 'mdi:bookmark', 'primary.main', outilsFavoris)}
            {categories.map(({ type, titre, icone, couleur }) =>
              section(
                titre,
                icone,
                couleur,
                visibles.filter((outil) => outil.type === type)
              )
            )}
          </>
        )}
      </Container>
    </Box>
  );
}
