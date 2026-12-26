export type ImageVariant = 'thumb' | 'large' | 'original';

/** Maps an uploaded image URL to its generated WebP variant. External URLs are returned unchanged. */
export function variantUrl(src: string, variant: ImageVariant): string {
  if (!src || variant === 'original' || !src.startsWith('/uploads/')) return src;
  if (/\/(thumbs|large)\//.test(src) || /\.gif$/i.test(src)) return src;
  const slash = src.lastIndexOf('/');
  const base = src.slice(slash + 1).replace(/\.[^.]+$/, '');
  return `${src.slice(0, slash)}/${variant === 'thumb' ? 'thumbs' : 'large'}/${base}.webp`;
}

export function srcSetFor(src: string): string | undefined {
  if (!src.startsWith('/uploads/') || /\.gif$/i.test(src)) return undefined;
  return `${variantUrl(src, 'thumb')} 640w, ${variantUrl(src, 'large')} 1920w`;
}
