import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { tools } from '@tools/index';
import { CATEGORIES } from './config';
import Grille from './Grille';
import Paysage from './Paysage';

const CLE = 'categorie-ouverte';

/**
 * Bandeaux de l'accueil : un appui déplie les outils de la catégorie, juste
 * dessous sur téléphone, sous toute la rangée sur ordinateur.
 */
export default function MenuCategories({
  onFavoris
}: {
  onFavoris: (favoris: string[]) => void;
}) {
  // Au retour d'un outil, la catégorie est encore ouverte
  const [ouverte, setOuverte] = useState(() => sessionStorage.getItem(CLE));
  const appuye = useRef<{ bouton: HTMLElement; haut: number } | null>(null);

  const basculer = (type: string, bouton: HTMLElement) => {
    appuye.current = { bouton, haut: bouton.getBoundingClientRect().top };
    const suivante = ouverte === type ? null : type;
    if (suivante) sessionStorage.setItem(CLE, suivante);
    else sessionStorage.removeItem(CLE);
    setOuverte(suivante);
  };
  // Une catégorie se ferme au-dessus : le bandeau touché reste sous le doigt
  useLayoutEffect(() => {
    if (!appuye.current) return;
    const { bouton, haut } = appuye.current;
    appuye.current = null;
    window.scrollBy(0, bouton.getBoundingClientRect().top - haut);
  }, [ouverte]);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(5, 1fr)' },
        gap: 1.5
      }}
    >
      {CATEGORIES.map(({ type, titre, icone, degrade }, i) => {
        const ouvert = ouverte === type;
        const outils = tools.filter((outil) => outil.type === type);
        return (
          <Fragment key={type}>
            <ButtonBase
              id={`menu-${type}`}
              aria-expanded={ouvert}
              aria-controls={ouvert ? `outils-${type}` : undefined}
              onClick={(e) => basculer(type, e.currentTarget)}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: { xs: 'row', md: 'column' },
                alignItems: { xs: 'center', md: 'flex-start' },
                justifyContent: 'flex-start',
                gap: { xs: 2, md: 1.5 },
                minHeight: { xs: 92, md: 168 },
                p: 2.25,
                borderRadius: '26px',
                color: '#fff',
                textAlign: 'left',
                background: `linear-gradient(120deg, ${degrade[0]}, ${degrade[1]})`,
                transition: 'transform .15s, opacity .2s',
                '&:active': { transform: 'scale(.98)' },
                '&.Mui-focusVisible': {
                  outline: '3px solid',
                  outlineColor: 'text.primary',
                  outlineOffset: 2
                }
              }}
            >
              <Paysage soleil={24 + ((i * 7) % 15)} />
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  p: 1.25,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255,255,255,.2)'
                }}
              >
                <Icon icon={icone} fontSize={30} />
              </Box>
              <Box
                position="relative"
                flex={{ xs: 1, md: 'none' }}
                mt="auto"
                mb={{ xs: 'auto', md: 0 }}
              >
                <Typography component="h2" fontSize={24} lineHeight={1.2}>
                  {titre}
                </Typography>
                <Typography fontSize={15} fontWeight={600}>
                  {outils.length} outils
                </Typography>
              </Box>
              <Box
                sx={{
                  position: { xs: 'relative', md: 'absolute' },
                  right: { md: 16 },
                  top: { md: 20 },
                  display: 'flex',
                  p: 0.75,
                  borderRadius: '50%',
                  color: ouvert ? degrade[1] : '#fff',
                  bgcolor: ouvert ? '#fff' : 'rgba(255,255,255,.2)',
                  transform: ouvert ? 'rotate(180deg)' : 'none',
                  transition: 'transform .25s'
                }}
              >
                <Icon icon="mdi:chevron-down" fontSize={28} />
              </Box>
            </ButtonBase>
            {ouvert && (
              <Box
                component="section"
                id={`outils-${type}`}
                aria-labelledby={`menu-${type}`}
                sx={{
                  gridColumn: '1 / -1',
                  order: { md: 1 },
                  mb: 1,
                  animation: 'deplier .28s ease-out',
                  '@keyframes deplier': {
                    from: { opacity: 0, transform: 'translateY(-10px)' }
                  },
                  '@media (prefers-reduced-motion: reduce)': {
                    animation: 'none'
                  }
                }}
              >
                <Grille outils={outils} onFavoris={onFavoris} />
              </Box>
            )}
          </Fragment>
        );
      })}
    </Box>
  );
}
