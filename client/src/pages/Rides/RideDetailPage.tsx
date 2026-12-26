import { ArrowLeft, CalendarDays, ExternalLink, Flag, MapPin, Navigation, Route } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Reveal } from '@/components/animations/Reveal';
import { RideStatusBadge } from '@/components/cards/RideCard';
import { SafeHtml } from '@/components/common/SafeHtml';
import { SEO } from '@/components/common/SEO';
import { ErrorState, Skeleton } from '@/components/common/Skeleton';
import { PageHero } from '@/components/layout/PageHero';
import { useFetch } from '@/hooks/useFetch';
import type { Ride } from '@/types';
import { formatDateRange } from '@/utils/format';
import { NotFoundPage } from '../NotFoundPage';

function Meta({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="card flex items-start gap-4 p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">{icon}</span>
      <div>
        <p className="text-[11px] font-semibold tracking-widest text-muted uppercase">{label}</p>
        <p className="mt-0.5 font-medium">{value}</p>
      </div>
    </div>
  );
}

export function RideDetailPage() {
  const { slug = '' } = useParams();
  const { data: ride, error, reload } = useFetch<Ride>(`/api/rides/${encodeURIComponent(slug)}`);

  if (error?.status === 404) return <NotFoundPage message="This ride could not be found." />;
  if (!ride) {
    return (
      <div className="container-x pt-32 pb-20">
        {error ? <ErrorState message={error.message} onRetry={reload} /> : <Skeleton className="h-[60vh] rounded-[2rem]" />}
      </div>
    );
  }

  return (
    <>
      <SEO title={ride.title} description={ride.description} image={ride.banner} type="article" />
      <PageHero eyebrow={ride.location || 'Ride'} title={ride.title} subtitle={ride.description} image={ride.banner}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <RideStatusBadge status={ride.status} />
          <span className="chip border-white/20 bg-white/10 text-white">
            <CalendarDays className="h-3.5 w-3.5" /> {formatDateRange(ride.date, ride.endDate)}
          </span>
        </div>
      </PageHero>

      <div className="container-x grid gap-12 py-16 lg:grid-cols-3 lg:py-20">
        <Reveal className="space-y-4 lg:order-2">
          <Meta icon={<CalendarDays className="h-5 w-5" />} label="Date" value={formatDateRange(ride.date, ride.endDate)} />
          <Meta icon={<MapPin className="h-5 w-5" />} label="Location" value={ride.location} />
          <Meta icon={<Navigation className="h-5 w-5" />} label="Starting point" value={ride.startPoint} />
          <Meta icon={<Flag className="h-5 w-5" />} label="Destination" value={ride.destination} />
          <Meta icon={<Route className="h-5 w-5" />} label="Distance" value={ride.distanceKm > 0 ? `${ride.distanceKm.toLocaleString('en-IN')} km` : ''} />
          {ride.externalUrl && (
            <a href={ride.externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
              Open ride link <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </Reveal>
        <Reveal className="lg:order-1 lg:col-span-2" delay={0.1}>
          {ride.content ? <SafeHtml html={ride.content} /> : <p className="text-muted">More details about this ride will be shared soon.</p>}
          <Link to="/rides" className="btn btn-outline group mt-12">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> All rides
          </Link>
        </Reveal>
      </div>
    </>
  );
}
