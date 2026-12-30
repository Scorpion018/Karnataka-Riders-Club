import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Lock, Phone } from 'lucide-react';
import { useEffect } from 'react';
import { AdminLink } from '@/components/common/AdminLink';
import { SmartLink } from '@/components/common/SmartLink';
import { SocialLinks } from '@/components/navigation/SocialLinks';
import { ThemeToggle } from '@/components/navigation/ThemeToggle';
import type { NavItem, Settings } from '@/types';
import { cn, telHref } from '@/utils/format';
import { isActivePath } from './Header';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  nav: NavItem[];
  settings: Settings;
  pathname: string;
}

export function MobileNav({ open, onClose, nav, settings, pathname }: MobileNavProps) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 top-16 z-40 bg-black/60 backdrop-blur-sm lg:top-20 xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className="fixed top-16 right-0 bottom-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto border-l border-line bg-bg text-fg lg:top-20 xl:hidden"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <motion.ul
              className="flex-1 px-6 py-6"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
            >
              {nav.map((item, i) => {
                const active = isActivePath(pathname, item.path);
                return (
                  <motion.li
                    key={item.id}
                    variants={{ hidden: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0 } }}
                    className="border-b border-line"
                  >
                    <SmartLink
                      to={item.path}
                      className={cn(
                        'group flex items-center justify-between py-4 font-display text-xl tracking-wide uppercase transition-colors sm:text-2xl',
                        active ? 'text-brand' : 'hover:text-brand',
                      )}
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-sans text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                        {item.label}
                      </span>
                      <ArrowUpRight className="h-5 w-5 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                    </SmartLink>
                  </motion.li>
                );
              })}
            </motion.ul>
            <div className="space-y-5 border-t border-line px-6 py-6">
              <div className="flex items-center justify-between">
                <SocialLinks social={settings.social} />
                <ThemeToggle />
              </div>
              <div className="flex gap-2">
                {settings.contact.phone && (
                  <a href={telHref(settings.contact.phone)} className="btn btn-outline btn-sm flex-1">
                    <Phone className="h-4 w-4" /> Call
                  </a>
                )}
                <AdminLink className="btn btn-outline btn-sm flex-1" onClick={onClose}>
                  <Lock className="h-4 w-4" /> Admin
                </AdminLink>
              </div>
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
