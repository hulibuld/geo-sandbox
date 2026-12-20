import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const single = process.env.SINGLE_FILE === '1';

export default defineConfig({
  base: './',
  plugins: [preact(), ...(single ? [viteSingleFile()] : [])],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: single ? 100000000 : 4096,
    cssCodeSplit: !single,
    chunkSizeWarningLimit: 1200,
  },
  test: {
    include: ['tests/**/*.test.js'],
  },
});
