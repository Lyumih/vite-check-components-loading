// CJS wrapper for Vite 8 (ESM-only): load vite via dynamic import()
const path = require('path');

module.exports = (async () => {
  const { defineConfig } = await import('vite');
  const react = (await import('@vitejs/plugin-react')).default;
  const dts = (await import('vite-plugin-dts')).default;
  const { joinPathFragments } = await import('@nx/devkit');

  return defineConfig({
    root: __dirname,
    cacheDir: path.join(__dirname, '../node_modules/.vite/large'),
    resolve: { tsconfigPaths: true },
    plugins: [
      dts({
        entryRoot: 'src',
        tsconfigPath: joinPathFragments(__dirname, 'tsconfig.lib.json'),
        skipDiagnostics: true,
      }),
      react(),
    ],
    build: {
      lib: {
        entry: 'src/index.ts',
        name: 'large',
        fileName: 'index',
        formats: ['es', 'cjs'],
      },
      rolldownOptions: {
        external: ['react', 'react-dom', 'react/jsx-runtime'],
      },
    },
  });
})();
