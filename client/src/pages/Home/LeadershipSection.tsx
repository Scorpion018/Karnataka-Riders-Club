import { Phone } from 'lucide-react';
import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { InstagramIcon } from '@/components/common/BrandIcons';
import { Img } from '@/components/common/Img';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { Leader, SectionHead } from '@/types';
import { instagramHandle, instagramUrl, telHref } from '@/utils/format';

export function LeaderCard({ leader }: { leader: Pick<Leader, 'name' | 'role' | 'description' | 'photo' | 'instagram' | 'phone'> }) {
  return (
    <div className="group card card-hover relative h-full overflow-hidden px-3 pt-4 pb-4 text-center sm:px-6 sm:pt-8 sm:pb-7">
      <span className="pointer-events-none absolute top-2 right-3 font-display text-5xl leading-none text-fg/[0.04] sm:right-4 sm:text-7xl" aria-hidden="true">
        {leader.role}
      </span>
      <div className="relative mx-auto h-24 w-24 sm:h-32 sm:w-32 lg:h-44 lg:w-44">
        <div className="absolute -inset-2 rounded-full ring-gradient opacity-0 blur-xl transition-opacity duration-700 group-hover:opacity-70" />
        <div className="absolute inset-0 rounded-full ring-gradient group-hover:animate-spin-slow" />
        <div className="absolute inset-[5px] overflow-hidden rounded-full border-4 border-surface bg-ink">
          <Img src={leader.photo} alt={leader.name} variant="thumb" className="img-zoom h-full w-full object-cover" />
        </div>
      </div>
      <p className="mt-3 inline-flex rounded-full bg-linear-to-r from-brand to-accent px-3 py-1 font-heading text-[9px] tracking-[0.16em] text-white uppercase sm:mt-5 sm:px-4 sm:text-[11px] sm:tracking-[0.25em]">
        {leader.role}
      </p>
      <h3 className="display mt-2 text-xl leading-tight sm:mt-3 sm:text-3xl">{leader.name}</h3>
      {leader.description && <p className="mt-1 text-xs leading-snug text-muted sm:mt-2 sm:text-sm sm:leading-relaxed">{leader.description}</p>}
      {(leader.instagram || leader.phone) && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:mt-5 sm:gap-2">
          {leader.instagram && (
            <a href={instagramUrl(leader.instagram)} target="_blank" rel="noopener noreferrer" className="chip transition hover:border-instagram hover:text-instagram">
              <InstagramIcon className="h-3.5 w-3.5" /> {instagramHandle(leader.instagram)}
            </a>
          )}
          {leader.phone && (
            <a href={telHref(leader.phone)} className="chip transition hover:border-brand hover:text-brand">
              <Phone className="h-3.5 w-3.5" /> {leader.phone}
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function LeadershipSection({ head, leaders }: { head: SectionHead; leaders: Leader[] }) {
  return (
    <section className="section relative overflow-hidden" aria-labelledby="leadership-heading">
      <div className="pointer-events-none absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <div id="leadership-heading">
          <SectionHeading eyebrow="Club Leadership" title={head.heading || 'THE PEOPLE BEHIND THE RIDE'} subtitle={head.subtitle} />
        </div>
        <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:mt-14 lg:grid-cols-4 lg:gap-6">
          {leaders.map((leader) => (
            <StaggerItem key={leader.id}>
              <LeaderCard leader={leader} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
