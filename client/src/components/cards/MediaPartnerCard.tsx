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
      <div className={cn('flex flex-col', compact ? 'p-3 sm:p-5' : 'p-4 sm:p-6 lg:p-7')}>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-ink sm:h-12 sm:w-12 sm:rounded-2xl">
            <Img src={item.logo} alt={`${item.name} logo`} variant="thumb" className="h-full w-full object-cover" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-semibold tracking-[0.15em] uppercase">{item.name}</p>
            {item.subtitle && <p className="truncate text-xs text-muted">{item.subtitle}</p>}
          </div>
        </div>
        {item.title && <h3 className={cn('display mt-3 transition-colors group-hover:text-brand sm:mt-5', compact ? 'text-xl sm:text-3xl' : 'text-2xl sm:text-4xl')}>{item.title}</h3>}
        {item.description && <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted sm:text-sm">{item.description}</p>}
      </div>
      <div className={cn('mt-auto', compact ? 'px-3 pb-3 sm:px-5 sm:pb-5' : 'px-4 pb-4 sm:px-6 sm:pb-6 lg:px-7 lg:pb-7')}>
        {isVideo ? (
          <YouTubeEmbed url={item.youtubeUrl} title={item.title || item.name} className="rounded-2xl" />
        ) : (
          <SmartLink to={item.url} className="relative block aspect-video overflow-hidden rounded-2xl" fallback="div" ariaLabel={`${item.name} website`}>
            <Img src={item.image} alt={item.title || item.name} variant="thumb" className="img-zoom h-full w-full object-cover" />
          </SmartLink>
        )}
        {item.url && (
          <SmartLink to={item.url} className="mt-3 inline-flex items-center gap-2 font-heading text-[10px] tracking-[0.15em] uppercase transition-colors hover:text-brand sm:mt-5 sm:text-xs sm:tracking-[0.2em]">
            {item.ctaLabel || 'Visit website'} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
          </SmartLink>
        )}
      </div>
    </article>
  );
}
