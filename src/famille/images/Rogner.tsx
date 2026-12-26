import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import CopyIcon from '@mui/icons-material/ContentCopy';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import InputHeader from '@components/InputHeader';
import ToolContent from '@components/ToolContent';
import ToolImageInput from '@components/input/ToolImageInput';
import type { ToolComponentProps } from '@tools/defineTool';
import { globalInputHeight } from '../../config/uiConfig';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import Attente from '../Attente';
import BoutonChanger from '../BoutonChanger';
import CasePixels from '../CasePixels';
import Pastilles from '../Pastilles';
import PiedResultat from '../PiedResultat';
import Poids from '../Poids';
import { estCopiable, imageACopier } from '../copier';
import { telecharger } from '../fichiers';
import { styleBouton, styleRangee } from '../styles';
import { contenir, depuisEcran, enCarre, versEcran, type Zone } from './cadre';
import { dessinerFichier, ouvrir, Refus, type Photo } from './toile';

type Forme = 'rectangle' | 'cercle';

const IMAGES = ['image/*'];
const AUCUN = {};
/** Plus grand côté de la copie réduite : assez pour l'écran, léger à dessiner */
const REDUIT = 1600;
/** Temps sans bouger avant de créer le vrai fichier */
const PAUSE = 300;
const CASES: [keyof Zone, string][] = [
  ['x', 'Depuis la gauche'],
  ['y', 'Depuis le haut'],
  ['width', 'Largeur'],
  ['height', 'Hauteur']
];

/** Dessine une partie de l'image, dans un ovale s'il le faut */
function poser(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  z: Zone,
  largeur: number,
  hauteur: number,
  ovale: boolean
) {
  if (ovale) {
    ctx.beginPath();
    ctx.ellipse(
      largeur / 2,
      hauteur / 2,
      largeur / 2,
      hauteur / 2,
      0,
      0,
      Math.PI * 2
    );
    ctx.clip();
  }
  ctx.drawImage(image, z.x, z.y, z.width, z.height, 0, 0, largeur, hauteur);
}

/**
 * Page « Recadrer une image ». Chez l'auteur, la photo entière est relue et
 * réenregistrée à chaque réglage : trop lent sur un téléphone. Ici, elle est
 * ouverte une fois ; l'aperçu suit le doigt à partir d'une copie réduite.
 */
