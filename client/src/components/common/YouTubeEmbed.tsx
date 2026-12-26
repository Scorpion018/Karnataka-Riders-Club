import { Play } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/utils/format';
import { extractYouTubeId, youTubeEmbedUrl, youTubeThumbnail } from '@/utils/youtube';

interface YouTubeEmbedProps {
  url: string;
  title: string;
  className?: string;
  poster?: string;
}

/** Click-to-load facade: shows the thumbnail until played, then mounts the privacy-enhanced player. */
export function YouTubeEmbed({ url, title, className, poster }: YouTubeEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const id = extractYouTubeId(url);

  if (!id) {
    return (
      <div className={cn('flex aspect-video items-center justify-center rounded-3xl bg-surface-2 text-sm text-muted', className)}>
        Video unavailable
      </div>
    );
  }

  return (
    <div className={cn('group relative aspect-video overflow-hidden rounded-3xl bg-ink', className)}>
      {playing ? (
        <iframe
          src={youTubeEmbedUrl(id, true)}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="absolute inset-0 h-full w-full"
          aria-label={`Play video: ${title}`}
          data-testid="youtube-facade"
        >
          <img
            src={poster || youTubeThumbnail(id)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-black/10" />
          <span className="absolute top-1/2 left-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-linear-to-br from-brand to-accent text-white shadow-2xl shadow-brand/50 transition-transform duration-300 group-hover:scale-110">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand/40" />
            <Play className="relative ml-1 h-8 w-8 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}
