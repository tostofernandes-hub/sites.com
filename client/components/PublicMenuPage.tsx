/**
 * /client/components/PublicMenuPage.tsx
 * Página pública /m/:slug: busca dados publicados pelo slug (Firestore /published_sites/:slug
 * com fallback para /api/public/menus/:slug) e renderiza exclusivamente o site/loja sem painéis SaaS.
 */
import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from '../lib/api.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import { getPublishedSiteBySlugFromFirestore } from '../lib/firestoreMenus.ts';
import { getSiteThumbnailsCached } from '../lib/firestorePhotos.ts';
import { getRatingsSummaryCached, type SiteRatingsSummary } from '../lib/firestoreReviews.ts';
import { createSiteAnalyticsTracker, type SiteAnalyticsTracker } from '../lib/siteAnalytics.ts';
import type { FullMenu } from '../types.ts';
import { MenuPreviewRenderer } from './MenuPreviewRenderer.tsx';

interface PublicMenuPageProps {
  slug: string;
}

export function PublicMenuPage({ slug }: PublicMenuPageProps) {
  const { authReady, firebaseUser } = useFirebaseAuth();
  const [menu, setMenu] = useState<FullMenu | null>(null);
  const [thumbMap, setThumbMap] = useState<Record<string, string>>({});
  const [ratingsSummary, setRatingsSummary] = useState<SiteRatingsSummary | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const trackerRef = useRef<SiteAnalyticsTracker | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    async function load() {
      const thumbsPromise = getSiteThumbnailsCached(slug);
      const ratingsPromise = getRatingsSummaryCached(slug);
      try {
        const fromFirestore = await getPublishedSiteBySlugFromFirestore(slug);
        if (cancelled) return;
        if (fromFirestore) {
          const [thumbs, summary] = await Promise.all([thumbsPromise, ratingsPromise]);
          if (cancelled) return;
          setThumbMap(thumbs);
          setRatingsSummary(summary);
          setMenu(fromFirestore);
          document.title = `${fromFirestore.nome_restaurante} · sites.com`;
          return;
        }
      } catch {
        // Fallback para API local caso Firestore não possua este slug
      }

      try {
        const res = await api.getPublicMenuBySlug(slug);
        if (cancelled) return;
        if (res.menu && res.menu.publicado) {
          setMenu(res.menu);
          document.title = `${res.menu.nome_restaurante} · sites.com`;
          return;
        }
      } catch {
        // Segue para 404
      }

      if (!cancelled) {
        setMenu(null);
        setNotFound(true);
        document.title = 'Cardápio não encontrado · sites.com';
      }
    }

    void load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!authReady || !menu?.slug) return;
    const tracker = createSiteAnalyticsTracker({
      slug: menu.slug,
      ownerId: menu.usuario_id ? String(menu.usuario_id) : null,
      currentUserUid: firebaseUser?.uid || null,
      currentUserEmail: firebaseUser?.email || null,
    });
    trackerRef.current = tracker;
    return () => {
      tracker.dispose();
      trackerRef.current = null;
    };
  }, [authReady, menu?.slug, menu?.usuario_id, firebaseUser?.uid, firebaseUser?.email]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f11] text-stone-200 flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
        <p className="text-sm font-medium text-stone-300">Carregando...</p>
      </div>
    );
  }

  if (notFound || !menu) {
    return (
      <div className="min-h-screen bg-[#0f0f11] text-stone-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4 bg-[#17171b] border border-white/10 rounded-2xl p-8">
          <h1 className="text-2xl font-bold tracking-tight">Cardápio não encontrado</h1>
          <p className="text-sm text-stone-400">
            Este link não existe ou foi despublicado pelo responsável.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-stone-200 transition-colors"
          >
            Ir para sites.com
          </a>
        </div>
      </div>
    );
  }

  return (
    <MenuPreviewRenderer
      menu={menu}
      publicMode
      thumbMap={thumbMap}
      ratingsSummary={ratingsSummary}
      onTrackItemOpen={(itemId) => trackerRef.current?.trackItemView(itemId)}
      onTrackAddToCart={() => trackerRef.current?.trackAddToCart()}
    />
  );
}
