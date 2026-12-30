import { Info, Route, Timer, UsersRound } from 'lucide-react';
import { CountUp } from '@/components/animations/CountUp';
import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { HomepagePayload, SectionHead } from '@/types';

const ITEMS = [
  { key: 'riders', Icon: UsersRound },
  { key: 'rides', Icon: Route },
  { key: 'years', Icon: Timer },
] as const;

export function StatsSection({ head, isDemo, stats }: { head: SectionHead; isDemo: boolean; stats: HomepagePayload['stats'] }) {
  return (
    <section className="section relative overflow-hidden" aria-labelledby="stats-heading">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-linear-to-r from-transparent via-brand/40 to-transparent" aria-hidden="true" />
      <div className="container-x relative">
        {head.heading && (
          <div id="stats-heading">
            <SectionHeading eyebrow="By The Numbers" title={head.heading} subtitle={head.subtitle} />
          </div>
        )}
        <Stagger className="mt-8 grid grid-cols-3 gap-2 sm:mt-10 sm:gap-4 lg:mt-14 lg:gap-6">
          {ITEMS.map(({ key, Icon }) => {
            const stat = stats[key];
            return (
              <StaggerItem key={key}>
                <div className="group card card-hover relative h-full overflow-hidden p-3 text-center sm:p-6 lg:p-10">
                  <span className="pointer-events-none absolute -bottom-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-brand/15 blur-3xl transition-all duration-700 group-hover:bg-brand/30" />
                  <span className="relative mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 sm:h-14 sm:w-14 sm:rounded-2xl lg:h-16 lg:w-16">
                    <Icon className="h-5 w-5 sm:h-7 sm:w-7 lg:h-8 lg:w-8" />
                  </span>
                  <p className="relative mt-4 font-display text-4xl leading-none sm:mt-5 sm:text-6xl lg:mt-6 lg:text-8xl">
                    <CountUp value={stat.value} suffix={stat.suffix} className="text-gradient" />
                  </p>
                  <p className="relative mt-2 font-heading text-[9px] tracking-[0.08em] text-muted uppercase sm:mt-3 sm:text-xs sm:tracking-[0.2em] lg:text-sm lg:tracking-[0.3em]">{stat.label}</p>
                  {isDemo && stat.mode === 'manual' && (
                    <span className="relative mt-4 inline-flex rounded-full border border-dashed border-accent/50 px-3 py-0.5 text-[10px] tracking-widest text-accent uppercase">
                      Demo value
                    </span>
                  )}
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
        {isDemo && (
          <p className="mt-5 flex items-center justify-center gap-2 text-center text-[10px] text-muted sm:mt-8 sm:text-xs">
            <Info className="h-4 w-4 text-accent" /> Demonstration figures — administrators can enter real values or calculate them automatically.
          </p>
        )}
      </div>
    </section>
  );
}
