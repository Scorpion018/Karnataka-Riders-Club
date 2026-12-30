import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GalleryCarousel } from '@/components/carousels/GalleryCarousel';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Lightbox } from '@/components/modals/Lightbox';
import { photoDownloadUrl } from '@/config/site';
import type { Homepage, Photo } from '@/types';

export function GallerySection({ head, photos, downloads }: { head: Homepage['gallery']; photos: Photo[]; downloads: boolean }) {
  const [index, setIndex] = useState<number | null>(null);
  const images = photos.map((p) => ({
    id: p.id,
    src: p.src,
    caption: p.caption,
    description: p.description,
    downloadUrl: downloads && p.downloadable ? photoDownloadUrl(p) : undefined,
  }));

  return (
    <section className="section overflow-hidden bg-bg-soft" aria-labelledby="gallery-heading">
      <div className="container-x mb-6 flex flex-col gap-6 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
        <div id="gallery-heading">
          <SectionHeading eyebrow="Gallery" title={head.heading || 'MOMENTS FROM THE ROAD'} subtitle={head.subtitle} align="left" />
        </div>
        <Link to="/photos" className="btn btn-outline group shrink-0">
          View all photos <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      <GalleryCarousel photos={photos} continuous={head.continuous} onOpen={setIndex} />
      <Lightbox images={images} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </section>
  );
}
