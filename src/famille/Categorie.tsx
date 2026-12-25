import { Navigate, useParams } from 'react-router-dom';
import Accueil from './Accueil';
import { CATEGORIES } from './config';

export default function Categorie() {
  const { categoryName } = useParams();
  const categorie = CATEGORIES.find(({ type }) => type === categoryName);
  if (!categorie) return <Navigate to="/" replace />;
  return <Accueil key={categorie.type} categorie={categorie.type} />;
}
