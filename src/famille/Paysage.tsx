import { Box } from '@mui/material';

const COLLINES = [
  'M0 150 L70 84 L112 118 L178 52 L236 112 L282 82 L400 160 V200 H0Z',
  'M0 158 Q90 96 180 142 T400 118 V200 H0Z',
  'M0 180 Q120 132 240 170 T400 156 V200 H0Z'
];

/** Collines en transparence, au bas d'un bloc coloré */
export function Collines({ hauteur = '100%' }: { hauteur?: string }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 400 200"
      preserveAspectRatio="none"
      aria-hidden
      sx={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100%',
        height: hauteur
      }}
    >
      {COLLINES.map((d, i) => (
        <path key={d} d={d} fill="#1D1B42" opacity={0.1 + i * 0.05} />
      ))}
    </Box>
  );
}

/** Collines et soleil en transparence, au fond d'un bandeau coloré */
export default function Paysage({ soleil = 30 }: { soleil?: number }) {
  return (
    <>
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          right: `${soleil}%`,
          top: '20%',
          width: 52,
          height: 52,
          borderRadius: '50%',
          bgcolor: 'rgba(255,217,184,.34)',
          boxShadow: '0 0 0 14px rgba(255,217,184,.1)'
        }}
      />
      <Collines />
    </>
  );
}

/** Grand paysage de l'accueil : couchant en clair, nuit tombante en sombre */
export function GrandPaysage({ sombre }: { sombre: boolean }) {
  const [haut, milieu, bas, soleil] = sombre
    ? ['#1C2142', '#4A3568', '#B5566A', '#FFE3C2']
    : ['#F9C9A8', '#F2A58F', '#D97F95', '#FFF0DC'];
  const monts = sombre
    ? ['#6B4577', '#453863', '#2B2A4F']
    : ['#B96C8E', '#80568A', '#51447A'];
  return (
    <Box
      component="svg"
      viewBox="0 0 800 300"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={haut} />
          <stop offset=".55" stopColor={milieu} />
          <stop offset="1" stopColor={bas} />
        </linearGradient>
      </defs>
      <rect width="800" height="300" fill="url(#ciel)" />
      <circle cx="505" cy="170" r="70" fill={soleil} opacity=".16" />
      <circle cx="505" cy="170" r="44" fill={soleil} opacity=".9" />
      <path
        d="M0 244 L120 212 L200 232 L330 186 L420 218 L520 164 L640 218 L720 184 L800 220 V300 H0Z"
        fill={monts[0]}
        opacity=".75"
      />
      <path
        d="M0 252 Q160 196 320 240 T620 226 T800 246 V300 H0Z"
        fill={monts[1]}
      />
      <path d="M0 278 Q200 236 420 272 T800 262 V300 H0Z" fill={monts[2]} />
    </Box>
  );
}
