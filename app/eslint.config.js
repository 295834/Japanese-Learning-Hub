import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // components/ui is the shadcn/ui component library, vendored verbatim into
  // this repo rather than hand-written — same reasoning as excluding
  // node_modules. Linting it against this project's rules just flags
  // upstream shadcn patterns (e.g. its use-mobile hook, its toggle variants)
  // that are standard for that library and not meant to be edited here.
  globalIgnores(['dist', 'src/components/ui/**']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    // useProgress.tsx intentionally co-exports the ProgressProvider component
    // with its tightly-related hook and pure helper functions (masteryLevel,
    // levelFromXp, calcStreak) — a standard React context-module pattern.
    // This only affects Fast Refresh granularity in dev, not correctness, so
    // we allow it here rather than splitting a cohesive module into pieces.
    files: ['src/hooks/useProgress.tsx'],
    rules: {
      'react-refresh/only-export-components': [
        'warn',
        { allowExportNames: ['masteryLevel', 'levelFromXp', 'calcStreak', 'useProgress'] },
      ],
    },
  },
])
