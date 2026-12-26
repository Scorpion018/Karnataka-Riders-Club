import { ArrowRight, Star } from 'lucide-react';
import { Img } from '@/components/common/Img';
import { cn } from '@/utils/format';

interface ProfileCardProps {
  name: string;
  photo: string;
  subtitle?: string;
  text?: string;
  featured?: boolean;
  onClick?: () => void;
  ctaLabel?: string;
  className?: string;
}

/** Member / partner card: name on top, circular photo with animated gradient ring, title and short intro. */
export function ProfileCard({ name, photo, subtitle, text, featured, onClick, ctaLabel = 'View profile', className }: ProfileCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('group card card-hover relative flex h-full w-full flex-col items-center overflow-hidden px-6 pt-7 pb-6 text-center', className)}
      aria-label={`${name}${subtitle ? `, ${subtitle}` : ''} — ${ctaLabel}`}
    >
      <span className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-brand/0 blur-3xl transition-all duration-700 group-hover:bg-brand/25" />
      {featured && (
        <span className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-accent" title="Featured">
          <Star className="h-3.5 w-3.5 fill-current" />
        </span>
      )}
      <h3 className="display relative line-clamp-1 text-[1.7rem] transition-colors duration-300 group-hover:text-brand">{name}</h3>
      <span className="relative mt-5 block h-36 w-36">
        <span className="absolute inset-0 rounded-full ring-gradient opacity-80 transition-opacity duration-500 group-hover:animate-spin-slow group-hover:opacity-100" />
        <span className="absolute inset-[3px] overflow-hidden rounded-full border-[3px] border-surface bg-ink">
          <Img src={photo} alt={name} variant="thumb" className="img-zoom h-full w-full object-cover" />
        </span>
      </span>
      {subtitle && (
        <span className="relative mt-5 inline-flex rounded-full border border-brand/25 bg-brand/10 px-3 py-1 font-heading text-[11px] tracking-[0.2em] text-brand uppercase">
          {subtitle}
        </span>
      )}
      {text && <span className="relative mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{text}</span>}
      <span className="relative mt-auto flex items-center gap-2 pt-5 font-heading text-xs tracking-[0.2em] text-fg/70 uppercase transition-colors group-hover:text-brand">
        {ctaLabel} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </button>
  );
}
