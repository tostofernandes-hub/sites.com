/**
 * /client/export-entry/staticMain.tsx
 * Ponto de entrada IIFE do site exportado (abre via file:// sem servidor e sem módulos ES).
 * Monta exatamente o mesmo MenuPreviewRenderer e o mesmo src/index.css do site publicado.
 */
import '../../src/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MenuPreviewRenderer } from '../components/MenuPreviewRenderer.tsx';
import type { FullMenu } from '../types.ts';

interface StaticSitePayload {
  menu: FullMenu;
  thumbMap?: Record<string, string>;
  largeMap?: Record<string, string>;
  heroTexture?: string;
}

declare global {
  interface Window {
    __SITE_DATA__?: StaticSitePayload;
  }
}

function mountStaticSite() {
  const rootEl = document.getElementById('root');
  const payload = window.__SITE_DATA__;
  if (!rootEl || !payload || !payload.menu) return;

  if (payload.menu.nome_restaurante) {
    document.title = payload.menu.nome_restaurante;
  }

  createRoot(rootEl).render(
    <StrictMode>
      <MenuPreviewRenderer
        menu={payload.menu}
        publicMode
        staticExportMode
        thumbMap={payload.thumbMap || {}}
        largeMap={payload.largeMap || {}}
        heroTextureOverride={payload.heroTexture || undefined}
      />
    </StrictMode>
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountStaticSite);
} else {
  mountStaticSite();
}
