import { ArrowRight, ExternalLink, Flag, MapPin, Navigation } from 'lucide-react';
import { Img } from '@/components/common/Img';
import { SmartLink } from '@/components/common/SmartLink';
import type { Ride, RideStatus } from '@/types';
import { cn, formatDateRange } from '@/utils/format';

const STATUS: Record<RideStatus, { label: string; className: string }> = {
  upcoming: { label: 'Upcoming', className: 'bg-accent text-white' },
  ongoing: { label: 'Ongoing', className: 'bg-sky-500 text-white' },
  completed: { label: 'Completed', className: 'bg-emerald-600 text-white' },
  cancelled: { label: 'Cancelled', className: 'bg-zinc-600 text-white line-through' },
};

export function RideStatusBadge({ status, className }: { status: RideStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-heading text-[11px] tracking-[0.18em] uppercase shadow-lg', s.className, className)}>
      {status === 'ongoing' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}
      {s.label}
    </span>
  );
}

export function rideHref(ride: Pick<Ride, 'externalUrl' | 'slug'>): string {
  return ride.externalUrl || `/rides/${ride.slug}`;
}

function DateBlock({ date }: { date: string }) {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return (
    <span className="flex flex-col items-center rounded-2xl bg-black/55 px-3 py-2 text-white backdrop-blur-md">
      <span className="font-display text-3xl leading-none">{String(d.getDate()).padStart(2, '0')}</span>
      <span className="font-heading text-[10px] tracking-[0.25em] uppercase">{d.toLocaleString('en-IN', { month: 'short' })}</span>
      <span className="text-[10px] opacity-70">{d.getFullYear()}</span>
    </span>
  );
}

export function RideCard({ ride, large }: { ride: Ride; large?: boolean }) {
  const external = Boolean(ride.externalUrl);
  return (
    <SmartLink to={rideHref(ride)} className="group card card-hover flex h-full flex-col overflow-hidden" ariaLabel={`${ride.title}${external ? ' (opens external link)' : ''}`}>
      <span className={cn('relative block overflow-hidden', large ? 'aspect-[16/9]' : 'aspect-[16/10]')}>
        <Img src={ride.banner} alt={ride.title} variant={large ? 'large' : 'thumb'} className="img-zoom h-full w-full object-cover" />
        <span className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/20" />
        <span className="absolute top-4 left-4">
          <RideStatusBadge status={ride.status} />
        </span>
        <span className="absolute top-4 right-4">
          <DateBlock date={ride.date} />
        </span>
        {ride.distanceKm > 0 && (
          <span className="absolute bottom-4 left-4 font-display text-2xl tracking-wide text-white">
            {ride.distanceKm.toLocaleString('en-IN')} <span className="text-sm">KM</span>
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="text-xs font-medium tracking-wider text-muted uppercase">{formatDateRange(ride.date, ride.endDate)}</span>
        <span className={cn('mt-2 font-heading font-semibold tracking-wide uppercase transition-colors group-hover:text-brand', large ? 'text-2xl' : 'text-xl')}>
          {ride.title}
        </span>
        {ride.location && (
          <span className="mt-2 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="h-4 w-4 text-brand" /> {ride.location}
          </span>
        )}
        {(ride.startPoint || ride.destination) && (
          <span className="mt-3 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-xs text-fg/80">
            <Navigation className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate">{ride.startPoint || '—'}</span>
            <span className="text-muted">→</span>
            <Flag className="h-3.5 w-3.5 shrink-0 text-brand" />
            <span className="truncate">{ride.destination || '—'}</span>
          </span>
        )}
        {ride.description && <span className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{ride.description}</span>}
        <span className="mt-auto flex items-center gap-2 pt-5 font-heading text-xs tracking-[0.2em] uppercase transition-colors group-hover:text-brand">
          {external ? (
            <>
              Open ride link <ExternalLink className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ride details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </span>
      </span>
    </SmartLink>
  );
}
