import { withBasePath } from './sitePath';

export type ImageVariant = 'thumb' | 'large' | 'original';

/** Maps an uploaded image URL to its generated WebP variant. External URLs are returned unchanged. */
export function variantUrl(src: string, variant: ImageVariant): string {
  if (!src || !src.startsWith('/uploads/')) return src;
  const path = withBasePath(src);
  if (variant === 'original' || /\/(thumbs|large)\//.test(path) || /\.gif$/i.test(path)) return path;
  const slash = path.lastIndexOf('/');
  const name = path.slice(slash + 1).replace(/\.[^.]+$/, '');
  return `${path.slice(0, slash)}/${variant === 'thumb' ? 'thumbs' : 'large'}/${name}.webp`;
}

export function srcSetFor(src: string): string | undefined {
  if (!src.startsWith('/uploads/') || /\.gif$/i.test(src)) return undefined;
  return `${variantUrl(src, 'thumb')} 640w, ${variantUrl(src, 'large')} 1920w`;
}
