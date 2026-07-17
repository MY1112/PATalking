import path from 'node:path';

import react from '@vitejs/plugin-react';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';

const root = path.resolve(__dirname, 'apps/desktop');

export default defineConfig({
  main: {
    build: {
      lib: { entry: path.resolve(root, 'src/main/main.ts') },
      rollupOptions: { output: { entryFileNames: 'index.js' } },
    },
    plugins: [externalizeDepsPlugin()],
  },
  preload: {
    build: {
      rollupOptions: {
        input: path.resolve(root, 'src/preload/preload.ts'),
        output: { entryFileNames: 'index.mjs' },
      },
    },
    plugins: [externalizeDepsPlugin()],
  },
  renderer: {
    root,
    build: { rollupOptions: { input: path.resolve(root, 'index.html') } },
    resolve: { alias: { '@renderer': path.resolve(root, 'src/renderer') } },
    plugins: [react()],
  },
});
