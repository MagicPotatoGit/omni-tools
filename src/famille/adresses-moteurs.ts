const moteurs = new URL('/famille/moteurs/', window.location.origin).href;

/** Lecture de texte (tesseract.js), voir moteurs.ts */
export const moteurTexte = {
  workerPath: `${moteurs}texte/worker.min.js`,
  corePath: `${moteurs}texte`,
  langPath: `${moteurs}texte`
};

/** Détourage (@imgly/background-removal), voir moteurs.ts */
export const adresseDetourage = `${moteurs}detourage/`;
