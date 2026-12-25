/**
 * Textes anglais écrits directement dans le code de l'auteur.
 * Le plugin ../plugin.ts les remplace pendant la compilation : ses fichiers
 * ne sont pas modifiés. Si un texte n'est plus trouvé après une mise à jour,
 * la compilation et le test s'arrêtent en le signalant.
 *
 * `textes` : contenu exact d'une chaîne ('…', "…" ou `…`) → français.
 * `code`   : morceau de code exact → nouveau code.
 */
export interface Remplacements {
  textes?: Record<string, string>;
  code?: [avant: string, apres: string][];
  /** Remplace la constante exampleCards entière */
  exemples?: string;
}

const formats = "Ce fichier n'est pas un PDF";
const o = 'src/pages/tools/';

export const EN_DUR: Record<string, Remplacements> = {
  'src/pages/tools/pdf/editor/meta.ts': {
    code: [["import('./index')", "import('../../../../famille/EditeurPdf')"]]
  },
  'src/pages/tools/converters/audio-converter/meta.ts': {
    code: [
      ["import('./index')", "import('../../../../famille/convertir-audio')"]
    ]
  },
  'src/pages/tools/converters/video-to-gif/meta.ts': {
    code: [["import('./index')", "import('../../../../famille/video-en-gif')"]]
  },
  'src/pages/tools/video/trim/meta.ts': {
    code: [
      ["import('./index')", "import('../../../../famille/decouper-video')"]
    ]
  },
  'src/pages/tools/audio/extract-audio/meta.ts': {
    code: [
      [
        "import('./index')",
        "import('../../../../famille/convertir-audio/Extraire')"
      ]
    ]
  },
  'src/pages/tools/audio/change-speed/meta.ts': {
    code: [
      [
        "import('./index')",
        "import('../../../../famille/convertir-audio/Vitesse')"
      ]
    ]
  },
  'src/pages/tools/video/gif/images-to-gif/meta.ts': {
    code: [
      ["import('./index')", "import('../../../../../famille/images-en-gif')"]
    ]
  },
  'src/pages/tools/image/generic/resize/meta.ts': {
    code: [
      [
        "import('./index')",
        "import('../../../../../famille/images/Redimensionner')"
      ]
    ]
  },
  'src/pages/tools/converters/convert-to-jpg/meta.ts': {
    code: [
      ["import('./index')", "import('../../../../famille/images/ConvertirJpg')"]
    ]
  },
  'src/pages/tools/audio/trim/meta.ts': {
    code: [
      ["import('./index')", "import('../../../../famille/decouper-audio')"]
    ]
  },
  'src/pages/tools/video/crop-video/meta.ts': {
    code: [["import('./index')", "import('../../../../famille/RecadrerVideo')"]]
  },
  'src/components/InputHeader.tsx': {
    code: [
      [
        "mb={1} fontSize={30} color={'primary'}",
        'component="h2" mb={1.5} fontSize={16} fontWeight={700} color="text.secondary"'
      ]
    ]
  },
  'src/components/input/ToolMultipleVideoInput.tsx': {
    code: [
      [
        "import InputFooter from './InputFooter';",
        "import InputFooter from '../../famille/PiedEntree';\nimport ZoneFichier from '../../famille/ZoneFichier';"
      ],
      ["bgcolor: 'background.paper'", "bgcolor: 'action.hover'"],
      [
        '                  border: 1,\n                  borderRadius: 1,',
        "                  bgcolor: 'background.paper',\n                  borderRadius: '16px',"
      ],
      [
        "          boxShadow: '5',",
        '          boxShadow: value?.length ? 1 : 0,'
      ],
      [
        "borderColor: isDragging ? 'primary.main' : undefined",
        "borderColor: isDragging ? 'primary.main' : 'transparent'"
      ],
      [
        'borderWidth: isDragging ? 2 : undefined',
        'borderWidth: value?.length && !isDragging ? 0 : 2'
      ],
      [
        "borderStyle: isDragging ? 'dashed' : undefined",
        "borderStyle: 'dashed'"
      ],
      [
        '          ) : isDragging ? (\n            <Typography variant="body2" color="primary">\n              {t(\'toolMultipleInput.dropFilesHere\')}\n            </Typography>\n          ) : (\n            <Typography\n              variant="body2"\n              color="text.secondary"\n              align="center"\n              sx={{ px: 2 }}\n            >\n              {t(\'toolMultipleInput.selectFilesDescription\')}\n            </Typography>\n          )}',
        '          ) : (\n            <ZoneFichier type={type} accept={accept} plusieurs survol={isDragging} onChoisir={handleImportClick} onImage={(image) => addFiles([image])} />\n          )}'
      ],
      [
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} />',
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} vide={!value?.length} accept={accept} onImage={(image) => addFiles([image])} />'
      ]
    ]
  },
  'src/components/input/ToolMultiplePdfInput.tsx': {
    code: [
      [
        "import InputFooter from './InputFooter';",
        "import InputFooter from '../../famille/PiedEntree';\nimport ZoneFichier from '../../famille/ZoneFichier';"
      ],
      ["bgcolor: 'background.paper'", "bgcolor: 'action.hover'"],
      [
        '                  border: 1,\n                  borderRadius: 1,',
        "                  bgcolor: 'background.paper',\n                  borderRadius: '16px',"
      ],
      [
        "          boxShadow: '5',",
        '          boxShadow: value?.length ? 1 : 0,'
      ],
      [
        "borderColor: isDragging ? 'primary.main' : undefined",
        "borderColor: isDragging ? 'primary.main' : 'transparent'"
      ],
      [
        'borderWidth: isDragging ? 2 : undefined',
        'borderWidth: value?.length && !isDragging ? 0 : 2'
      ],
      [
        "borderStyle: isDragging ? 'dashed' : undefined",
        "borderStyle: 'dashed'"
      ],
      [
        '          ) : isDragging ? (\n            <Typography variant="body2" color="primary">\n              {t(\'toolMultipleInput.dropFilesHere\')}\n            </Typography>\n          ) : (\n            <Typography\n              variant="body2"\n              color="text.secondary"\n              align="center"\n              sx={{ px: 2 }}\n            >\n              {t(\'toolMultipleInput.selectFilesDescription\')}\n            </Typography>\n          )}',
        '          ) : (\n            <ZoneFichier type={type} accept={accept} plusieurs survol={isDragging} onChoisir={handleImportClick} onImage={(image) => addFiles([image])} />\n          )}'
      ],
      [
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} />',
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} vide={!value?.length} accept={accept} onImage={(image) => addFiles([image])} />'
      ]
    ]
  },
  'src/components/input/ToolMultipleAudioInput.tsx': {
    code: [
      [
        "import InputFooter from './InputFooter';",
        "import InputFooter from '../../famille/PiedEntree';\nimport ZoneFichier from '../../famille/ZoneFichier';"
      ],
      ["bgcolor: 'background.paper'", "bgcolor: 'action.hover'"],
      [
        '                  border: 1,\n                  borderRadius: 1,',
        "                  bgcolor: 'background.paper',\n                  borderRadius: '16px',"
      ],
      [
        "          boxShadow: '5',",
        '          boxShadow: value?.length ? 1 : 0,'
      ],
      [
        "borderColor: isDragging ? 'primary.main' : undefined",
        "borderColor: isDragging ? 'primary.main' : 'transparent'"
      ],
      [
        'borderWidth: isDragging ? 2 : undefined',
        'borderWidth: value?.length && !isDragging ? 0 : 2'
      ],
      [
        "borderStyle: isDragging ? 'dashed' : undefined",
        "borderStyle: 'dashed'"
      ],
      [
        '          ) : isDragging ? (\n            <Typography variant="body2" color="primary">\n              {t(\'toolMultipleInput.dropFilesHere\')}\n            </Typography>\n          ) : (\n            <Typography\n              variant="body2"\n              color="text.secondary"\n              align="center"\n              sx={{ px: 2 }}\n            >\n              {t(\'toolMultipleInput.selectFilesDescription\')}\n            </Typography>\n          )}',
        '          ) : (\n            <ZoneFichier type={type} accept={accept} plusieurs survol={isDragging} onChoisir={handleImportClick} onImage={(image) => addFiles([image])} />\n          )}'
      ],
      [
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} />',
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} vide={!value?.length} accept={accept} onImage={(image) => addFiles([image])} />'
      ]
    ]
  },
  'src/components/input/ToolMultipleImageInput.tsx': {
    code: [
      [
        "import InputFooter from './InputFooter';",
        "import InputFooter from '../../famille/PiedEntree';\nimport ZoneFichier from '../../famille/ZoneFichier';"
      ],
      ["bgcolor: 'background.paper'", "bgcolor: 'action.hover'"],
      [
        '                  border: 1,\n                  borderRadius: 1,',
        "                  bgcolor: value.length > 1 ? 'background.paper' : undefined,\n                  borderRadius: '16px',"
      ],
      // Une seule image : on la montre en grand et entière
      [
        "                  width: '120px',",
        "                  width: value.length > 1 ? '120px' : 'calc(100% - 16px)',\n                  height: value.length > 1 ? undefined : 'calc(100% - 16px)',"
      ],
      [
        "                      height: '80px',\n                      objectFit: 'cover',",
        "                      height: value.length > 1 ? '80px' : 0,\n                      flexGrow: value.length > 1 ? 0 : 1,\n                      objectFit: 'contain',"
      ],
      [
        '<Typography variant="caption">\n                    {fileNameTruncate(file.file.name)}',
        '<Typography variant="caption" noWrap>\n                    {value.length > 1 ? fileNameTruncate(file.file.name) : file.file.name}'
      ],
      [
        "sx={{ cursor: 'pointer' }}\n                    onClick={() => handleRemove(index)}",
        "component=\"button\" aria-label={`Retirer ${file.file.name}`} sx={{ cursor: 'pointer', border: 0, bgcolor: 'transparent', color: 'inherit', font: 'inherit', minWidth: 36, minHeight: 36, m: -1 }}\n                    onClick={() => handleRemove(index)}"
      ],
      [
        "          boxShadow: '5',",
        '          boxShadow: value?.length ? 1 : 0,'
      ],
      [
        'borderColor: isDragging ? theme.palette.primary.main : undefined',
        "borderColor: isDragging ? 'primary.main' : 'transparent'"
      ],
      [
        'borderWidth: isDragging ? 2 : 1',
        'borderWidth: value?.length && !isDragging ? 0 : 2'
      ],
      ["borderStyle: isDragging ? 'dashed' : 'solid'", "borderStyle: 'dashed'"],
      [
        '          ) : isDragging ? (\n            <Typography variant="body2" color="primary">\n              {t(\'toolMultipleInput.dropFilesHere\')}\n            </Typography>\n          ) : (\n            <Typography\n              variant="body2"\n              color="text.secondary"\n              align="center"\n              sx={{ px: 2 }}\n            >\n              {t(\'toolMultipleInput.selectFilesDescription\')}\n            </Typography>\n          )}',
        '          ) : (\n            <ZoneFichier type={type} accept={accept} plusieurs survol={isDragging} onChoisir={handleImportClick} onImage={(image) => addFiles([image])} />\n          )}'
      ],
      [
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} />',
        '<InputFooter handleImport={handleImportClick} handleClear={handleClear} vide={!value?.length} accept={accept} onImage={(image) => addFiles([image])} />'
      ]
    ]
  },
  'src/components/ToolInfo.tsx': {
    code: [
      [
        "mb={2} fontSize={30} color={'primary'}",
        'component="h2" mb={1} fontSize={20} fontWeight={700}'
      ],
      ['fontSize={20}>{description}', 'color="text.secondary">{description}']
    ]
  },
  'src/components/ToolContent.tsx': {
    code: [
      [
        "import ToolInputAndResult from '@components/ToolInputAndResult';",
        "import ToolInputAndResult from '../famille/Panneaux';"
      ],
      [
        'import ToolExamples, {\n  CardExampleType\n} from',
        "import ToolExamples from '../famille/Exemples';\nimport { CardExampleType } from"
      ],
      [
        '                  <Separator backgroundColor="#5581b5" margin="50px" />\n',
        ''
      ]
    ]
  },

  'src/components/options/ToolOptions.tsx': {
    code: [
      [
        '        borderRadius: 2,\n        padding: 2,',
        "        borderRadius: { xs: '28px', md: '36px' },\n        padding: { xs: 2.25, md: 3.5 },\n        ...styleReglages,"
      ],
      [
        'import ToolOptionGroups, {',
        "import { styleReglages } from '../../famille/Choix';\nimport ToolOptionGroups, {"
      ],
      // Chaque groupe a déjà son titre
      [
        "<Stack direction={'row'} spacing={1} alignItems={'center'}>",
        "<Stack sx={{ display: 'none' }}>"
      ],
      ['<Box mt={2}>', '<Box>'],
      ['        <SettingsIcon />\n', ''],
      // Cet espacement décalait les réglages vers la droite
      ["<Stack direction={'row'} spacing={2}>", "<Stack direction={'row'}>"]
    ]
  },
  'src/components/options/ToolOptionGroups.tsx': {
    code: [
      ['fontSize={22}', 'component="h2" fontSize={18} fontWeight={700}'],
      // Un ou deux groupes prennent toute la largeur
      [
        'md={vertical ? 12 : 4}',
        'md={vertical || groups.length === 1 ? 12 : groups.length === 2 ? 6 : 4}'
      ]
    ]
  },
  'src/components/options/CheckboxWithDesc.tsx': {
    code: [
      ['Checkbox, FormControlLabel', 'FormControlLabel, Switch'],
      ['<Checkbox\n', '<Switch\n'],
      ['fontSize={12} mt={1}', 'fontSize={13} color="text.secondary" mt={0.5}']
    ]
  },
  // Toute la ligne se touche, et le choix retenu est coloré
  'src/components/options/SimpleRadio.tsx': {
    code: [
      [
        'export default SimpleRadio;',
        "export { default } from '../../famille/Choix';"
      ]
    ]
  },

  'src/components/options/TextFieldWithDesc.tsx': {
    code: [['fontSize={12}', 'fontSize={13} color="text.secondary"']]
  },
  'src/components/options/SelectWithDesc.tsx': {
    code: [['fontSize={12}', 'fontSize={13} color="text.secondary"']]
  },
  'src/components/Loading.tsx': { code: [['>Loading<', '>Chargement<']] },
  'src/components/ScrollToTopButton.tsx': {
    textes: { 'Scroll to top': 'Revenir en haut' },
    // Sur téléphone, un appui sur l'onglet affiché remplace ce bouton
    code: [
      ["display: 'flex',", "display: { xs: 'none', md: 'flex' },"],
      [
        "width: '40px',\n        height: '40px'",
        "width: '44px',\n        height: '44px'"
      ]
    ]
  },
  'src/components/ToolLayout.tsx': {
    code: [
      [
        "import ToolHeader from './ToolHeader';",
        "import ToolHeader from '../famille/EnTete';"
      ],
      [
        "import AllTools from './allTools/AllTools';",
        "import AllTools from '../famille/AutresOutils';\nimport Ambiance from '../famille/Ambiance';"
      ],
      // Boutons et réglages prennent la couleur de la catégorie
      [
        "    <Box\n      width={'100%'}",
        "    <Ambiance type={type}><Box\n      width={'100%'}"
      ],
      [
        '      </Box>\n    </Box>\n  );\n}',
        '      </Box>\n    </Box></Ambiance>\n  );\n}'
      ],
      ["sx={{ backgroundColor: 'background.default' }}", 'sx={{}}'],
      [
        "<Box width={'85%'}>",
        "<Box sx={{ width: { xs: '92%', md: '85%' }, maxWidth: 1200 }}>"
      ],
      ['        <Separator backgroundColor="#5581b5" margin="50px" />\n', ''],

      ['${toolTitle} - OmniTools', '${toolTitle} - Les Outils de Coco']
    ]
  },
  'src/components/input/BaseFileInput.tsx': {
    code: [
      [
        "import InputFooter from './InputFooter';",
        "import InputFooter from '../../famille/PiedEntree';\nimport ZoneFichier from '../../famille/ZoneFichier';"
      ],
      ["bgcolor: 'background.paper'", "bgcolor: 'action.hover'"],
      ["          boxShadow: '5',", '          boxShadow: preview ? 1 : 0,'],
      [
        'borderColor: isDragging ? theme.palette.primary.main : undefined',
        "borderColor: isDragging ? 'primary.main' : 'transparent'"
      ],
      ['borderWidth: isDragging ? 2 : 1', 'borderWidth: preview ? 0 : 2'],
      ["borderStyle: isDragging ? 'dashed' : 'solid'", "borderStyle: 'dashed'"],
      // Le damier gris jurait avec le panneau
      [
        "theme.palette.mode === 'dark' ? null : `url(${greyPattern})`",
        "'none'"
      ],
      ['backgroundImage:', 'borderRadius: 2, backgroundImage:'],
      ['              padding: 5,\n', ''],
      [
        "            {isDragging ? (\n              <Typography\n                color={theme.palette.primary.main}\n                variant=\"h6\"\n                align=\"center\"\n              >\n                {t('baseFileInput.dropFileHere', { type })}\n              </Typography>\n            ) : (\n              <Typography\n                color={\n                  theme.palette.mode === 'dark'\n                    ? theme.palette.grey['300']\n                    : theme.palette.grey['600']\n                }\n              >\n                {t('baseFileInput.selectFileDescription', { type })}\n              </Typography>\n            )}",
        '            <ZoneFichier type={type} accept={accept} survol={isDragging} onChoisir={handleImportClick} onImage={onChange} />'
      ],
      [
        '        handleImport={handleImportClick}\n',
        '        handleImport={handleImportClick}\n        vide={!preview}\n'
      ],

      [
        "import { useTranslation } from 'react-i18next';",
        "import { useTranslation } from 'react-i18next';\nimport { estCopiable, imageACopier } from '../../famille/copier';"
      ],
      // La copie ne faisait rien ici : elle attendait une liste de fichiers
      [
        `    if (isArray(value)) {
      const blob = new Blob([value[0]], { type: value[0].type });
      const clipboardItem = new ClipboardItem({ [value[0].type]: blob });`,
        `    const fichier = isArray(value) ? value[0] : value;
    if (estCopiable(fichier)) {
      const clipboardItem = imageACopier(fichier);`
      ],
      [
        'handleCopy={handleCopy}',
        'handleCopy={estCopiable(isArray(value) ? value[0] : value) ? handleCopy : undefined}'
      ],
      [
        "`Invalid file type. Please use ${accept.join(', ')}`",
        "`Ce type de fichier n'est pas accepté. Formats possibles : ${accept.join(', ')}`"
      ],
      [
        "'Input ' + type.charAt(0).toUpperCase() + type.slice(1)",
        "'Fichier de départ'"
      ]
    ]
  },
  'src/components/input/ToolTextInput.tsx': {
    code: [
      [
        "import InputFooter from './InputFooter';",
        "import InputFooter from '../../famille/PiedEntree';\nimport { styleTexte } from '../../famille/styles';"
      ],
      [
        "          '&.MuiTextField-root': {\n            backgroundColor: 'background.paper'\n          }",
        '          ...styleTexte(value)'
      ],
      [
        '<InputFooter handleCopy={handleCopy} handleImport={handleImportClick} />',
        "<InputFooter handleCopy={value ? handleCopy : undefined} handleImport={handleImportClick} onTexte={onChange} handleClear={value ? () => onChange('') : undefined} />"
      ]
    ],
    textes: { 'Input text': 'Texte de départ' }
  },
  'src/components/input/ToolAudioInput.tsx': {
    code: [
      [
        'Drag & drop or import an audio file',
        'Glissez un fichier audio ici, ou choisissez-le ci-dessous'
      ]
    ]
  },
  'src/components/input/ToolVideoInput.tsx': {
    code: [
      ['Start: {', 'Début : {'],
      ['End: {', 'Fin : {']
    ]
  },
  'src/components/input/ToolImageInput.tsx': { textes: { Preview: 'Aperçu' } },
  'src/components/result/ToolFileResult.tsx': {
    textes: { Result: 'Résultat' },
    code: [
      [
        "import ResultFooter from './ResultFooter';",
        "import ResultFooter from '../../famille/PiedResultat';\nimport Attente from '../../famille/Attente';"
      ],
      [
        '          height: globalInputHeight,\n          border: preview ? 0 : 1,',
        '          height: preview || loading ? globalInputHeight : { xs: 110, md: globalInputHeight },\n          border: 0,'
      ],
      ['backgroundImage:', 'borderRadius: 2, backgroundImage:'],
      ["          boxShadow: '5',", '          boxShadow: preview ? 1 : 0,'],
      [
        '          preview && (\n            <Box',
        '          !preview ? <Attente /> : (\n            <Box'
      ],
      [
        '        handleDownload={handleDownload}\n',
        '        handleDownload={handleDownload}\n        fichiers={value ? [value] : []}\n        extension={extension}\n'
      ],

      [
        "import { useTranslation } from 'react-i18next';",
        "import { useTranslation } from 'react-i18next';\nimport { estCopiable, imageACopier } from '../../famille/copier';"
      ],
      [
        `      const blob = new Blob([value], { type: value.type });
      const clipboardItem = new ClipboardItem({ [value.type]: blob });`,
        '      const clipboardItem = imageACopier(value);'
      ],
      [
        `          fileType === 'video' || fileType === 'audio' || fileType === 'pdf'
`,
        '          !estCopiable(value)\n'
      ],
      [
        'File processed successfully. Click download to save the',
        "C'est prêt. Cliquez sur Télécharger pour enregistrer le"
      ],
      ['result.\n', 'résultat.\n']
    ]
  },
  'src/components/result/ToolTextResult.tsx': {
    code: [
      [
        '<ResultFooter handleCopy',
        '<ResultFooter texte disabled={!value} handleCopy'
      ],
      [
        "import ResultFooter from './ResultFooter';",
        "import ResultFooter from '../../famille/PiedResultat';\nimport { styleTexte } from '../../famille/styles';"
      ],
      [
        "            '&.MuiTextField-root': {\n              backgroundColor: 'background.paper'\n            }",
        '            ...styleTexte(value)'
      ],
      // Un résultat vide se dit, au lieu d'un cadre blanc
      [
        '          fullWidth\n',
        '          fullWidth\n          placeholder="Le résultat s’affichera ici"\n'
      ]
    ],
    textes: { Result: 'Résultat' }
  },
  'src/components/result/ToolMultiFileResult.tsx': {
    textes: {
      Result: 'Résultat',
      'Download All as ZIP': 'Tout télécharger (ZIP)'
    },
    code: [
      [
        "import ResultFooter from './ResultFooter';",
        "import ResultFooter from '../../famille/PiedResultat';\nimport Attente from '../../famille/Attente';"
      ],
      ["          boxShadow: '5',", "          borderColor: 'divider',"],
      [
        '          value.length > 0 &&\n',
        '          value.length === 0 ? <Attente /> :\n'
      ],
      [
        '        disabled={!zipFile}\n',
        '        disabled={!zipFile}\n        fichiers={value}\n'
      ],

      ['`Preview ${idx}`', '`Aperçu ${idx + 1}`'],
      [
        'File ready. Click below to download.',
        'Fichier prêt. Cliquez ci-dessous pour le télécharger.'
      ],
      ['Download {file.name}', 'Télécharger {file.name}']
    ]
  },
  [o + 'number/random-number-generator/service.ts']: {
    textes: {
      'Unable to generate enough unique values within a reasonable number of attempts':
        'Impossible de tirer assez de nombres différents',
      'Please enter valid numbers for min, max, and count':
        'Saisissez des nombres valides',
      'Minimum value must be less than maximum value':
        'Le minimum doit être plus petit que le maximum',
      'Count must be greater than 0': 'Il faut tirer au moins un nombre',
      'Count cannot exceed 10,000':
        'Impossible de tirer plus de 10 000 nombres',
      'Range cannot exceed 1,000,000':
        "L'écart entre le minimum et le maximum ne peut pas dépasser 1 000 000",
      'Count exceeds the number of unique values available in this range':
        'Il n’y a pas assez de nombres différents dans cette plage. Agrandissez-la ou autorisez les doublons.'
    }
  },
  [o + 'number/number-to-words/service.ts']: {
    code: [
      // L'option « and » donne un français faux (« deux cent et trente »)
      ['useAnd: options.useAnd', 'useAnd: false'],
      [
        'if (options.uppercase) result = result.toUpperCase();',
        'result = options.uppercase ? result.toUpperCase() : result.toLowerCase();'
      ]
    ]
  },
  [o + 'number/number-to-words/index.tsx']: {
    code: [
      [
        "import CheckboxWithDesc from '@components/options/CheckboxWithDesc';",
        "import Choix from '../../../../famille/Choix';"
      ],
      // Deux pastilles plutôt qu'un interrupteur
      [
        `              <CheckboxWithDesc
                title={t('numberToWords.options.uppercase')}
                description={t('numberToWords.options.uppercaseDescription')}
                checked={values.uppercase}
                onChange={(value) => updateField('uppercase', value)}
              />
`,
        `              <Choix
                title="Minuscules"
                checked={!values.uppercase}
                onClick={() => updateField('uppercase', false)}
              />
              <Choix
                title="MAJUSCULES"
                description={t('numberToWords.options.uppercaseDescription')}
                checked={values.uppercase}
                onClick={() => updateField('uppercase', true)}
              />
`
      ],
      [
        `              <CheckboxWithDesc
                title={t('numberToWords.options.useAnd')}
                description={t('numberToWords.options.useAndDescription')}
                checked={values.useAnd}
                onChange={(value) => updateField('useAnd', value)}
              />
`,
        ''
      ]
    ],
    exemples: `[
  {
    title: 'Un grand nombre',
    description: 'Écrire 1 234 567 en toutes lettres.',
    sampleText: '1234567',
    sampleResult: 'un million deux cent trente-quatre mille cinq cent soixante-sept',
    sampleOptions: { uppercase: false, useAnd: true }
  },
  {
    title: 'Un nombre à virgule',
    description: 'Utilisez un point pour la virgule.',
    sampleText: '3.14',
    sampleResult: 'trois virgule quatorze',
    sampleOptions: { uppercase: false, useAnd: true }
  },
  {
    title: 'En majuscules, pour un chèque',
    description: 'Les majuscules évitent les confusions.',
    sampleText: '9500',
    sampleResult: 'NEUF MILLE CINQ CENTS',
    sampleOptions: { uppercase: true, useAnd: true }
  },
  {
    title: 'Plusieurs nombres',
    description: 'Un nombre par ligne.',
    sampleText: '42\\n100\\n0\\n-7',
    sampleResult: 'quarante-deux\\ncent\\nzéro\\nmoins sept',
    sampleOptions: { uppercase: false, useAnd: true }
  }
]`
  },
  [o + 'time/time-between-dates/service.ts']: {
    textes: {
      '0 minutes': '0 minute',
      'Invalid timezone format': 'Fuseau horaire non valide',
      'Invalid date or time format': 'Date ou heure non valide',
      'End date must be after start date': 'La fin doit être après le début'
    },
    code: [
      ["label: 'year'", "label: 'an'"],
      ["label: 'month'", "label: 'mois'"],
      ["label: 'day'", "label: 'jour'"],
      ["label: 'hour'", "label: 'heure'"],
      ["label: 'second'", "label: 'seconde'"],
      ["label: 'millisecond'", "label: 'milliseconde'"],
      [
        "${value === 1 ? '' : 's'}",
        "${value === 1 || label.endsWith('s') ? '' : 's'}"
      ]
    ]
  },
  [o + 'time/time-between-dates/index.tsx']: {
    textes: {
      'Start date is required': 'Indiquez la date de début',
      'Start time is required': "Indiquez l'heure de début",
      'End date is required': 'Indiquez la date de fin',
      'End time is required': "Indiquez l'heure de fin",
      'Local Time': 'Heure locale',
      'One Year Difference': "Un an d'écart",
      'Calculate the time between dates that are one year apart':
        'Durée entre deux dates séparées d’un an',
      'Different Timezones': 'Fuseaux horaires différents',
      'Calculate the time difference between New York and London':
        'Décalage entre New York et Londres',
      'Detailed Time Breakdown': 'Durée détaillée',
      'Show a detailed breakdown of a time difference':
        'Durée en jours, heures et minutes',
      '1 year': '1 an',
      '5 hours': '5 heures',
      '2 days, 5 hours, 15 minutes': '2 jours, 5 heures, 15 minutes',
      'Failed to calculate time difference': 'Calcul impossible'
    },
    code: [['`Error: ${', '`Erreur : ${']]
  },
  [o + 'string/statistic/service.ts']: {
    code: [
      ['Text Statistics', 'Statistiques du texte'],
      ['Characters: ', 'Caractères : '],
      ['Words: ', 'Mots : '],
      ['Lines: ', 'Lignes : '],
      ['Sentences: ', 'Phrases : '],
      ['Paragraphs: ', 'Paragraphes : '],
      ['Characters Frequency', 'Fréquence des caractères'],
      ['Words Frequency', 'Fréquence des mots']
    ]
  },
  [o + 'string/statistic/index.tsx']: {
    exemples: `[
  {
    title: 'Statistiques simples',
    description: 'Nombre de mots, de phrases et de caractères.',
    texte: 'La girafe a un très long cou. Pourtant, elle a seulement sept vertèbres cervicales, comme nous !',
    options: {}
  },
  {
    title: 'Avec la fréquence des mots',
    description: 'Pratique pour repérer les répétitions dans une rédaction.',
    texte: 'Le chat dort sur le canapé. Le chien regarde le chat. Le chat ouvre un œil.',
    options: { wordCount: true }
  },
  {
    title: 'Avec la fréquence des caractères',
    description: 'Compter combien de fois chaque lettre apparaît.',
    texte: 'Un chasseur sachant chasser sait chasser sans son chien.',
    options: { characterCount: true }
  }
].map(({ title, description, texte, options }) => {
  const sampleOptions = { ...initialValues, ...options };
  return {
    title,
    description,
    sampleText: texte,
    sampleResult: textStatistics(texte, sampleOptions),
    sampleOptions
  };
})`
  },
  [o + 'video/resize/index.tsx']: {
    textes: {
      'Width must be at least 1': 'La largeur doit être au moins 1',
      'Width must be at most 7680': 'La largeur doit être au plus 7680',
      'Width is required': 'Indiquez la largeur',
      'Height must be at least 1': 'La hauteur doit être au moins 1',
      'Height must be at most 4320': 'La hauteur doit être au plus 4320',
      'Height is required': 'Indiquez la hauteur'
    }
  },
  [o + 'video/compress/index.tsx']: {
    textes: {
      'Width must be one of the standard resolutions':
        'Choisissez une des résolutions proposées',
      'Width is required': 'Choisissez une résolution',
      'CRF must be at least 0': 'La qualité doit être au moins 0',
      'CRF must be at most 51': 'La qualité doit être au plus 51',
      'CRF is required': 'Indiquez la qualité'
    }
  },
  [o + 'video/rotate/index.tsx']: {
    textes: {
      'Rotation must be 90, 180, or 270 degrees':
        'La rotation doit être de 90, 180 ou 270 degrés',
      'Rotation is required': 'Choisissez une rotation'
    }
  },
  [o + 'video/crop-video/service.ts']: {
    textes: {
      'Failed to load video metadata': 'Impossible de lire cette vidéo',
      'Width and height must be positive':
        'La largeur et la hauteur doivent être positives'
    }
  },
  [o + 'video/change-speed/index.tsx']: {
    code: [
      [
        "import debounce from 'lodash/debounce';",
        "import debounce from 'lodash/debounce';\nimport Pastilles from '../../../../famille/Pastilles';\nimport Poids from '../../../../famille/Poids';\nimport { VITESSES } from '../../../../famille/vitesses';"
      ],
      ["title: t('changeSpeed.options')", "title: 'Vitesse'"],
      [
        `        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {t('changeSpeed.speedLabel')} {values.speed}
          </Typography>
          <Slider
            value={values.speed}
            onChange={(_, value) =>
              updateField('speed', Array.isArray(value) ? value[0] : value)
            }
            min={0.25}
            max={4}
            step={0.25}
            valueLabelDisplay="auto"
            valueLabelFormat={(value) => \`x \${value}\`}
            sx={{ mt: 1 }}
          />
        </Box>`,
        `        <Pastilles
          nom="Vitesse"
          valeur={values.speed}
          options={VITESSES}
          onChange={(v) => updateField('speed', v)}
        />`
      ],
      ['<ToolFileResult\n', '<><ToolFileResult\n'],
      [
        '          extension="mp4"\n        />',
        '          extension="mp4"\n        />{!loading && <Poids avant={input} apres={result} />}</>'
      ]
    ]
  },
  [o + 'video/merge-video/index.tsx']: {
    code: [['title: `${title} ?`', "title: 'À quoi sert cet outil ?'"]]
  },
  [o + 'pdf/protect-pdf/service.ts']: {
    textes: {
      'The provided file is not a PDF': formats,
      'Passwords do not match': 'Les mots de passe sont différents',
      'Password cannot be empty': 'Saisissez un mot de passe'
    }
  },
  [o + 'pdf/protect-pdf/index.tsx']: {
    textes: {
      'Passwords do not match': 'Les mots de passe sont différents',
      'Password cannot be empty': 'Saisissez un mot de passe',
      'Input PDF': 'PDF de départ',
      'Protected PDF': 'PDF protégé',
      'Protecting PDF': 'Protection du PDF',
      'Password Settings': 'Mot de passe',
      Password: 'Mot de passe',
      'Enter a password to protect your PDF':
        'Il sera demandé pour ouvrir le PDF. Notez-le bien : il ne peut pas être retrouvé.',
      'Enter password': 'Mot de passe',
      'Confirm Password': 'Confirmation',
      'Re-enter your password to confirm': 'Saisissez-le une seconde fois',
      'Confirm password': 'Mot de passe'
    },
    code: [['Failed to protect PDF: ', 'Impossible de protéger le PDF : ']]
  },
  [o + 'pdf/pdf-to-png/index.tsx']: {
    textes: {
      'Upload a PDF': 'PDF de départ',
      'Converted PNG Pages': 'Pages en PNG',
      'Converting PDF pages': 'Conversion des pages',
      'Convert PDF pages into PNG images': 'À quoi sert cet outil ?',
      'Upload your PDF and get each page rendered as a high-quality PNG. You can preview, download individually, or get all images in a ZIP.':
        'Choisissez un PDF : chaque page devient une image PNG de bonne qualité. Téléchargez les images une par une, ou toutes ensemble dans un fichier ZIP.'
    }
  },
  [o + 'pdf/convert-to-pdf/service.ts']: {
    textes: {
      'No files selected': 'Aucun fichier choisi',
      'No images could be loaded': "Aucune image n'a pu être lue"
    }
  },
  [o + 'pdf/compress-pdf/service.ts']: {
    textes: { 'The provided file is not a PDF': formats }
  },
  [o + 'pdf/compress-pdf/index.tsx']: {
    textes: {
      'Low Compression': 'Compression faible',
      'Minimal quality loss with slight file size reduction':
        'Fichier un peu plus léger, qualité presque intacte',
      'Medium Compression': 'Compression moyenne',
      'Balance between file size and quality':
        'Bon équilibre entre le poids et la qualité',
      'High Compression': 'Compression forte',
      'Maximum file size reduction with some quality loss':
        'Fichier le plus léger possible, qualité réduite'
    },
    code: [["['Bytes', 'KB', 'MB', 'GB']", "['octets', 'Ko', 'Mo', 'Go']"]]
  },
  [o + 'pdf/rotate-pdf/index.tsx']: {
    textes: {
      'Rotate All Pages 90°': 'Toutes les pages à 90°',
      'Rotate all pages in the PDF by 90 degrees clockwise':
        "Tourner toutes les pages d'un quart de tour vers la droite",
      'Rotate Specific Pages 180°': 'Certaines pages à 180°',
      'Rotate pages 1 and 3 by 180 degrees': 'Retourner les pages 1 et 3',
      'Rotate Page Range 270°': 'Une suite de pages à 270°',
      'Rotate pages 2 through 5 by 270 degrees':
        "Tourner les pages 2 à 5 d'un quart de tour vers la gauche"
    }
  },
  [o + 'pdf/split-pdf/index.tsx']: {
    textes: {
      'Extract Specific Pages': 'Certaines pages',
      'Extract pages 1, 5, 6, 7, and 8 from a PDF document.':
        'Garder les pages 1, 5, 6, 7 et 8.',
      'Extract First and Last Pages': 'Première et dernière pages',
      'Extract only the first and last pages from a PDF document.':
        'Garder seulement la première et la dernière page.',
      'Extract a Range of Pages': 'Une suite de pages',
      'Extract a continuous range of pages from a PDF document.':
        'Garder des pages qui se suivent.'
    }
  },
  [o + 'image/png/convert-jgp-to-png/index.tsx']: {
    textes: {
      'Input JPG': 'Image JPG',
      'PNG Transparency Color': 'Transparence',
      'Enable PNG Transparency': 'Rendre une couleur transparente',
      'Make the color below transparent.':
        'La couleur choisie ci-dessous devient transparente.',
      'With this color (to color)': 'Couleur à rendre transparente',
      'Match this % of similar. For example, 10% white will match white and a little bit of gray.':
        'Tolérance en %. Par exemple, blanc à 10 % prend aussi les gris très clairs.'
    },
    code: [
      [
        "import { areColorsSimilar } from 'utils/color';",
        "import { areColorsSimilar } from 'utils/color';\nimport Poids from '../../../../../famille/Poids';"
      ],
      [
        "<ToolFileResult title={'Output PNG'} value={result} extension={'png'} />",
        "<><ToolFileResult title={'Image PNG'} value={result} extension={'png'} /><Poids avant={input} apres={result} /></>"
      ]
    ]
  },
  [o + 'image/generic/image-to-text/service.ts']: {
    textes: {
      'Failed to extract text from image. Please try again with a clearer image.':
        "Le texte n'a pas pu être lu. Réessayez avec une image plus nette.",
      English: 'Anglais',
      French: 'Français'
    },
    code: [
      // Moteur servi par notre site, avec le français et l'anglais seulement
      [
        "import { InitialValuesType } from './types';",
        "import { InitialValuesType } from './types';\nimport { moteurTexte } from '../../../../../famille/adresses-moteurs';"
      ],
      ['createWorker(language)', 'createWorker(language, 1, moteurTexte)'],
      [
        `,
    { value: 'deu', label: 'German' },
    { value: 'spa', label: 'Spanish' },
    { value: 'ita', label: 'Italian' },
    { value: 'por', label: 'Portuguese' },
    { value: 'rus', label: 'Russian' },
    { value: 'jpn', label: 'Japanese' },
    { value: 'chi_sim', label: 'Chinese (Simplified)' },
    { value: 'chi_tra', label: 'Chinese (Traditional)' },
    { value: 'kor', label: 'Korean' },
    { value: 'ara', label: 'Arabic' }`,
        ''
      ]
    ]
  },
  [o + 'image/generic/image-to-text/index.tsx']: {
    textes: {
      // Langue du texte à lire : français par défaut
      eng: 'fra',
      'Language is required': 'Choisissez une langue',
      'An error occurred while processing the image':
        "L'image n'a pas pu être lue",
      'OCR Options': 'Options',
      'Select the primary language in the image for better accuracy':
        "Langue du texte écrit sur l'image",
      'Attempt to preserve paragraph structure in the extracted text':
        'Essayer de garder la mise en paragraphes',
      'Detect Paragraphs': 'Garder les paragraphes',
      'Input Image': 'Image de départ',
      'Extracted Text': 'Texte obtenu',
      'Image to Text (OCR)': 'À quoi sert cet outil ?',
      'This tool extracts text from images using Optical Character Recognition (OCR). Upload an image containing text, select the primary language, and get the extracted text. For best results, use clear images with good contrast.':
        'Cet outil lit le texte écrit sur une image pour que vous puissiez le copier. Choisissez une image et la langue du texte. Une photo nette et bien éclairée donne de meilleurs résultats.'
    }
  },
  [o + 'image/generic/remove-background/index.tsx']: {
    code: [
      [
        "import * as heic2any from 'heic2any';",
        "import * as heic2any from 'heic2any';\nimport { adresseDetourage } from '../../../../../famille/adresses-moteurs';"
      ],
      [
        'removeBackground(inputUrl, {',
        'removeBackground(inputUrl, { publicPath: adresseDetourage,'
      ]
    ],
    textes: {
      'Failed to remove background. Please try a different image or try again later.':
        "Le fond n'a pas pu être enlevé. Essayez avec une autre image.",
      'Input Image': 'Image de départ',
      'Transparent PNG': 'Image détourée',
      'Removing background': 'Détourage en cours',
      'Remove Background from Image': 'À quoi sert cet outil ?',
      'This tool uses AI to automatically remove the background from your images, creating a transparent PNG. Perfect for product photos, profile pictures, and design assets.':
        'Cet outil enlève automatiquement le fond d’une photo et donne une image PNG transparente. La photo est traitée sur votre appareil. La première utilisation est plus longue.'
    }
  },
  [o + 'image/generic/editor/index.tsx']: {
    textes: {
      'Upload Image to Edit': 'Image à modifier',
      'Image Editor': 'À quoi sert cet outil ?',
      'A powerful image editing tool that provides professional-grade features including cropping, rotating, color adjustments, text annotations, drawing tools, and watermarking. Edit your images directly in your browser without the need for external software.':
        'Recadrez, tournez, changez les couleurs, ajoutez du texte, des dessins ou un filigrane, directement dans votre navigateur.'
    }
  },
  [o + 'image/generic/compress/meta.ts']: {
    code: [
      ["import('./index')", "import('../../../../../famille/compresser-image')"]
    ]
  },
  [o + 'image/generic/rotate/service.ts']: {
    // Chez l'auteur, tout sort en PNG : une photo JPG devenait 20 fois plus lourde.
    // Et avec un angle libre, ses coins sortaient en vert.
    code: [
      [
        "const outputName = tempFile('.png');",
        "const jpg = file.type === 'image/jpeg';\n    const outputName = tempFile(jpg ? '.jpg' : '.png');"
      ],
      [
        '`rotate=${radians}:ow=rotw(${radians}):oh=roth(${radians}):fillcolor=none`',
        "`format=${jpg ? 'gbrp' : 'rgba'},rotate=${radians}:ow=rotw(${radians}):oh=roth(${radians}):fillcolor=${jpg ? 'white' : 'none'}`"
      ],
      [
        '      outputName\n    ]);',
        "      ...(jpg ? ['-q:v', '2'] : []),\n      outputName\n    ]);"
      ],
      [
        "`rotated_${file.name.replace(/\\.[^/.]+$/, '.png')}`",
        "file.name.replace(/\\.[^/.]+$/, '') + (jpg ? '-pivotée.jpg' : '-pivotée.png')"
      ],
      [
        "        type: 'image/png'\n",
        "        type: jpg ? 'image/jpeg' : 'image/png'\n"
      ]
    ]
  },
  [o + 'image/generic/rotate/index.tsx']: {
    textes: {
      'Rotate angle must be at least -360': "L'angle doit être au moins -360",
      'Rotate angle must be at most 360': "L'angle doit être au plus 360",
      'Rotate angle is required': "Indiquez l'angle"
    },
    code: [
      [
        "import SelectWithDesc from '@components/options/SelectWithDesc';\nimport TextFieldWithDesc from '@components/options/TextFieldWithDesc';",
        "import Pastilles from '../../../../../famille/Pastilles';\nimport Poids from '../../../../../famille/Poids';\nimport Reglage from '../../../../../famille/Reglage';\nconst DEGRES = Array.from({ length: 361 }, (_, i) => i - 180);"
      ],
      // Un angle libre n'est pas dans la liste des angles prédéfinis
      [
        "onClick={() => updateField('rotateMethod', 'Preset')}",
        "onClick={() => { if (values.rotateMethod !== 'Preset') updateField('rotateAngle', '90'); updateField('rotateMethod', 'Preset'); }}"
      ],
      [
        "onClick={() => updateField('rotateMethod', 'Custom')}",
        "onClick={() => { if (values.rotateMethod !== 'Custom') updateField('rotateAngle', '0'); updateField('rotateMethod', 'Custom'); }}"
      ],
      [
        `                <SelectWithDesc
                  selected={values.rotateAngle}
                  onChange={(val) => updateField('rotateAngle', val)}
                  description={''}
                  options={[
                    { label: '90 degrees', value: '90' },
                    { label: '180 degrees', value: '180' },
                    { label: '270 degrees', value: '270' }
                  ]}
                />`,
        `                <Pastilles
                  nom="Angle"
                  valeur={values.rotateAngle}
                  onChange={(val) => updateField('rotateAngle', val)}
                  options={[
                    ['90', 'Quart de tour à droite'],
                    ['270', 'Quart de tour à gauche'],
                    ['180', 'Demi-tour']
                  ]}
                />`
      ],
      [
        `                <TextFieldWithDesc
                  value={values.rotateAngle}
                  onOwnChange={(val) => updateField('rotateAngle', val)}
                  description={'- 360 ↔ 360'}
                  inputProps={{
                    type: 'number',
                    min: -360,
                    max: 360
                  }}
                />`,
        `                <Reglage
                  nom="Angle"
                  unite="°"
                  crans={DEGRES}
                  mini={-360}
                  maxi={360}
                  pas={1}
                  valeur={Number(values.rotateAngle)}
                  onChange={(val) => updateField('rotateAngle', String(val))}
                  aide="Vers la droite, ou vers la gauche avec un angle négatif. Pour redresser un horizon, quelques degrés suffisent. Les coins vides sont blancs sur un JPG, transparents sur un PNG."
                />`
      ],
      ['<ToolFileResult\n', '<><ToolFileResult\n'],
      [
        'extension={result ? getFileExtension(result.name) : undefined}\n        />',
        'extension={result ? getFileExtension(result.name) : undefined}\n        />{!loading && <Poids avant={input} apres={result} />}</>'
      ]
    ]
  },
  [o + 'image/generic/crop/index.tsx']: {
    // Chez l'auteur, un ovale devient un rond, et le tour d'un JPG sort en noir
    code: [
      [
        'destCtx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);',
        'destCtx.ellipse(width / 2, height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);'
      ],
      ['const radius = Math.min(width, height) / 2;', ''],
      [
        '      // Convert canvas to blob and create file\n',
        "      const type = isCircular ? 'image/png' : file.type;\n      const nom = isCircular ? file.name.replace(/\\.[^.]+$/, '') + '.png' : file.name;\n"
      ],
      ['new File([blob], file.name, {', 'new File([blob], nom, {'],
      ['type: file.type\n', 'type\n'],
      ['}, file.type);', '}, type);'],
      [
        "onClick={() => updateField('cropShape', 'circular')}",
        `onClick={() => {
              if (values.cropShape === 'circular') return;
              // Un vrai rond d'abord, au milieu du cadre ; il s'étire ensuite
              const [l, h] = [+values.cropWidth, +values.cropHeight];
              const cote = Math.min(l, h);
              updateField('xPosition', String(Math.round(+values.xPosition + (l - cote) / 2)));
              updateField('yPosition', String(Math.round(+values.yPosition + (h - cote) / 2)));
              updateField('cropWidth', String(cote));
              updateField('cropHeight', String(cote));
              updateField('cropShape', 'circular');
            }}`
      ],
      [
        "import SimpleRadio from '@components/options/SimpleRadio';",
        "import SimpleRadio from '@components/options/SimpleRadio';\nimport Poids from '../../../../../famille/Poids';"
      ],
      [
        "<ToolFileResult title={'Cropped image'} value={result} />",
        "<><ToolFileResult title={'Image recadrée'} value={result} /><Poids avant={input} apres={result} /></>"
      ]
    ],
    textes: {
      'X position must be positive': 'La position X doit être positive',
      'X position is required': 'Indiquez la position X',
      'Y position must be positive': 'La position Y doit être positive',
      'Y position is required': 'Indiquez la position Y',
      'Width must be at least 1px': 'La largeur doit être au moins 1 px',
      'Width is required': 'Indiquez la largeur',
      'Height must be at least 1px': 'La hauteur doit être au moins 1 px',
      'Height is required': 'Indiquez la hauteur',
      'Crop Position and Size': 'Position et taille',
      'X position (in pixels)': 'Position depuis la gauche (en pixels)',
      'Y position (in pixels)': 'Position depuis le haut (en pixels)',
      'Crop width (in pixels)': 'Largeur (en pixels)',
      'Crop height (in pixels)': 'Hauteur (en pixels)',
      'Crop Shape': 'Forme',
      'Crop a rectangular fragment from an image.':
        "Garder un rectangle de l'image.",
      'Rectangular Crop Shape': 'Rectangle',
      'Crop a circular fragment from an image.':
        "Garder un rond, ou un ovale en étirant le cadre. L'image sort en PNG, avec un tour transparent.",
      'Circular Crop Shape': 'Cercle',
      'Input image': 'Image de départ',
      'Crop Image': 'À quoi sert cet outil ?',
      'This tool allows you to crop an image by specifying the position, size, and shape of the crop area. You can choose between rectangular or circular cropping.':
        "Cet outil garde seulement une partie de l'image. Déplacez le cadre directement sur l'image, ou saisissez sa position et sa taille."
    }
  }
};
