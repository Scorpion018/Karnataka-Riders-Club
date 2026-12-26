import { ArrowUpRight } from 'lucide-react';
import { Img } from '@/components/common/Img';
import { SmartLink } from '@/components/common/SmartLink';
import { YouTubeEmbed } from '@/components/common/YouTubeEmbed';
import type { MediaPartner } from '@/types';
import { cn } from '@/utils/format';
import { extractYouTubeId } from '@/utils/youtube';

/** Collaboration / accessories partner card. Text is shown above the image or video. */
export function MediaPartnerCard({ item, compact }: { item: MediaPartner; compact?: boolean }) {
  const isVideo = item.mediaType === 'youtube' && Boolean(extractYouTubeId(item.youtubeUrl));
  return (
    <article className="group card card-hover flex h-full flex-col overflow-hidden">
      <div className={cn('flex flex-col', compact ? 'p-5' : 'p-6 sm:p-7')}>
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-ink">
            <Img src={item.logo} alt={`${item.name} logo`} variant="thumb" className="h-full w-full object-cover" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-semibold tracking-[0.15em] uppercase">{item.name}</p>
            {item.subtitle && <p className="truncate text-xs text-muted">{item.subtitle}</p>}
          </div>
        </div>
        {item.title && <h3 className={cn('display mt-5 transition-colors group-hover:text-brand', compact ? 'text-3xl' : 'text-4xl')}>{item.title}</h3>}
        {item.description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{item.description}</p>}
      </div>
      <div className={cn('mt-auto', compact ? 'px-5 pb-5' : 'px-6 pb-6 sm:px-7 sm:pb-7')}>
        {isVideo ? (
          <YouTubeEmbed url={item.youtubeUrl} title={item.title || item.name} className="rounded-2xl" />
        ) : (
          <SmartLink to={item.url} className="relative block aspect-video overflow-hidden rounded-2xl" fallback="div" ariaLabel={`${item.name} website`}>
            <Img src={item.image} alt={item.title || item.name} variant="thumb" className="img-zoom h-full w-full object-cover" />
          </SmartLink>
        )}
        {item.url && (
          <SmartLink to={item.url} className="mt-5 inline-flex items-center gap-2 font-heading text-xs tracking-[0.2em] uppercase transition-colors hover:text-brand">
            {item.ctaLabel || 'Visit website'} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
          </SmartLink>
        )}
      </div>
    </article>
  );
}
