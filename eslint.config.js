import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import { RAW_COLOR_LITERAL_SELECTORS } from '@kineticlogic/staresdk/eslint/colorLiteralGate.js'

// The Kinetic Logic base config (engineering-standards/template/config/typescript) plus stareSDK's
// raw-colour-literal gate, over the library, the symbol reference and the tests. A genuine exception
// is one site with its reason, never a wider `files`/`ignores` list.

const TESTS = ['test/**/*.ts']
const SHIPPED = ['src/**/*.ts', 'docs/src/**/*.{ts,tsx}']

const EMPTY_CATCH = {
  selector: "CallExpression[callee.property.name='catch'] > ArrowFunctionExpression[body.type='BlockStatement'][body.body.length=0]",
  message: 'Handle the error: propagate it, log it, show a toast, or say why nothing is lost.',
}

export default defineConfig([
  globalIgnores(['dist', 'docs/assets']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked, reactHooks.configs.flat.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { project: ['./tsconfig.json', './docs/tsconfig.json'], tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      'react-hooks/exhaustive-deps': 'error',
      // A function is a short list of named steps; a component is one hook per concern.
      'max-lines-per-function': ['error', { max: 100, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 7],
      // A JSX handler may be async: React ignores its result, and each handler catches its own errors.
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
      'no-restricted-syntax': ['error', EMPTY_CATCH, ...RAW_COLOR_LITERAL_SELECTORS],
    },
  },
  {
    files: TESTS,
    rules: {
      // describe() callbacks group cases; the rule cannot tell them from a case body.
      'max-lines-per-function': 'off',
    },
  },
  {
    files: SHIPPED,
    rules: { 'no-console': 'error' },
  },
])
