import { Info } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { PRODUCT_STATUS, ProductCard, canBuy } from '@/components/cards/ProductCard';
import { Img } from '@/components/common/Img';
import { SEO } from '@/components/common/SEO';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/common/Skeleton';
import { PageHero } from '@/components/layout/PageHero';
import { Modal } from '@/components/modals/Modal';
import { useFetch } from '@/hooks/useFetch';
import { useSettings } from '@/hooks/useSettings';
import type { Product } from '@/types';
import { cn, formatINR } from '@/utils/format';
import { SearchBar } from '../Members/MembersPage';

export function GoodiesPage() {
  const settings = useSettings();
  const { data, error, reload } = useFetch<Product[]>('/api/products');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [info, setInfo] = useState<Product | null>(null);
  const deferred = useDeferredValue(query);

  const categories = useMemo(() => [...new Set((data ?? []).map((p) => p.category).filter(Boolean))], [data]);
  const products = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return (data ?? []).filter(
      (p) => (category === 'all' || p.category === category) && (!q || [p.name, p.subtitle, p.description, p.category].some((v) => v.toLowerCase().includes(q))),
    );
  }, [data, deferred, category]);

  return (
    <>
      <SEO title="Buy Goodies" description="Official club merchandise and accessories. Purchases are completed on external stores." />
      <PageHero eyebrow="Merchandise" title="Buy Goodies" subtitle="Wear the colours. Club apparel and accessories — purchases are completed securely on our partner stores." image={settings.pageImages.goodies}>
        <div className="mt-8">
          <SearchBar value={query} onChange={setQuery} placeholder="Search products" count={data ? products.length : undefined} />
        </div>
      </PageHero>

      <div className="container-x py-12 lg:py-16">
        {categories.length > 0 && (
          <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
            {['all', ...categories].map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={category === c}
                onClick={() => setCategory(c)}
                className={cn(
                  'rounded-full border px-4 py-2 font-heading text-xs tracking-[0.15em] uppercase transition-all',
                  category === c ? 'border-transparent bg-linear-to-r from-brand to-accent text-white shadow-lg shadow-brand/30' : 'border-line text-muted hover:border-brand/40 hover:text-fg',
                )}
              >
                {c === 'all' ? 'All products' : c}
              </button>
            ))}
          </div>
        )}
        {!data && !error && <CardGridSkeleton count={8} className="lg:grid-cols-4" itemClassName="h-[28rem]" />}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {data && products.length === 0 && <EmptyState title="No products found" message="Try a different search or category." />}
        {products.length > 0 && (
          <Stagger key={`${category}-${deferred}`} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} onInfo={() => setInfo(product)} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
        <p className="mt-12 flex items-center justify-center gap-2 text-center text-xs text-muted">
          <Info className="h-4 w-4" /> Buy Now opens the seller’s website in a new tab. Payments are not processed on this site.
        </p>
      </div>

      <Modal open={Boolean(info)} onClose={() => setInfo(null)} title={info?.name ?? 'Product'} size="lg">
        {info && (
          <div className="grid gap-6 p-6 sm:grid-cols-2">
            <Img src={info.image} alt={info.name} variant="thumb" className="aspect-square w-full rounded-2xl object-cover" />
            <div>
              <span className={cn('inline-flex rounded-full px-3 py-1 text-xs', PRODUCT_STATUS[info.status].className)}>{PRODUCT_STATUS[info.status].label}</span>
              {info.subtitle && <p className="mt-3 text-brand">{info.subtitle}</p>}
              <p className="mt-3 font-display text-4xl">{info.price > 0 ? formatINR(info.price) : 'Price on request'}</p>
              {info.description && <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-muted">{info.description}</p>}
              <p className="mt-6 rounded-2xl border border-dashed border-line p-4 text-sm text-muted">
                {canBuy(info)
                  ? 'This product is available on an external store.'
                  : info.status === 'out_of_stock'
                    ? 'This product is currently out of stock. Please check back soon.'
                    : 'A purchase link is not available yet. Please check back soon or contact the club.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
