import { ArrowRight, ArrowUpRight, CalendarDays, HeartHandshake, ShieldCheck, UsersRound, Wrench, Route } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '@/components/animations/Reveal';
import { Img } from '@/components/common/Img';
import { SafeHtml } from '@/components/common/SafeHtml';
import { SectionHeading } from '@/components/common/SectionHeading';
import { SEO } from '@/components/common/SEO';
import { ErrorState, Skeleton } from '@/components/common/Skeleton';
import { SmartLink } from '@/components/common/SmartLink';
import { PageHero } from '@/components/layout/PageHero';
import { useFetch } from '@/hooks/useFetch';
import type { Community } from '@/types';

const ICONS = [Route, ShieldCheck, Wrench, CalendarDays, UsersRound, HeartHandshake];

export function JoinPage() {
  const { data, error, reload } = useFetch<Community>('/api/community');

  if (!data) {
    return (
      <div className="container-x pt-32 pb-20">
        {error ? <ErrorState message={error.message} onRetry={reload} /> : <Skeleton className="h-[60vh] rounded-[2rem]" />}
      </div>
    );
  }

  return (
    <>
      <SEO title="Join Community" description={data.intro.slice(0, 160) || 'Join the riding community.'} image={data.banner} />
      <PageHero eyebrow={data.title || 'Join us'} title={data.heading || 'Join The Community'} subtitle={data.subtitle} image={data.banner}>
        {data.ctaUrl && (
          <SmartLink to={data.ctaUrl} className="btn btn-primary group mt-8">
            {data.ctaLabel || 'Join Community'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </SmartLink>
        )}
      </PageHero>

      <section className="section pt-12">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal direction="right">
            <p className="eyebrow">{data.title || 'The community'}</p>
            <h2 className="display mt-4 text-5xl sm:text-6xl">A Community Built On The Road</h2>
            {data.intro && <p className="mt-6 text-lg leading-relaxed whitespace-pre-line text-fg/85">{data.intro}</p>}
          </Reveal>
          <Reveal direction="left" delay={0.1}>
            <SafeHtml html={data.description} className="text-muted" />
            {data.extraHtml && (
              <div className="card mt-8 p-6">
                <SafeHtml html={data.extraHtml} />
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {data.benefits.length > 0 && (
        <section className="section bg-bg-soft">
          <div className="container-x">
            <SectionHeading eyebrow="Benefits" title="Why Join Us" />
            <Stagger className="mt-14 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {data.benefits.map((benefit, i) => {
                const Icon = ICONS[i % ICONS.length]!;
                return (
                  <StaggerItem key={benefit.id}>
                    <div className="group card card-hover h-full p-4 sm:p-7">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-brand to-accent text-white shadow-lg shadow-brand/30 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-[-8deg] sm:h-14 sm:w-14">
                        <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
                      </span>
                      <h3 className="mt-4 font-heading text-sm font-semibold tracking-wide uppercase sm:mt-6 sm:text-lg">{benefit.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{benefit.description}</p>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-x">
          <Reveal>
            <SmartLink
              to={data.bannerUrl}
              fallback="div"
              ariaLabel={data.bannerTitle || 'Join the community'}
              className="group relative isolate flex min-h-[380px] items-end overflow-hidden rounded-[2rem] bg-ink p-8 text-white sm:min-h-[460px] sm:p-14"
            >
              <Img src={data.banner} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-110" />
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/40 to-black/10" />
              <span className="absolute inset-0 -z-10 bg-linear-to-r from-brand-700/50 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
              <span className="flex w-full flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <span>
                  <span className="display block text-5xl sm:text-7xl">{data.bannerTitle || 'Ready to ride?'}</span>
                  {data.bannerSubtitle && <span className="mt-3 block max-w-xl text-white/80">{data.bannerSubtitle}</span>}
                </span>
                {data.bannerUrl && (
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand to-accent shadow-2xl shadow-brand/50 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-45">
                    <ArrowUpRight className="h-8 w-8" />
                  </span>
                )}
              </span>
            </SmartLink>
          </Reveal>
          {data.ctaUrl && (
            <div className="mt-10 text-center">
              <SmartLink to={data.ctaUrl} className="btn btn-primary group px-10 py-4 text-base">
                {data.ctaLabel || 'Join Community'} <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </SmartLink>
              <p className="mt-3 text-xs text-muted">No account needed — you will be taken to our community group.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
