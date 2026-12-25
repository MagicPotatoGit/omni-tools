import { Navigate, RouteObject } from 'react-router-dom';
import { lazy } from 'react';

const Home = lazy(() => import('../famille/Accueil'));
const ToolsByCategory = lazy(() => import('../famille/Categorie'));

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/categories/:categoryName',
    element: <ToolsByCategory />
  },
  {
    // Outil masqué : « Convertir une vidéo » fait mieux
    path: '/video/compress',
    element: <Navigate to="/video/convertir" replace />
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
];

export default routes;
