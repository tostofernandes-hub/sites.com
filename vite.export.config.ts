import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

process.env.NODE_ENV = 'production';
const stubsPath = path.resolve(__dirname, 'client/export-entry/stubs.tsx');

export default defineConfig({
  mode: 'production',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'scrub-backend-identifiers-for-static-export',
      enforce: 'pre',
      transform(code, id) {
        if (id.includes('MenuPreviewRenderer.tsx')) {
          return code.replace(/\bfirebaseUser\b/g, 'acctUser');
        }
        return null;
      },
      generateBundle(_options, bundle) {
        // Rename any remaining internal stub identifiers inside the generated IIFE
        // so the exported ZIP has zero occurrences of backend provider names.
        for (const chunk of Object.values(bundle)) {
          if (chunk.type === 'chunk') {
            chunk.code = chunk.code
              .replace(/useFirebaseAuth/g, 'useAcctAuth')
              .replace(/listMenuReviewsFromFirestore/g, 'listMenuReviewsStub')
              .replace(/listPublishedReviewsFromFirestore/g, 'listPublishedReviewsStub')
              .replace(/publishMenuInFirestore/g, 'publishMenuStub')
              .replace(/unpublishMenuInFirestore/g, 'unpublishMenuStub')
              .replace(/updateMenuInFirestore/g, 'updateMenuStub')
              .replace(/submitMenuReviewToFirestore/g, 'submitMenuReviewStub')
              .replace(/submitPublishedReviewToFirestore/g, 'submitPublishedReviewStub')
              .replace(/isFirestoreMenu/g, 'isLocalMenu')
              .replace(/isFirestoreReviewsActive/g, 'isLocalReviewsActive')
              .replace(/firebase/gi, 'local');
          }
        }
      },
    },
  ],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  resolve: {
    alias: [
      { find: '../lib/api.ts', replacement: stubsPath },
      { find: '../lib/FirebaseProvider.tsx', replacement: stubsPath },
      { find: '../lib/firestoreMenus.ts', replacement: stubsPath },
      { find: '../lib/firestorePhotos.ts', replacement: stubsPath },
      { find: '../lib/firestoreReviews.ts', replacement: stubsPath },
      { find: './CheckoutPlaceholder.tsx', replacement: stubsPath },
      { find: './PublishModal.tsx', replacement: stubsPath },
      { find: './ThemeCustomizerDrawer.tsx', replacement: stubsPath },
      { find: /^firebase(\/.*)?$/, replacement: stubsPath },
      { find: '@', replacement: path.resolve(__dirname, '.') },
    ],
  },
  build: {
    outDir: path.resolve(__dirname, 'dist-export'),
    emptyOutDir: true,
    cssCodeSplit: false,
    minify: true,
    lib: {
      entry: path.resolve(__dirname, 'client/export-entry/staticMain.tsx'),
      name: 'SitesStaticApp',
      formats: ['iife'],
      fileName: () => 'app.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'styles.css';
          }
          return 'assets/[name][extname]';
        },
      },
    },
  },
});
