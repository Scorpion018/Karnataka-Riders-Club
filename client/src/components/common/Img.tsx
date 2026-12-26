import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { cn } from '@/utils/format';
import { srcSetFor, variantUrl, type ImageVariant } from '@/utils/media';
import { withBasePath } from '@/utils/sitePath';
import { LogoMark } from './LogoMark';

interface ImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | undefined | null;
  alt: string;
  variant?: ImageVariant;
  eager?: boolean;
  responsive?: boolean;
}

/**
 * Image with generated-variant selection and a graceful fallback chain:
 * optimised WebP variant → original upload → branded placeholder (never a broken icon).
 */
export function Img({ src, alt, variant = 'large', eager, responsive = false, className, sizes, ...rest }: ImgProps) {
  const [stage, setStage] = useState(0);

  useEffect(() => setStage(0), [src]);

  if (!src || stage >= 2) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('flex items-center justify-center bg-linear-to-br from-charcoal via-ink to-brand-700/40', className)}
      >
        <LogoMark className="h-1/3 max-h-16 w-1/3 max-w-16 opacity-60" />
      </div>
    );
  }

  const originalUrl = withBasePath(src);
  const url = stage === 0 ? variantUrl(src, variant) : originalUrl;
  const srcSet = stage === 0 && responsive ? srcSetFor(src) : undefined;

  return (
    <img
      src={url}
      srcSet={srcSet}
      sizes={srcSet ? (sizes ?? '100vw') : undefined}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={() => setStage((s) => (s === 0 && url !== originalUrl ? 1 : 2))}
      className={className}
      {...rest}
    />
  );
}