export default function Rogner({ title }: ToolComponentProps) {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [source, setSource] = useState<File | null>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [zone, setZone] = useState<Zone>({ x: 0, y: 0, width: 1, height: 1 });
  const [forme, setForme] = useState<Forme>('rectangle');
  /** Vide tant que le fichier ne correspond pas au cadre affiché */
  const [resultat, setResultat] = useState<File | null>(null);
  const [erreur, setErreur] = useState('');
  const reduite = useRef<HTMLCanvasElement>(null);
  const apercu = useRef<HTMLCanvasElement>(null);
  const cadreApercu = useRef<HTMLDivElement>(null);
  const ovale = forme === 'cercle';

  const changer = useCallback((fichier: File | null) => {
    setPhoto(null);
    setResultat(null);
    setErreur('');
    setForme('rectangle');
    setSource(fichier);
  }, []);

  // Un seul décodage par fichier, rendu dès qu'il ne sert plus
  useEffect(() => {
    if (!source) return;
    let parti = false;
    let ouverte: Photo | undefined;
    ouvrir(source).then(
      (p) => {
        if (parti) return p.fermer();
        ouverte = p;
        const { largeur: l, hauteur: h } = p;
        setZone(
          contenir({ x: l / 4, y: h / 4, width: l / 2, height: h / 2 }, l, h)
        );
        setPhoto(p);
      },
      () => {
        if (parti) return;
        showSnackBar(
          "Cette image ne s'ouvre pas dans ce navigateur. Si c'est une photo d'iPhone (HEIC), passez-la d'abord dans « Convertir des images en JPG ».",
          'error'
        );
        changer(null);
      }
    );
    return () => {
      parti = true;
      ouverte?.fermer();
    };
  }, [source, showSnackBar, changer]);

  // Coller une autre image, comme sur la page vide
  useEffect(() => {
    if (!source) return;
    const coller = (e: ClipboardEvent) => {
      const image = [...(e.clipboardData?.files ?? [])].find((f) =>
        f.type.startsWith('image/')
      );
      if (image) changer(image);
    };
    window.addEventListener('paste', coller);
    return () => window.removeEventListener('paste', coller);
  }, [source, changer]);

  useLayoutEffect(() => {
    const toile = reduite.current;
    if (!photo || !toile) return;
    const { image, largeur, hauteur } = photo;
    const echelle = Math.min(1, REDUIT / Math.max(largeur, hauteur));
    toile.width = Math.max(1, Math.round(largeur * echelle));
    toile.height = Math.max(1, Math.round(hauteur * echelle));
    toile.getContext('2d')?.drawImage(image, 0, 0, toile.width, toile.height);
    return () => {
      toile.width = toile.height = 0;
    };
  }, [photo]);

  /** Aperçu à la taille de l'écran ; aucun fichier n'est créé */
  const montrer = useCallback(
    (image: HTMLCanvasElement, z: Zone, taille: Zone, arrondi: boolean) => {
      const toile = apercu.current;
      const cadre = cadreApercu.current;
      if (!toile || !cadre || !image.width) return;
      const echelle = Math.min(
        1,
        cadre.clientWidth / taille.width,
        cadre.clientHeight / taille.height
      );
      const [l, h] = [taille.width * echelle, taille.height * echelle];
      const finesse = Math.min(3, window.devicePixelRatio || 1);
      toile.style.width = `${l}px`;
      toile.style.height = `${h}px`;
      // Changer la taille efface aussi la toile
      toile.width = Math.max(1, Math.round(l * finesse));
      toile.height = Math.max(1, Math.round(h * finesse));
      const ctx = toile.getContext('2d');
      if (ctx) poser(ctx, image, z, toile.width, toile.height, arrondi);
    },
    []
  );

  useLayoutEffect(() => {
    if (!photo) return;
    const dessiner = () => {
      const copie = reduite.current;
      if (!copie) return;
      const [rx, ry] = [
        copie.width / photo.largeur,
        copie.height / photo.hauteur
      ];
      montrer(
        copie,
        {
          x: zone.x * rx,
          y: zone.y * ry,
          width: zone.width * rx,
          height: zone.height * ry
        },
        zone,
        ovale
      );
    };
    dessiner();
    window.addEventListener('resize', dessiner);
    return () => window.removeEventListener('resize', dessiner);
  }, [photo, zone, ovale, montrer]);

  // Le vrai fichier, une fois le cadre immobile
  useEffect(() => {
    if (!photo || !source) return;
    let perime = false;
    const attente = setTimeout(async () => {
      try {
        const fichier = await dessinerFichier(
          source,
          [zone.width, zone.height],
          (ctx) =>
            poser(ctx, photo.image, zone, zone.width, zone.height, ovale),
          {
            // Seul le PNG garde un tour transparent
            type: ovale ? 'image/png' : source.type,
            trop: 'Ce morceau est trop grand pour cet appareil. Réduisez le cadre, ou faites-le sur un ordinateur.',
            // La copie réduite est floue de près : l'aperçu final est net
            ensuite: (toile) => {
              if (!perime)
                montrer(
                  toile,
                  { x: 0, y: 0, width: toile.width, height: toile.height },
                  zone,
                  false
                );
            }
          }
        );
        if (!perime) setResultat(fichier);
      } catch (e) {
        if (perime) return;
        console.warn('Recadrage impossible', e);
        setErreur(
          e instanceof Refus
            ? e.message
            : "L'image n'a pas pu être recadrée. Réduisez le cadre et réessayez."
        );
      }
    }, PAUSE);
    return () => {
      perime = true;
      clearTimeout(attente);
    };
  }, [photo, source, zone, ovale, montrer]);

  const placer = (z: Zone) => {
    if (!photo) return;
    const n = contenir(z, photo.largeur, photo.hauteur);
    if (CASES.every(([c]) => n[c] === zone[c])) return;
    setResultat(null);
    setErreur('');
    setZone(n);
  };

  const choisirForme = (f: Forme) => {
    if (f === forme) return;
    setResultat(null);
    setErreur('');
    setForme(f);
    if (f === 'cercle') setZone(enCarre(zone));
  };

  const copier = (fichier: File) => {
    navigator.clipboard.write([imageACopier(fichier)]).then(
      () => showSnackBar('Image copiée', 'success'),
      () =>
        showSnackBar(
          "La copie n'a pas marché. Utilisez plutôt Télécharger.",
          'error'
        )
    );
  };

  const entree = !source ? (
    <ToolImageInput
      value={null}
      onChange={changer}
      accept={IMAGES}
      title="Image de départ"
    />
  ) : (
    <Box
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const image = e.dataTransfer.files[0];
        if (image?.type.startsWith('image/')) changer(image);
      }}
    >
      <InputHeader title="Image de départ" />
      <Box
        sx={{
          minHeight: globalInputHeight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          // Les bords du cadre restent faciles à attraper
          px: 1.5,
          '& .ReactCrop': {
            '--rc-drag-handle-size': '18px',
            '--rc-drag-handle-mobile-size': '30px',
            '--rc-drag-handle-bg-colour': '#9C4480',
            '--rc-border-color': '#fff',
            touchAction: 'none',
            maxWidth: '100%'
          },
          '& canvas': {
            display: 'block',
            maxWidth: '100%',
            maxHeight: `max(${globalInputHeight}px, 50vh)`
          }
        }}
      >
        {photo ? (
          <ReactCrop
            crop={versEcran(zone, photo.largeur, photo.hauteur)}
            onChange={(_, c) =>
              placer(depuisEcran(c, photo.largeur, photo.hauteur))
            }
            circularCrop={ovale}
            keepSelection
            minWidth={20}
            minHeight={20}
            ariaLabels={{
              cropArea: 'Cadre : flèches du clavier pour le déplacer',
              nwDragHandle: 'Coin en haut à gauche',
              nDragHandle: 'Bord du haut',
              neDragHandle: 'Coin en haut à droite',
              eDragHandle: 'Bord de droite',
              seDragHandle: 'Coin en bas à droite',
              sDragHandle: 'Bord du bas',
              swDragHandle: 'Coin en bas à gauche',
              wDragHandle: 'Bord de gauche'
            }}
          >
            <canvas ref={reduite} role="img" aria-label="Image de départ" />
          </ReactCrop>
        ) : (
          <CircularProgress aria-label="Ouverture de l'image" />
        )}
      </Box>
      <Box sx={styleRangee}>
        <BoutonChanger accept={IMAGES} onFichier={changer} />
        {estCopiable(source) && (
          <Button
            variant="outlined"
            onClick={() => copier(source)}
            startIcon={<CopyIcon />}
            sx={styleBouton}
          >
            Copier
          </Button>
        )}
        <Button
          color="error"
          onClick={() => changer(null)}
          startIcon={<ClearIcon />}
          sx={styleBouton}
        >
          Effacer
        </Button>
      </Box>
    </Box>
  );

  const sortie = (
    <Box>
      <InputHeader title="Image recadrée" />
      <Box
        ref={cadreApercu}
        sx={{
          height: photo
            ? globalInputHeight
            : { xs: 110, md: globalInputHeight },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderRadius: 2,
          bgcolor: 'background.paper'
        }}
      >
        {photo ? (
          <canvas ref={apercu} role="img" aria-label="Aperçu du recadrage" />
        ) : (
          <Attente />
        )}
      </Box>
      <PiedResultat
        disabled={!resultat}
        handleDownload={() => resultat && telecharger(resultat)}
        handleCopy={() => resultat && copier(resultat)}
        // Le bouton Partager garde sa place pendant la préparation
        fichiers={photo && source ? [resultat ?? source] : []}
      />
      {resultat ? (
        <Poids avant={source} apres={resultat} />
      ) : (
        photo && (
          <Typography role="status" mt={1}>
            {erreur || 'Préparation du fichier…'}
          </Typography>
        )
      )}
    </Box>
  );

  return (
    <ToolContent
      title={title}
      initialValues={AUCUN}
      compute={() => {}}
      inputComponent={entree}
      resultComponent={sortie}
      getGroups={() => [
        {
          title: 'Forme',
          component: (
            <Pastilles
              nom="Forme"
              valeur={forme}
              options={[
                ['rectangle', 'Rectangle', "Garder un rectangle de l'image."],
                [
                  'cercle',
                  'Cercle',
                  "Garder un rond, ou un ovale en étirant le cadre. L'image sort en PNG, avec un tour transparent."
                ]
              ]}
              disabled={!photo}
              onChange={choisirForme}
            />
          )
        },
        {
          title: 'Position et taille, en pixels',
          component: photo ? (
            <>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '140px 140px',
                  gap: 2
                }}
              >
                {CASES.map(([champ, nom]) => (
                  <CasePixels
                    key={champ}
                    nom={nom}
                    valeur={zone[champ]}
                    onChange={(v) => v && placer({ ...zone, [champ]: +v })}
                  />
                ))}
              </Box>
              <Typography fontSize={13.5} color="text.secondary" mt={1}>
                Image de départ : {photo.largeur} × {photo.hauteur} pixels.
              </Typography>
            </>
          ) : (
            <Typography fontSize={13.5} color="text.secondary">
              Choisissez une image pour régler le cadre.
            </Typography>
          )
        }
      ]}
      toolInfo={{
        title: 'À quoi sert cet outil ?',
        description:
          "Cet outil garde seulement une partie de l'image. Déplacez le cadre directement sur l'image, ou saisissez sa position et sa taille."
      }}
    />
  );
}
