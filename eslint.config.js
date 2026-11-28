// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format

import antfu from '@antfu/eslint-config'
import importX from 'eslint-plugin-import-x'

export default antfu({
  vue: true,
}, [
  {
    plugins: {
      'import-x': importX,
    },
    rules: {
      'test/prefer-lowercase-title': 'off',
      'sort-imports': 'off', // Should be 'error'
      'import-x/order': [
        'error',
        {
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
          groups: [
            'type',
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
        },
      ],
      'antfu/top-level-function': 'off', // Should be 'error'
      'style/quote-props': ['error', 'as-needed'], // Should be ['error', 'consistent-as-needed']
      'ts/consistent-type-definitions': 'off', // Should be 'error'
      'style/arrow-parens': 'off', // Should be ['error', 'as-needed']
      'style/operator-linebreak': ['error', 'after', { overrides: { '?': 'before', ':': 'before', '|': 'before', '&': 'before' } }],
      'style/max-statements-per-line': 'off', // Should be 'error'
      'no-irregular-whitespace': ['warn', {
        skipComments: true,
        skipStrings: true,
        skipRegExps: true,
      }],
      'perfectionist/sort-imports': 'off', // import/order is better
      'perfectionist/sort-exports': 'off', // Think about it
      'style/space-before-function-paren': ['error', 'always'],
      'style/brace-style': ['error', '1tbs', { allowSingleLine: true }],
      curly: ['error', 'all'],
      'ts/ban-ts-comment': ['error', { 'ts-ignore': 'allow-with-description' }],
      'comma-dangle': [
        'error',
        'always-multiline',
      ],
      'style/spaced-comment': [
        'error',
        'always',
        {
          markers: [
            '#region',
            '#endregion',
            '/',
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/quote-props': ['error', 'as-needed'], // Should be ['error', 'consistent-as-needed']
      // éviter le doublon avec vue/no-irregular-whitespace
      'no-irregular-whitespace': 'off',
      'vue/no-irregular-whitespace': ['warn', {
        skipComments: true,
        skipStrings: true,
        skipHTMLTextContents: true,
      }],
      'vue/max-attributes-per-line': [
        'error',
        {
          singleline: {
            max: 1,
          },
          multiline: {
            max: 1,
          },
        },
      ],
    },
  },
  {
    files: ['*.stories.@(ts|tsx|js|jsx|mjs|cjs)', '*.story.@(ts|tsx|js|jsx|mjs|cjs)'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
      'import/no-anonymous-default-export': 'off',
      'storybook/await-interactions': 'error',
      'storybook/context-in-play-function': 'error',
      'storybook/default-exports': 'error',
      'storybook/hierarchy-separator': 'warn',
      'storybook/no-redundant-story-name': 'warn',
      'storybook/prefer-pascal-case': 'warn',
      'storybook/story-exports': 'error',
      'storybook/use-storybook-expect': 'error',
      'storybook/use-storybook-testing-library': 'error',
      'no-irregular-whitespace': 'off',
      'vue/no-irregular-whitespace': 'off',
    },
  },
  {
    files: ['ci/**/*.mjs'],
    rules: {
      'antfu/no-top-level-await': 'off',
    },
  },
  {
    files: ['pnpm-workspace.yaml'],
    rules: {
      // trustPolicy: no-downgrade bloque pnpm sur des packages légitimes dont les métadonnées ont changé sur le registry
      'pnpm/yaml-enforce-settings': 'off',
    },
  },
  {
    // Textes en français (typographie avec espaces insécables) dans du YAML
    files: ['openspec/config.yaml', '.github/workflows/check-openspec-change.yml'],
    rules: {
      'no-irregular-whitespace': 'off',
      'yaml/no-irregular-whitespace': 'off',
    },
  },
  {
    files: ['**/*.md', '**/*.md/**'],
    rules: {
      'import-x/order': 'off',
      // no-irregular-whitespace uses getAllComments() removed in ESLint 10 for markdown processor SourceCode
      'no-irregular-whitespace': 'off',
    },
  },
  {
    files: [
      '**/docs-demo/**/*.vue',
      '.vitepress/theme/**/*.vue',
      'demo-app/**/*.vue',
    ],
    rules: {
      'no-irregular-whitespace': 'off',
      'vue/no-irregular-whitespace': 'off',
    },
  },
])
