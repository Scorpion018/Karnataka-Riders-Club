import { Download, LayoutGrid, Maximize2, Rows3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Img } from '@/components/common/Img';
import { SEO } from '@/components/common/SEO';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/common/Skeleton';
import { PageHero } from '@/components/layout/PageHero';
import { Lightbox } from '@/components/modals/Lightbox';
import { photoDownloadUrl } from '@/config/site';
import { useFetch } from '@/hooks/useFetch';
import { useSettings } from '@/hooks/useSettings';
import type { GalleryPayload, Photo } from '@/types';
import { cn } from '@/utils/format';

const PAGE_SIZE = 12;

function PhotoTile({ photo, masonry, onOpen, downloadUrl, index }: { photo: Photo; masonry: boolean; onOpen: () => void; downloadUrl?: string; index: number }) {
  return (
    <motion.figure
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: (index % PAGE_SIZE) * 0.03 }}
      className={cn('group relative overflow-hidden rounded-3xl bg-surface-2', masonry ? 'mb-3 break-inside-avoid sm:mb-5' : 'aspect-square')}
    >
      <button type="button" onClick={onOpen} className="block h-full w-full" aria-label={`View ${photo.caption || 'photo'} full screen`}>
        <Img
          src={photo.src}
          alt={photo.caption || 'Club photo'}
          variant="thumb"
          className={cn('img-zoom w-full object-cover', masonry ? (index % 3 === 0 ? 'aspect-[3/4]' : index % 3 === 1 ? 'aspect-square' : 'aspect-[4/3]') : 'h-full')}
        />
        <span className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="absolute top-4 left-4 flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur transition-all group-hover:scale-100 group-hover:opacity-100">
          <Maximize2 className="h-4 w-4" />
        </span>
      </button>
      {photo.caption && (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-3 p-4 font-heading text-sm tracking-wide text-white uppercase opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          {photo.caption}
        </figcaption>
      )}
      {downloadUrl && (
        <a
          href={downloadUrl}
          download
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur transition-all group-hover:opacity-100 hover:bg-brand focus:opacity-100"
          aria-label={`Download ${photo.caption || 'photo'}`}
        >
          <Download className="h-4 w-4" />
        </a>
      )}
    </motion.figure>
  );
}

export function PhotosPage() {
  const settings = useSettings();
  const { data, error, reload } = useFetch<GalleryPayload>('/api/gallery');
  const [album, setAlbum] = useState('all');
  const [masonry, setMasonry] = useState(true);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [index, setIndex] = useState<number | null>(null);

  const albums = useMemo(() => {
    const photos = data?.photos ?? [];
    return (data?.albums ?? [])
      .map((a) => ({ ...a, count: photos.filter((p) => p.albumId === a.id).length }))
      .filter((a) => a.count > 0);
  }, [data]);

  const photos = useMemo(() => {
    const list = data?.photos ?? [];
    return album === 'all' ? list : list.filter((p) => p.albumId === album);
  }, [data, album]);

  const shown = photos.slice(0, visible);
  const downloadFor = (p: Photo) => (data?.downloadsEnabled && p.downloadable ? photoDownloadUrl(p) : undefined);
  const images = photos.map((p) => ({ id: p.id, src: p.src, caption: p.caption, description: p.description, downloadUrl: downloadFor(p) }));

  return (
    <>
      <SEO title="Photos" description="Photo gallery of group rides, events, adventures and community moments." />
      <PageHero eyebrow="Gallery" title="Photos From The Road" subtitle="Albums from group rides, events and adventures. Tap any photo to view it full screen." image={settings.pageImages.photos || data?.photos[0]?.src} />

      <div className="sticky top-16 z-30 border-y border-line bg-bg/85 backdrop-blur-xl lg:top-20">
        <div className="container-x flex items-center gap-3 py-3">
          <div className="scrollbar-thin flex flex-1 items-center gap-2 overflow-x-auto" role="tablist" aria-label="Filter by album">
            {[{ id: 'all', name: 'All photos', count: data?.photos.length ?? 0 }, ...albums].map((a) => (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={album === a.id}
                onClick={() => {
                  setAlbum(a.id);
                  setVisible(PAGE_SIZE);
                }}
                className={cn(
                  'rounded-full px-4 py-2 font-heading text-xs tracking-[0.15em] whitespace-nowrap uppercase transition-all',
                  album === a.id ? 'bg-linear-to-r from-brand to-accent text-white shadow-lg shadow-brand/30' : 'text-muted hover:bg-surface-2 hover:text-fg',
                )}
              >
                {a.name} <span className="opacity-70">({a.count})</span>
              </button>
            ))}
          </div>
          <div className="flex shrink-0 rounded-full border border-line p-1" role="group" aria-label="Layout">
            <button
              type="button"
              onClick={() => setMasonry(true)}
              aria-pressed={masonry}
              className={cn('rounded-full p-2 transition', masonry ? 'bg-fg text-bg' : 'text-muted hover:text-fg')}
              aria-label="Masonry layout"
            >
              <Rows3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMasonry(false)}
              aria-pressed={!masonry}
              className={cn('rounded-full p-2 transition', !masonry ? 'bg-fg text-bg' : 'text-muted hover:text-fg')}
              aria-label="Grid layout"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="container-x py-8 sm:py-12 lg:py-16">
        {!data && !error && <CardGridSkeleton count={9} itemClassName="aspect-square h-auto" />}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {data && photos.length === 0 && <EmptyState title="No photos yet" message="Photos will appear here once they are uploaded." />}
        {shown.length > 0 && (
          <div
            data-testid="photo-gallery-grid"
            className={masonry ? 'columns-2 gap-3 sm:columns-2 sm:gap-5 lg:columns-3' : 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4'}
          >
            {shown.map((photo, i) => (
              <PhotoTile key={photo.id} photo={photo} masonry={masonry} index={i} onOpen={() => setIndex(i)} downloadUrl={downloadFor(photo)} />
            ))}
          </div>
        )}
        {visible < photos.length && (
          <div className="mt-12 text-center">
            <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn btn-outline">
              Load more photos ({photos.length - visible} remaining)
            </button>
          </div>
        )}
      </div>
      <Lightbox images={images} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  );
}
