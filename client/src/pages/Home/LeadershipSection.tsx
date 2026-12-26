import { Phone } from 'lucide-react';
import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { InstagramIcon } from '@/components/common/BrandIcons';
import { Img } from '@/components/common/Img';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { Leader, SectionHead } from '@/types';
import { instagramHandle, instagramUrl, telHref } from '@/utils/format';

export function LeaderCard({ leader }: { leader: Pick<Leader, 'name' | 'role' | 'description' | 'photo' | 'instagram' | 'phone'> }) {
  return (
    <div className="group card card-hover relative h-full overflow-hidden px-6 pt-9 pb-7 text-center">
      <span className="pointer-events-none absolute top-2 right-4 font-display text-7xl leading-none text-fg/[0.04]" aria-hidden="true">
        {leader.role}
      </span>
      <div className="relative mx-auto h-44 w-44">
        <div className="absolute -inset-2 rounded-full ring-gradient opacity-0 blur-xl transition-opacity duration-700 group-hover:opacity-70" />
        <div className="absolute inset-0 rounded-full ring-gradient group-hover:animate-spin-slow" />
        <div className="absolute inset-[5px] overflow-hidden rounded-full border-4 border-surface bg-ink">
          <Img src={leader.photo} alt={leader.name} variant="thumb" className="img-zoom h-full w-full object-cover" />
        </div>
      </div>
      <p className="mt-6 inline-flex rounded-full bg-linear-to-r from-brand to-accent px-4 py-1 font-heading text-[11px] tracking-[0.25em] text-white uppercase">
        {leader.role}
      </p>
      <h3 className="display mt-3 text-3xl">{leader.name}</h3>
      {leader.description && <p className="mt-2 text-sm leading-relaxed text-muted">{leader.description}</p>}
      {(leader.instagram || leader.phone) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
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
        <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
