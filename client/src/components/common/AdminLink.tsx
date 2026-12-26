import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ADMIN_URL } from '@/config/site';

interface AdminLinkProps {
  className?: string;
  onClick?: () => void;
  'aria-label'?: string;
  children: ReactNode;
}

/** Admin entry point: the /admin dashboard, an external editor (static site), or nothing. */
export function AdminLink({ children, ...props }: AdminLinkProps) {
  if (!ADMIN_URL) return null;
  if (/^https?:\/\//i.test(ADMIN_URL)) {
    return (
      <a href={ADMIN_URL} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link to={ADMIN_URL} {...props}>
      {children}
    </Link>
  );
}
