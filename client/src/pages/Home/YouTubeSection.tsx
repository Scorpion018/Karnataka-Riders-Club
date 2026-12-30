import { Reveal } from '@/components/animations/Reveal';
import { YoutubeIcon } from '@/components/common/BrandIcons';
import { YouTubeEmbed } from '@/components/common/YouTubeEmbed';
import type { Homepage } from '@/types';

export function YouTubeSection({ video }: { video: Homepage['youtube'] }) {
  return (
    <section className="section relative overflow-hidden" aria-labelledby="video-heading">
      <div className="pointer-events-none absolute top-1/2 right-0 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-youtube/10 blur-3xl" aria-hidden="true" />
      <div className="container-x relative grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4" direction="right">
          <p className="eyebrow">
            <YoutubeIcon className="h-4 w-4 text-youtube" /> {video.subtitle || 'Featured video'}
          </p>
          <h2 id="video-heading" className="display mt-3 text-4xl sm:mt-4 sm:text-7xl">
            {video.heading || 'WATCH THE RIDE'}
          </h2>
          {video.title && <h3 className="mt-4 font-heading text-lg font-semibold tracking-wide uppercase sm:mt-5 sm:text-xl">{video.title}</h3>}
          {video.description && <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted sm:mt-3 sm:text-base">{video.description}</p>}
        </Reveal>
        <Reveal className="lg:col-span-8" direction="left" delay={0.1}>
          <div className="relative">
            <div className="absolute -inset-3 rounded-[2.2rem] bg-linear-to-br from-brand/40 via-accent/20 to-transparent blur-2xl" aria-hidden="true" />
            <div className="relative rounded-[2rem] border border-line bg-surface p-2 shadow-2xl sm:p-3">
              <YouTubeEmbed url={video.url} title={video.title || 'Club video'} className="rounded-[1.5rem]" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
