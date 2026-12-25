import type { ComponentProps } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useFormikContext } from 'formik';
import type ToolExamples from 'components/examples/ToolExamples';

const uneLigne = {
  width: '100%',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis'
} as const;

/** Exemples : une petite carte à toucher, qui remplit l'outil */
export default function Exemples({
  exampleCards,
  setInput
}: ComponentProps<typeof ToolExamples>) {
  const { setValues } = useFormikContext();
  return (
    <Box id="examples" mt={4}>
      <Typography component="h2" fontSize={21} mb={1.5}>
        Essayez un exemple
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: 1.25,
          gridTemplateColumns:
            'repeat(auto-fill, minmax(min(100%, 250px), 1fr))'
        }}
      >
        {exampleCards.map((exemple) => (
          <ButtonBase
            key={exemple.title}
            onClick={() => {
              setInput?.(exemple.sampleText);
              setValues(exemple.sampleOptions as object);
              document
                .getElementById('tool')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
            sx={{
              display: 'block',
              px: 2.5,
              py: 2,
              borderRadius: '24px',
              textAlign: 'left',
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'background.hover' },
              '&.Mui-focusVisible': { outline: '3px solid', outlineOffset: 2 }
            }}
          >
            <Typography fontWeight={700} sx={uneLigne}>
              {exemple.title}
            </Typography>
            <Typography fontSize={14} color="text.secondary">
              {exemple.description}
            </Typography>
          </ButtonBase>
        ))}
      </Box>
    </Box>
  );
}
