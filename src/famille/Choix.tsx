import { Box, ButtonBase } from '@mui/material';
import { Icon } from '@iconify/react';

/**
 * Remplace les boutons radio de l'auteur par des pastilles côte à côte.
 * `display: contents` les pose directement dans le bloc de réglages, que
 * `styleReglages` transforme en rangée ; l'explication du choix retenu suit.
 */
export default function Choix({
  title,
  description,
  checked,
  disabled,
  detail,
  onClick
}: {
  title: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  /** Seconde ligne, dans la pastille */
  detail?: string;
  onClick: () => void;
}) {
  return (
    <Box data-choix sx={{ display: 'contents' }}>
      <ButtonBase
        role="radio"
        aria-checked={checked}
        disabled={disabled}
        onClick={onClick}
        sx={{
          minHeight: 48,
          px: 2.25,
          gap: 0.75,
          borderRadius: '24px',
          fontSize: 15,
          fontWeight: 600,
          textAlign: 'left',
          color: checked ? '#fff' : 'text.primary',
          bgcolor: checked ? 'primary.dark' : 'action.hover',
          transition: 'background-color .15s',
          '&.Mui-disabled': { opacity: 0.6 },
          '&.Mui-focusVisible': { outline: '3px solid', outlineOffset: 2 }
        }}
      >
        {checked && <Icon icon="mdi:check" fontSize={19} />}
        {detail ? (
          <Box sx={{ py: 0.75 }}>
            {title}
            <Box
              component="span"
              sx={{
                display: 'block',
                fontSize: 13,
                fontWeight: 400,
                whiteSpace: 'pre-line'
              }}
            >
              {detail}
            </Box>
          </Box>
        ) : (
          title
        )}
      </ButtonBase>
      {checked && description && (
        <Box
          component="span"
          sx={{
            order: 1,
            width: '100%',
            fontSize: 13.5,
            color: 'text.secondary'
          }}
        >
          {description}
        </Box>
      )}
    </Box>
  );
}

/** Bloc de réglages : les pastilles à la suite, le reste dessous */
export const styleReglages = {
  '& :has(> [data-choix])': {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
    '& > *:not([data-choix])': { order: 2, width: '100%', mt: 0.5 },
    // Le titre du groupe reste au-dessus
    '& > h2:not([data-choix])': { order: -1, mt: 0, mb: 0.5 }
  }
} as const;
