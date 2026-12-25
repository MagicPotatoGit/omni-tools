import { useRef } from 'react';
import { Button } from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { styleBouton } from './styles';

/** « Changer » : choisir un autre fichier, comme sous les autres outils */
export default function BoutonChanger({
  accept,
  onFichier
}: {
  accept: string[];
  onFichier: (fichier: File) => void;
}) {
  const champ = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        variant="outlined"
        onClick={() => champ.current?.click()}
        startIcon={<FolderOpenIcon />}
        sx={styleBouton}
      >
        Changer
      </Button>
      <input
        ref={champ}
        type="file"
        hidden
        accept={accept.join(',')}
        onChange={(e) => {
          const fichier = e.target.files?.[0];
          // Permet de reprendre le même fichier
          e.target.value = '';
          if (fichier) onFichier(fichier);
        }}
      />
    </>
  );
}
