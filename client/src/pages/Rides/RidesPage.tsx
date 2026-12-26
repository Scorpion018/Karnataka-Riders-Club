import { ArrowUpRight, Flag, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Reveal, Stagger, StaggerItem } from '@/components/animations/Reveal';
import { RideCard, RideStatusBadge, rideHref } from '@/components/cards/RideCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import { SEO } from '@/components/common/SEO';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/common/Skeleton';
import { SmartLink } from '@/components/common/SmartLink';
import { PageHero } from '@/components/layout/PageHero';
import { useFetch } from '@/hooks/useFetch';
import { useSettings } from '@/hooks/useSettings';
import type { Ride } from '@/types';
import { cn, formatDate, todayISO } from '@/utils/format';

type Filter = 'all' | 'upcoming' | 'completed';
const RECENT_COUNT = 6;

export function isUpcomingRide(ride: Ride, today = todayISO()): boolean {
  if (ride.status === 'upcoming' || ride.status === 'ongoing') return true;
  if (ride.status === 'cancelled') return false;
  return (ride.endDate || ride.date) >= today && ride.status !== 'completed';
}

export function splitRides(rides: Ride[], filter: Filter, today = todayISO()) {
  const matches = rides.filter((r) => {
    if (filter === 'upcoming') return isUpcomingRide(r, today);
    if (filter === 'completed') return r.status === 'completed';
    return true;
  });
  const featured = matches.filter((r) => r.featured).sort((a, b) => a.order - b.order);
  const featuredIds = new Set(featured.map((r) => r.id));
  const rest = matches.filter((r) => !featuredIds.has(r.id));
  const upcoming = rest.filter((r) => isUpcomingRide(r, today)).sort((a, b) => a.date.localeCompare(b.date));
  const past = rest.filter((r) => !isUpcomingRide(r, today)).sort((a, b) => b.date.localeCompare(a.date));
  return { featured, upcoming, latest: past.slice(0, RECENT_COUNT), archive: past.slice(RECENT_COUNT), total: matches.length };
}

function ArchiveRow({ ride }: { ride: Ride }) {
  return (
    <SmartLink
      to={rideHref(ride)}
      className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-line px-2 py-5 transition-colors hover:bg-surface sm:grid-cols-[140px_1fr_auto_auto] sm:px-4"
    >
      <span className="font-display text-xl tracking-wide text-muted transition-colors group-hover:text-brand sm:text-2xl">{formatDate(ride.date)}</span>
      <span className="min-w-0">
        <span className="block truncate font-heading text-base font-semibold tracking-wide uppercase sm:text-lg">{ride.title}</span>
        <span className="mt-0.5 flex items-center gap-3 text-xs text-muted">
          {ride.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {ride.location}
            </span>
          )}
          {ride.distanceKm > 0 && (
            <span className="flex items-center gap-1">
              <Flag className="h-3 w-3" /> {ride.distanceKm} km
            </span>
          )}
        </span>
      </span>
      <RideStatusBadge status={ride.status} className="hidden sm:inline-flex" />
      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-all group-hover:rotate-45 group-hover:border-brand group-hover:bg-brand group-hover:text-white">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </SmartLink>
  );
}

function RideGrid({ rides, large }: { rides: Ride[]; large?: boolean }) {
  return (
    <Stagger className={cn('grid gap-6', large ? 'lg:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
      {rides.map((ride) => (
        <StaggerItem key={ride.id}>
          <RideCard ride={ride} large={large} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function RidesPage() {
  const settings = useSettings();
  const { data, error, reload } = useFetch<Ride[]>('/api/rides');
  const [filter, setFilter] = useState<Filter>('all');
  const rides = useMemo(() => data ?? [], [data]);
  const groups = useMemo(() => splitRides(rides, filter), [rides, filter]);
  const counts = useMemo(
    () => ({
      all: rides.length,
      upcoming: rides.filter((r) => isUpcomingRide(r)).length,
      completed: rides.filter((r) => r.status === 'completed').length,
    }),
    [rides],
  );
  const heroImage = settings.pageImages.rides || groups.featured[0]?.banner || rides[0]?.banner;

  return (
    <>
      <SEO title="Rides" description="Upcoming group rides, recent journeys and the complete ride archive of the club." />
      <PageHero eyebrow="On The Road" title="Rides & Journeys" subtitle="Upcoming adventures, recent rides and every road we have travelled together." image={heroImage} />

      <div className="sticky top-16 z-30 border-y border-line bg-bg/85 backdrop-blur-xl lg:top-20">
        <div className="container-x flex items-center gap-2 overflow-x-auto py-3" role="tablist" aria-label="Filter rides">
          {(['all', 'upcoming', 'completed'] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                'relative rounded-full px-5 py-2 font-heading text-xs tracking-[0.2em] whitespace-nowrap uppercase transition-all',
                filter === f ? 'bg-linear-to-r from-brand to-accent text-white shadow-lg shadow-brand/30' : 'text-muted hover:bg-surface-2 hover:text-fg',
              )}
            >
              {f === 'all' ? 'All rides' : f} <span className="ml-1 opacity-70">({counts[f]})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="container-x space-y-20 py-16 lg:py-20">
        {!data && !error && <CardGridSkeleton count={6} />}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {data && groups.total === 0 && <EmptyState title="No rides found" message="There are no rides in this category yet." />}

        {groups.featured.length > 0 && (
          <section aria-labelledby="featured-rides">
            <div id="featured-rides">
              <SectionHeading eyebrow="Featured" title="Featured Rides" align="left" />
            </div>
            <div className="mt-10">
              <RideGrid rides={groups.featured} large />
            </div>
          </section>
        )}

        {groups.upcoming.length > 0 && (
          <section aria-labelledby="upcoming-rides">
            <div id="upcoming-rides">
              <SectionHeading eyebrow="Mark your calendar" title="Upcoming Rides" align="left" />
            </div>
            <div className="mt-10">
              <RideGrid rides={groups.upcoming} />
            </div>
          </section>
        )}

        {groups.latest.length > 0 && (
          <section aria-labelledby="latest-rides">
            <div id="latest-rides">
              <SectionHeading eyebrow="Fresh off the road" title="Latest Rides" align="left" />
            </div>
            <div className="mt-10">
              <RideGrid rides={groups.latest} />
            </div>
          </section>
        )}

        {groups.archive.length > 0 && (
          <section aria-labelledby="archive-rides">
            <div id="archive-rides">
              <SectionHeading eyebrow="Archive" title="Previous Rides" align="left" />
            </div>
            <Reveal className="card mt-10 overflow-hidden">
              {groups.archive.map((ride) => (
                <ArchiveRow key={ride.id} ride={ride} />
              ))}
            </Reveal>
          </section>
        )}
      </div>
    </>
  );
}
