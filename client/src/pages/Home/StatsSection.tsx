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
        <Stagger className="mt-14 grid gap-6 sm:grid-cols-3">
          {ITEMS.map(({ key, Icon }) => {
            const stat = stats[key];
            return (
              <StaggerItem key={key}>
                <div className="group card card-hover relative h-full overflow-hidden p-8 text-center sm:p-10">
                  <span className="pointer-events-none absolute -bottom-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-brand/15 blur-3xl transition-all duration-700 group-hover:bg-brand/30" />
                  <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-brand/30 bg-brand/10 text-brand transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                    <Icon className="h-8 w-8" />
                  </span>
                  <p className="relative mt-6 font-display text-7xl leading-none sm:text-8xl">
                    <CountUp value={stat.value} suffix={stat.suffix} className="text-gradient" />
                  </p>
                  <p className="relative mt-3 font-heading text-sm tracking-[0.3em] text-muted uppercase">{stat.label}</p>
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
          <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-muted">
            <Info className="h-4 w-4 text-accent" /> Demonstration figures — administrators can enter real values or calculate them automatically.
          </p>
        )}
      </div>
    </section>
  );
}
