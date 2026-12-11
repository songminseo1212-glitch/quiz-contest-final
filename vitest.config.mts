// 2026-12-11 19:45 KST
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    alias: [{ find: /^@\//, replacement: resolve(import.meta.dirname) + '/' }],
  },
});
