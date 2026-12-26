import { ArrowRight, BadgeCheck, CalendarDays, Flag, HeartHandshake, Mountain, Route, ShieldCheck, UsersRound } from 'lucide-react';
import { ParallaxImage } from '@/components/animations/ParallaxImage';
import { Reveal, Stagger, StaggerItem } from '@/components/animations/Reveal';
import { SmartLink } from '@/components/common/SmartLink';
import type { Homepage } from '@/types';

const ICONS = [UsersRound, Route, BadgeCheck, Mountain, CalendarDays, ShieldCheck, HeartHandshake, Flag];

export function WhyChooseSection({ why }: { why: Homepage['why'] }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-24 text-white lg:py-32" aria-labelledby="why-heading">
      <ParallaxImage src={why.image} alt="" className="-z-20" strength={14} />
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-black/95 via-black/80 to-brand-700/50" />
      <div className="pointer-events-none absolute -top-32 right-0 -z-10 h-[30rem] w-[30rem] animate-drift rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />

      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal direction="right">
          <p className="eyebrow text-accent">Why Choose Us</p>
          <h2 id="why-heading" className="display mt-4 text-6xl sm:text-7xl lg:text-8xl">
            {why.heading || 'WHY RIDE WITH US?'}
          </h2>
          {why.intro && <p className="mt-6 font-heading text-xl tracking-wide text-accent uppercase sm:text-2xl">{why.intro}</p>}
          {why.description && <p className="mt-5 max-w-xl leading-relaxed whitespace-pre-line text-white/75">{why.description}</p>}
          {why.ctaText && why.ctaUrl && (
            <SmartLink to={why.ctaUrl} className="btn btn-primary group mt-9">
              {why.ctaText}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </SmartLink>
          )}
        </Reveal>

        <Stagger className="grid gap-4 sm:grid-cols-2">
          {why.benefits.map((benefit, index) => {
            const Icon = ICONS[index % ICONS.length]!;
            return (
              <StaggerItem key={benefit.id}>
                <div className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-accent/50 hover:bg-white/10">
                  <span className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-brand/0 blur-2xl transition-all duration-500 group-hover:bg-brand/40" />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-brand to-accent shadow-lg shadow-brand/30 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-8deg]">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="relative mt-5 font-heading text-lg font-semibold tracking-wide uppercase">{benefit.title}</h3>
                  {benefit.description && <p className="relative mt-2 text-sm leading-relaxed text-white/65">{benefit.description}</p>}
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
