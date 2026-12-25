import { useContext, useEffect, useRef, useState } from 'react';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import { arreterCalculs, lireTemps } from './convertir-video/service';
import { useEcranAllume } from './ecran';

type Travail = (
  /** null : avancement inconnu */
  suivre: (pourcent: number | null) => void,
  arrete: () => boolean
) => Promise<File>;

/** Un calcul long sur une vidéo : avancement, temps restant, annulation */
export function useCalculVideo(verbe: string) {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [resultat, setResultat] = useState<File | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [progres, setProgres] = useState<number | null>(null);
  const [restant, setRestant] = useState<number | null>(null);
  /** Panneau du résultat, à amener à l'écran */
  const bas = useRef<HTMLDivElement>(null);
  const essai = useRef(0);
  const actif = useRef(false);
  actif.current = enCours;
  useEcranAllume(enCours);

  // Quitter la page arrête le calcul
  useEffect(
    () => () => {
      essai.current++;
      if (actif.current) arreterCalculs();
    },
    []
  );
  useEffect(() => {
    if (enCours) bas.current?.scrollIntoView({ behavior: 'smooth' });
  }, [enCours]);

  /** Arrête le calcul et oublie le résultat */
  const arreter = () => {
    essai.current++;
    if (enCours) arreterCalculs();
    setEnCours(false);
    setResultat(null);
  };

  const lancer = async (travail: Travail, echec: string) => {
    arreter();
    const numero = essai.current;
    const arrete = () => numero !== essai.current;
    setEnCours(true);
    setProgres(null);
    setRestant(null);
    const depart = performance.now();
    try {
      const fichier = await travail((p) => {
        if (arrete()) return;
        setProgres(p);
        const ecoule = (performance.now() - depart) / 1000;
        setRestant(p && p >= 3 && ecoule > 4 ? (ecoule * (100 - p)) / p : null);
      }, arrete);
      if (!arrete()) setResultat(fichier);
    } catch (erreur) {
      if (arrete()) return;
      console.warn(`${verbe} : échec`, erreur);
      // Après un manque de mémoire, le moteur n'est plus utilisable
      arreterCalculs();
      showSnackBar(echec, 'error');
    } finally {
      if (!arrete()) setEnCours(false);
    }
  };

  const texte = `${verbe}${
    progres === null ? ' en cours' : ` : ${progres} %`
  }.${
    restant === null
      ? ''
      : ` Encore ${restant < 8 ? '' : 'environ '}${lireTemps(restant)}.`
  } Gardez cette page affichée.`;

  return { resultat, enCours, texte, bas, arreter, lancer };
}
