import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';

export default tseslint.config(
    { ignores: ['dist/**'] },
    js.configs.recommended,
    ...tseslint.configs.recommended.map((config) => ({ ...config, files: ['**/*.ts'] })),
    ...svelte.configs.recommended,
    {
        files: ['**/*.svelte', '**/*.svelte.ts'],
        languageOptions: { globals: globals.browser, parserOptions: { parser: tseslint.parser } },
        // The base rule does not understand parameter names inside TypeScript types.
        plugins: { '@typescript-eslint': tseslint.plugin },
        rules: { 'no-unused-vars': 'off', '@typescript-eslint/no-unused-vars': 'error' },
    },
    { files: ['script.js'], languageOptions: { globals: { ...globals.browser, Chart: 'readonly' } } },
    { files: ['tests/**', '*.config.js'], languageOptions: { globals: globals.node } },
    {
        // The numerical core must stay independent from the upper layers and the DOM.
        files: ['src/core/**'],
        rules: {
            'no-restricted-imports': ['error', { patterns: ['**/app/**', '**/ui/**'] }],
            'no-restricted-globals': ['error', 'window', 'document', 'localStorage'],
        },
    },
    {
        files: ['src/app/**'],
        rules: { 'no-restricted-imports': ['error', { patterns: ['**/ui/**'] }] },
    },
);
