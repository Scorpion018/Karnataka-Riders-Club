import { ArrowUpRight, Link2, Phone } from 'lucide-react';
import type { ComponentType } from 'react';
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from '@/components/common/BrandIcons';
import { Img } from '@/components/common/Img';
import type { ContactCardData, ContactType } from '@/types';
import { cn, isExternal, telHref } from '@/utils/format';

const STYLES: Record<ContactType, { Icon: ComponentType<{ className?: string }>; gradient: string; label: string }> = {
  whatsapp: { Icon: WhatsAppIcon, gradient: 'from-[#075e54] via-[#128c7e] to-[#25d366]', label: 'Join on WhatsApp' },
  youtube: { Icon: YoutubeIcon, gradient: 'from-[#5c0011] via-[#b3001b] to-[#ff0033]', label: 'Watch on YouTube' },
  instagram: { Icon: InstagramIcon, gradient: 'from-[#405de6] via-[#c13584] to-[#fd1d1d]', label: 'Follow on Instagram' },
  facebook: { Icon: FacebookIcon, gradient: 'from-[#0a2b55] via-[#1877f2] to-[#6fb7ff]', label: 'Follow on Facebook' },
  phone: { Icon: Phone, gradient: 'from-brand-700 via-brand to-accent', label: 'Call now' },
  custom: { Icon: Link2, gradient: 'from-charcoal via-zinc-800 to-zinc-700', label: 'Open link' },
};

export function contactHref(card: Pick<ContactCardData, 'type' | 'url'>): string {
  const url = card.url.trim();
  if (!url) return '';
  if (card.type === 'phone' && !/^tel:/i.test(url)) return telHref(url);
  return url;
}

export function ContactCard({ card }: { card: ContactCardData }) {
  const { Icon, gradient, label } = STYLES[card.type] ?? STYLES.custom;
  const href = contactHref(card);
  const big = card.size === 'large';

  return (
    <a
      href={href || undefined}
      target={isExternal(href) ? '_blank' : undefined}
      rel={isExternal(href) ? 'noopener noreferrer' : undefined}
      className={cn(
        'group relative isolate flex w-full flex-col justify-between overflow-hidden rounded-[1.75rem] p-4 text-white shadow-xl transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl sm:min-h-[220px] sm:p-8',
        big ? 'min-h-[180px]' : 'min-h-[150px]',
        !href && 'pointer-events-none opacity-70',
      )}
      aria-label={`${card.title} — ${label}`}
    >
      <div className={cn('absolute inset-0 -z-20 bg-linear-to-br', gradient)} />
      {card.image && (
        <>
          <Img src={card.image} alt="" variant="large" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110" />
          <div className={cn('absolute inset-0 -z-10 bg-linear-to-br opacity-85 mix-blend-multiply', gradient)} />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
        </>
      )}
      <div className="absolute -top-16 -right-16 -z-10 h-56 w-56 animate-drift rounded-full bg-white/15 blur-2xl" />
      <div className="absolute -bottom-20 -left-10 -z-10 h-48 w-48 rounded-full bg-black/20 blur-2xl transition-transform duration-700 group-hover:translate-x-10" />

      <div className="flex items-start justify-between">
        <span
          className={cn(
            'flex items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-6deg]',
            big ? 'h-14 w-14 sm:h-20 sm:w-20' : 'h-10 w-10 sm:h-14 sm:w-14',
          )}
        >
          <Icon className={big ? 'h-7 w-7 sm:h-10 sm:w-10' : 'h-5 w-5 sm:h-7 sm:w-7'} />
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-ink sm:h-11 sm:w-11">
          <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
      </div>
      <div className="mt-5 sm:mt-8">
        <h3 className={cn('display', big ? 'text-3xl sm:text-5xl lg:text-6xl' : 'text-xl sm:text-3xl lg:text-4xl')}>{card.title}</h3>
        {card.description && <p className={cn('mt-2 max-w-md text-white/85', big ? 'text-sm sm:text-base' : 'text-xs sm:text-sm')}>{card.description}</p>}
        <span className="mt-3 inline-flex font-heading text-[10px] tracking-[0.2em] text-white/80 uppercase sm:mt-4 sm:text-xs sm:tracking-[0.25em]">{label}</span>
      </div>
    </a>
  );
}
