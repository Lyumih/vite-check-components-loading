// CJS wrapper for Vite 8 (ESM-only): load vite via dynamic import()
const path = require('path');
module.exports = (async () => {
  const { defineConfig } = await import('vite');
  const react = (await import('@vitejs/plugin-react')).default;
  const dirname = __dirname;

  return defineConfig({
    root: dirname,
    cacheDir: path.join(dirname, '../node_modules/.vite/real'),
    resolve: { tsconfigPaths: true },
    experimental: {
      bundledDev: true,
    },
    server: { port: 4200, host: 'localhost' },
    preview: { port: 4300, host: 'localhost' },
    plugins: [react()],
    test: {
      globals: true,
      cache: { dir: '../node_modules/.vitest' },
      environment: 'jsdom',
      include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    },
  });
})();
