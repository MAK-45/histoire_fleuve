import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'captures/', 'public/', 'node_modules/', '.claude/'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser } },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Le livre doit se redessiner à l’identique : utiliser creerAlea(graine) de src/moteur/alea.js.' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.property.name="sort"] > ArrowFunctionExpression[params.length=0]',
          message: 'Un tri au hasard change d’un navigateur à l’autre, et même d’une fois à l’autre : utiliser melanger(liste) de creerAlea(graine).',
        },
      ],
      'prefer-const': ['error', { destructuring: 'all' }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
  // Seul endroit où le hasard est permis : la graine tirée est ensuite affichée et gardée.
  { files: ['src/moteur/alea.js'], rules: { 'no-restricted-properties': 'off' } },
  { files: ['scripts/**', 'tests/**', '*.config.js', '.claude/hooks/**'], languageOptions: { globals: { ...globals.node } } },
  {
    files: ['scripts/affiches.js', 'scripts/capture.js', 'scripts/controle.js', 'scripts/mains.js', 'scripts/rouleau.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
