import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { isExternal } from '@/utils/format';

interface SmartLinkProps {
  to: string | undefined | null;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  fallback?: 'span' | 'div';
}

/** Internal paths use the router, external links open safely in a new tab, empty links render as plain content. */
export function SmartLink({ to, children, className, ariaLabel, fallback = 'span' }: SmartLinkProps) {
  const url = (to ?? '').trim();
  if (!url) {
    const Tag = fallback;
    return <Tag className={className}>{children}</Tag>;
  }
  if (isExternal(url)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={className} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  if (/^(tel:|mailto:|#)/i.test(url)) {
    return (
      <a href={url} className={className} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return (
    <Link to={url} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
