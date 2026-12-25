import { useEffect } from 'react';

/** Garde l'écran allumé : un téléphone en veille interrompt les calculs */
export function useEcranAllume(actif: boolean) {
  useEffect(() => {
    if (!actif) return;
    let verrou: WakeLockSentinel | undefined;
    let fini = false;
    const garder = async () => {
      if (document.visibilityState !== 'visible') return;
      const v = await navigator.wakeLock?.request('screen').catch(() => {});
      if (fini) v?.release();
      else if (v) verrou = v;
    };
    garder();
    document.addEventListener('visibilitychange', garder);
    return () => {
      fini = true;
      document.removeEventListener('visibilitychange', garder);
      verrou?.release();
    };
  }, [actif]);
}
