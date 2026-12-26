import { Info, ShoppingBag } from 'lucide-react';
import type { ReactNode } from 'react';
import { Img } from '@/components/common/Img';
import type { Product, ProductStatus } from '@/types';
import { cn, formatINR } from '@/utils/format';

export const PRODUCT_STATUS: Record<ProductStatus, { label: string; className: string }> = {
  available: { label: 'Available', className: 'bg-emerald-600/90 text-white' },
  out_of_stock: { label: 'Out of Stock', className: 'bg-zinc-700/90 text-white' },
  coming_soon: { label: 'Coming Soon', className: 'bg-accent/90 text-white' },
};

export function canBuy(product: Product): boolean {
  return Boolean(product.url) && product.status !== 'out_of_stock';
}

function ProductLink({ product, onInfo, className, children, label }: { product: Product; onInfo?: () => void; className?: string; children: ReactNode; label: string }) {
  if (canBuy(product)) {
    return (
      <a href={product.url} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onInfo} className={cn(className, 'text-left')} aria-label={`${product.name} — product details`}>
      {children}
    </button>
  );
}

export function ProductCard({ product, onInfo }: { product: Product; onInfo?: () => void }) {
  const status = PRODUCT_STATUS[product.status];
  const buyable = canBuy(product);
  const buttonLabel = product.status === 'out_of_stock' ? 'Out of Stock' : !product.url ? 'Unavailable' : product.ctaLabel || 'Buy Now';

  return (
    <article className="group card card-hover flex h-full flex-col overflow-hidden" data-testid="product-card">
      <ProductLink product={product} onInfo={onInfo} className="relative block aspect-square overflow-hidden bg-surface-2" label={`Buy ${product.name} (opens store)`}>
        <Img src={product.image} alt={product.name} variant="thumb" className="img-zoom h-full w-full object-cover" />
        <span className={cn('absolute top-4 left-4 rounded-full px-3 py-1 font-heading text-[11px] tracking-[0.15em] uppercase backdrop-blur', status.className)}>
          {status.label}
        </span>
        {product.category && <span className="absolute top-4 right-4 rounded-full bg-black/50 px-3 py-1 text-[11px] text-white backdrop-blur">{product.category}</span>}
      </ProductLink>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-semibold tracking-wide uppercase">{product.name}</h3>
        {product.subtitle && <p className="text-sm text-brand">{product.subtitle}</p>}
        {product.description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{product.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="font-display text-3xl tracking-wide">{product.price > 0 ? formatINR(product.price) : <span className="text-base text-muted">Price on request</span>}</p>
          {buyable ? (
            <a href={product.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" data-testid="buy-button">
              <ShoppingBag className="h-4 w-4" /> {buttonLabel}
            </a>
          ) : (
            <button type="button" onClick={onInfo} className="btn btn-outline btn-sm opacity-80" aria-disabled="true" data-testid="buy-button">
              <Info className="h-4 w-4" /> {buttonLabel}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
