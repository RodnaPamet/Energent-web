import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
    ...nextVitals,
    ...nextTs,
    globalIgnores(['.next/**', 'coverage/**', 'test-results/**', 'playwright-report/**', 'next-env.d.ts', 'tests/fixtures/**']),
    {
        linterOptions: { reportUnusedDisableDirectives: 'error' },
    },
    {
        files: ['**/*.{ts,tsx,mts}'],
        rules: {
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
            '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
        },
    },
    {
        files: ['src/**/*.{ts,tsx}'],
        rules: {
            'no-console': 'error',
            'no-eval': 'error',
            'no-implied-eval': 'error',
            'no-new-func': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
        },
    },
]);
