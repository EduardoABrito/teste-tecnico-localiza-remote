import { FlatCompat } from '@eslint/eslintrc'
import { defineConfig, globalIgnores } from 'eslint/config'
import eslintConfigPrettier from 'eslint-config-prettier'

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
})

export default defineConfig([
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'node_modules/**',
    'next-env.d.ts',
    '*.config.js',
    '*.config.mjs',
  ]),

  ...compat.extends('next/core-web-vitals', 'next/typescript'),

  eslintConfigPrettier,

  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
])
