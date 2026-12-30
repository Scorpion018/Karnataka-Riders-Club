import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Lock, Menu, Phone, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AdminLink } from '@/components/common/AdminLink';
import { Img } from '@/components/common/Img';
import { LogoMark } from '@/components/common/LogoMark';
import { SmartLink } from '@/components/common/SmartLink';
import { SocialLinks } from '@/components/navigation/SocialLinks';
import { ThemeToggle } from '@/components/navigation/ThemeToggle';
import { useSettings } from '@/hooks/useSettings';
import type { NavItem, Settings } from '@/types';
import { cn, isExternal, telHref } from '@/utils/format';
import { MobileNav } from './MobileNav';
import { SiteLogo } from './SiteLogo';

export function isActivePath(pathname: string, path: string) {
  if (path === '/') return pathname === '/';
  return pathname === path || pathname.startsWith(`${path}/`);
}

function DesktopNavItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActivePath(pathname, item.path);
  const content = (
    <>
      <span className="relative z-10">{item.label}</span>
      {active && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-x-2 -bottom-0.5 h-[2px] rounded-full bg-linear-to-r from-brand to-accent"
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        />
      )}
      <span className="absolute inset-x-2 -bottom-0.5 h-[2px] origin-left scale-x-0 rounded-full bg-current/40 transition-transform duration-300 group-hover:scale-x-100" />
    </>
  );
  if (isExternal(item.path)) {
    return (
      <a href={item.path} target="_blank" rel="noopener noreferrer" className="nav-link group opacity-85 hover:opacity-100">
        {content}
      </a>
    );
  }
  return (
    <NavLink to={item.path} end={item.path === '/'} className={cn('nav-link group', active ? 'opacity-100' : 'opacity-75 hover:opacity-100')}>
      {content}
    </NavLink>
  );
}

function ClubCard({ settings }: { settings: Settings }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const years = Math.max(0, new Date().getFullYear() - settings.foundingYear);
  const image = settings.clubCard.image || settings.logo;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full p-[2px] ring-gradient transition-transform duration-300 hover:scale-105"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="About the club"
      >
        <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-ink">
          {image ? <Img src={image} alt="" variant="thumb" className="h-full w-full object-cover" /> : <LogoMark className="h-6 w-6" />}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Club information"
            className="absolute top-full -right-12 mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border border-line bg-surface text-fg shadow-2xl xl:right-0"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative h-20 bg-linear-to-br from-brand-700 via-brand to-accent">
              <div className="noise absolute inset-0" />
            </div>
            <div className="-mt-10 px-5 pb-5">
              <div className="relative z-10 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-surface bg-ink">
                {image ? <Img src={image} alt="" variant="thumb" className="h-full w-full object-cover" /> : <LogoMark className="h-11 w-11" />}
              </div>
              <p className="mt-3 font-display text-2xl tracking-wide uppercase">{settings.clubCard.title || settings.siteName}</p>
              {settings.tagline && <p className="text-xs tracking-widest text-brand uppercase">{settings.tagline}</p>}
              {settings.clubCard.text && <p className="mt-3 text-sm leading-relaxed text-muted">{settings.clubCard.text}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip">
                  <CalendarDays className="h-3.5 w-3.5" /> {settings.clubCard.sinceLabel} {settings.foundingYear}
                </span>
                {years > 0 && <span className="chip">{settings.clubCard.yearsText.replaceAll('{years}', String(years))}</span>}
              </div>
              <div className="mt-5 flex gap-2">
                <SmartLink to={settings.clubCard.joinUrl} className="btn btn-primary btn-sm flex-1">
                  {settings.clubCard.joinLabel}
                </SmartLink>
                {settings.contact.phone && (
                  <a href={telHref(settings.contact.phone)} className="btn btn-outline btn-sm" aria-label="Call the club">
                    <Phone className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Header() {
  const settings = useSettings();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const nav = settings.nav.filter((item) => item.visible);
  const solid = scrolled || menuOpen;

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color,color] duration-500',
          solid
            ? 'border-b border-line bg-bg/85 text-fg shadow-[0_10px_40px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xl'
            : 'border-b border-transparent bg-linear-to-b from-black/70 via-black/30 to-transparent text-white',
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-3 px-4 sm:px-6 lg:h-20 lg:px-8">
          <SiteLogo settings={settings} className="mr-auto xl:mr-0" />

          <nav aria-label="Main navigation" className="hidden flex-1 justify-center xl:flex">
            <ul className="flex items-center">
              {nav.map((item) => (
                <li key={item.id}>
                  <DesktopNavItem item={item} pathname={pathname} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <SocialLinks social={settings.social} className="hidden 2xl:flex" size="sm" />
            <ThemeToggle />
            <ClubCard settings={settings} />
            <AdminLink
              className="hidden h-10 items-center gap-2 rounded-full border border-current/15 px-4 font-heading text-xs tracking-widest uppercase transition hover:border-accent hover:text-accent lg:flex"
              aria-label="Admin login"
            >
              <Lock className="h-3.5 w-3.5" /> Admin
            </AdminLink>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-current/15 transition hover:border-accent hover:text-accent xl:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              {menuOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>
          </div>
        </div>
      </header>
      <MobileNav open={menuOpen} onClose={closeMenu} nav={nav} settings={settings} pathname={pathname} />
    </>
  );
}
