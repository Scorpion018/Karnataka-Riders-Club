import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Reveal } from '@/components/animations/Reveal';
import { AdminLink } from '@/components/common/AdminLink';
import { WhatsAppIcon } from '@/components/common/BrandIcons';
import { SmartLink } from '@/components/common/SmartLink';
import { SocialLinks } from '@/components/navigation/SocialLinks';
import { ADMIN_URL } from '@/config/site';
import { useSettings } from '@/hooks/useSettings';
import { telHref } from '@/utils/format';
import { SiteLogo } from './SiteLogo';

export function Footer() {
  const settings = useSettings();
  const nav = settings.nav.filter((item) => item.visible);
  const year = new Date().getFullYear();
  const whatsapp = settings.contact.whatsapp || settings.social.whatsapp;

  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg-soft">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute right-0 bottom-0 select-none font-display text-[18vw] leading-none text-fg/[0.03]" aria-hidden="true">
        {settings.shortName || 'KRC'}
      </div>

      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <Reveal className="lg:col-span-4">
          <SiteLogo settings={settings} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{settings.footer.about || settings.description}</p>
          <SocialLinks social={settings.social} className="mt-6 text-fg" />
        </Reveal>

        <Reveal className="lg:col-span-3" delay={0.05}>
          <h2 className="font-heading text-sm tracking-[0.25em] text-fg uppercase">Explore</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm lg:grid-cols-1">
            {nav.map((item) => (
              <li key={item.id}>
                <SmartLink to={item.path} className="text-muted transition-colors hover:text-brand">
                  {item.label}
                </SmartLink>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="lg:col-span-3" delay={0.1}>
          <h2 className="font-heading text-sm tracking-[0.25em] text-fg uppercase">Get In Touch</h2>
          <ul className="mt-5 space-y-4 text-sm">
            {settings.contact.phone && (
              <li>
                <a href={telHref(settings.contact.phone)} className="flex items-center gap-3 text-muted transition-colors hover:text-brand">
                  <Phone className="h-4 w-4 text-brand" /> {settings.contact.phone}
                </a>
              </li>
            )}
            {whatsapp && (
              <li>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-muted transition-colors hover:text-brand">
                  <WhatsAppIcon className="h-4 w-4 text-whatsapp" /> WhatsApp Community
                </a>
              </li>
            )}
            {settings.contact.email && (
              <li>
                <a href={`mailto:${settings.contact.email}`} className="flex items-center gap-3 text-muted transition-colors hover:text-brand">
                  <Mail className="h-4 w-4 text-brand" /> {settings.contact.email}
                </a>
              </li>
            )}
            {settings.contact.address && (
              <li className="flex items-start gap-3 text-muted">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {settings.contact.address}
              </li>
            )}
          </ul>
        </Reveal>

        <Reveal className="lg:col-span-2" delay={0.15}>
          <h2 className="font-heading text-sm tracking-[0.25em] text-fg uppercase">Legal</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link to="/privacy" className="text-muted transition-colors hover:text-brand">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="text-muted transition-colors hover:text-brand">
                Terms &amp; Conditions
              </Link>
            </li>
            {ADMIN_URL && (
              <li>
                <AdminLink className="text-muted transition-colors hover:text-brand">Admin Login</AdminLink>
              </li>
            )}
          </ul>
        </Reveal>
      </div>

      <div className="relative border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-muted sm:flex-row">
          <p>
            {settings.footer.copyright || `© ${settings.siteName}`} {year}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex items-center gap-2 font-heading tracking-widest uppercase transition-colors hover:text-brand"
          >
            Back to top
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line transition-transform group-hover:-translate-y-1">
              <ArrowUp className="h-4 w-4" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
