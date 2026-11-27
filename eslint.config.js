import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    files: ['tests/**/*.mjs'],
    languageOptions: {
      globals: {
        URL: 'readonly',
      },
    },
  },
];
