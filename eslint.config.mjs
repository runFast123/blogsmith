import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

/**
 * Flat ESLint config (ESLint 9 / Next.js 15).
 * Bridges the eslintrc-style `eslint-config-next` via FlatCompat. This replaces
 * the legacy .eslintrc.json + the deprecated `next lint`.
 */
const eslintConfig = [
  ...compat.extends('next/core-web-vitals'),
  {
    ignores: [
      '.next/**',
      'out/**',
      'build/**',
      'node_modules/**',
      'data/**',
      'next-env.d.ts',
      '*.log',
    ],
  },
];

export default eslintConfig;
