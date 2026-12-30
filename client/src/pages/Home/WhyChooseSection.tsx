import { ArrowRight, BadgeCheck, CalendarDays, Flag, HeartHandshake, Mountain, Route, ShieldCheck, UsersRound } from 'lucide-react';
import { ParallaxImage } from '@/components/animations/ParallaxImage';
import { Reveal, Stagger, StaggerItem } from '@/components/animations/Reveal';
import { SmartLink } from '@/components/common/SmartLink';
import type { Homepage } from '@/types';

const ICONS = [UsersRound, Route, BadgeCheck, Mountain, CalendarDays, ShieldCheck, HeartHandshake, Flag];

export function WhyChooseSection({ why }: { why: Homepage['why'] }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-16 text-white lg:py-32" aria-labelledby="why-heading">
      <ParallaxImage src={why.image} alt="" className="-z-20" strength={14} />
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-black/95 via-black/80 to-brand-700/50" />
      <div className="pointer-events-none absolute -top-32 right-0 -z-10 h-[30rem] w-[30rem] animate-drift rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />

      <div className="container-x grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
        <Reveal direction="right">
          <p className="eyebrow text-accent">Why Choose Us</p>
          <h2 id="why-heading" className="display mt-3 text-4xl sm:mt-4 sm:text-7xl lg:text-8xl">
            {why.heading || 'WHY RIDE WITH US?'}
          </h2>
          {why.intro && <p className="mt-4 font-heading text-lg tracking-wide text-accent uppercase sm:mt-6 sm:text-2xl">{why.intro}</p>}
          {why.description && <p className="mt-4 max-w-xl text-sm leading-relaxed whitespace-pre-line text-white/75 sm:mt-5 sm:text-base">{why.description}</p>}
          {why.ctaText && why.ctaUrl && (
            <SmartLink to={why.ctaUrl} className="btn btn-primary group mt-6 sm:mt-9">
              {why.ctaText}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </SmartLink>
          )}
        </Reveal>

        <Stagger className="grid grid-cols-2 gap-3 sm:gap-4">
          {why.benefits.map((benefit, index) => {
            const Icon = ICONS[index % ICONS.length]!;
            return (
              <StaggerItem key={benefit.id}>
                <div className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-accent/50 hover:bg-white/10 sm:rounded-3xl sm:p-6">
                  <span className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-brand/0 blur-2xl transition-all duration-500 group-hover:bg-brand/40" />
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-brand to-accent shadow-lg shadow-brand/30 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-8deg] sm:h-12 sm:w-12 sm:rounded-2xl">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <h3 className="relative mt-3 font-heading text-sm font-semibold tracking-wide uppercase sm:mt-5 sm:text-lg">{benefit.title}</h3>
                  {benefit.description && <p className="relative mt-1 text-xs leading-snug text-white/65 sm:mt-2 sm:text-sm sm:leading-relaxed">{benefit.description}</p>}
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
