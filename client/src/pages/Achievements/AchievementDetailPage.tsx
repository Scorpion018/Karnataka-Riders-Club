import { ArrowLeft, CalendarDays, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Reveal } from '@/components/animations/Reveal';
import { Img } from '@/components/common/Img';
import { SafeHtml } from '@/components/common/SafeHtml';
import { SEO } from '@/components/common/SEO';
import { ErrorState, Skeleton } from '@/components/common/Skeleton';
import { SmartLink } from '@/components/common/SmartLink';
import { YouTubeEmbed } from '@/components/common/YouTubeEmbed';
import { PageHero } from '@/components/layout/PageHero';
import { Lightbox } from '@/components/modals/Lightbox';
import { useFetch } from '@/hooks/useFetch';
import type { Achievement } from '@/types';
import { formatDate } from '@/utils/format';
import { NotFoundPage } from '../NotFoundPage';

export function AchievementDetailPage() {
  const { slug = '' } = useParams();
  const { data: item, error, reload } = useFetch<Achievement>(`/api/achievements/${encodeURIComponent(slug)}`);
  const [index, setIndex] = useState<number | null>(null);

  if (error?.status === 404) return <NotFoundPage message="This story could not be found." />;
  if (!item) {
    return (
      <div className="container-x pt-32 pb-20">
        {error ? <ErrorState message={error.message} onRetry={reload} /> : <Skeleton className="h-[60vh] rounded-[2rem]" />}
      </div>
    );
  }

  const photos = item.photos.map((src, i) => ({ id: `${i}`, src, caption: `${item.title} — photo ${i + 1}` }));

  return (
    <>
      <SEO title={item.title} description={item.excerpt || item.subtitle} image={item.cover} type="article" />
      <PageHero eyebrow="Achievement" title={item.title} subtitle={item.subtitle} image={item.cover}>
        {item.date && (
          <p className="mt-6 inline-flex items-center gap-2 text-sm text-white/80">
            <CalendarDays className="h-4 w-4 text-accent" />
            <time dateTime={item.date}>{formatDate(item.date, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
          </p>
        )}
      </PageHero>

      <article className="container-x py-16 lg:py-20">
        <div className="mx-auto max-w-3xl">
          {item.excerpt && (
            <Reveal>
              <p className="border-l-4 border-brand pl-5 font-heading text-xl leading-relaxed tracking-wide text-fg/90 sm:text-2xl">{item.excerpt}</p>
            </Reveal>
          )}
          <Reveal delay={0.05}>
            <SafeHtml html={item.content ?? ''} className="mt-10" />
          </Reveal>

          {item.videos.length > 0 && (
            <section className="mt-14 space-y-6" aria-label="Videos">
              <h2 className="font-heading text-2xl font-semibold tracking-wide uppercase">Videos</h2>
              {item.videos.map((url) => (
                <Reveal key={url}>
                  <YouTubeEmbed url={url} title={item.title} />
                </Reveal>
              ))}
            </section>
          )}
        </div>

        {photos.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl" aria-label="Photos">
            <h2 className="font-heading text-2xl font-semibold tracking-wide uppercase">Photos</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
              {photos.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2"
                  aria-label={`View ${photo.caption}`}
                >
                  <Img src={photo.src} alt={photo.caption} variant="thumb" className="img-zoom h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mx-auto mt-14 max-w-3xl">
          {item.links.filter((l) => l.url).length > 0 && (
            <div className="card p-6">
              <h2 className="label">Related links</h2>
              <ul className="mt-3 space-y-2">
                {item.links
                  .filter((l) => l.url)
                  .map((link) => (
                    <li key={link.id}>
                      <SmartLink to={link.url} className="inline-flex items-center gap-2 font-medium text-brand hover:underline">
                        {link.label || link.url} <ExternalLink className="h-3.5 w-3.5" />
                      </SmartLink>
                    </li>
                  ))}
              </ul>
            </div>
          )}
          <Link to="/achievements" className="btn btn-outline group mt-10">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> All achievements
          </Link>
        </div>
      </article>
      <Lightbox images={photos} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  );
}
