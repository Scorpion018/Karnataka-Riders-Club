import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { useRef } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import { A11y, Autoplay, FreeMode, Keyboard } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/free-mode';
import { Img } from '@/components/common/Img';
import type { Photo } from '@/types';
import { cn } from '@/utils/format';

interface GalleryCarouselProps {
  photos: Photo[];
  continuous: boolean;
  onOpen: (index: number) => void;
}

export function GalleryCarousel({ photos, continuous, onOpen }: GalleryCarouselProps) {
  const swiperRef = useRef<SwiperType | null>(null);
  const loop = photos.length >= 6;
  const smooth = continuous && loop;

  return (
    <div className="relative">
      <Swiper
        modules={[Autoplay, FreeMode, Keyboard, A11y]}
        slidesPerView="auto"
        spaceBetween={18}
        loop={loop}
        grabCursor
        keyboard={{ enabled: true }}
        speed={smooth ? 7000 : 700}
        freeMode={smooth ? { enabled: true, momentum: false } : false}
        autoplay={
          photos.length > 1
            ? smooth
              ? { delay: 0, disableOnInteraction: false, pauseOnMouseEnter: true }
              : { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }
            : false
        }
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        className={cn('!px-4 sm:!px-6 lg:!px-8', smooth && 'swiper-linear')}
        data-testid="gallery-carousel"
      >
        {photos.map((photo, index) => (
          <SwiperSlide key={photo.id} className="!w-[190px] sm:!w-[320px] lg:!w-[380px]">
            <button
              type="button"
              onClick={() => onOpen(index)}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] bg-surface-2"
              aria-label={`Open image: ${photo.caption || `photo ${index + 1}`}`}
            >
              <Img src={photo.src} alt={photo.caption || 'Club ride photo'} variant="thumb" className="img-zoom h-full w-full object-cover" />
              <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/0 to-black/0 opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute top-4 right-4 flex h-10 w-10 scale-75 items-center justify-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>
              {photo.caption && (
                <span className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-left font-heading text-sm tracking-wide text-white uppercase transition-transform duration-500 group-hover:translate-y-0 sm:p-5">
                  {photo.caption}
                </span>
              )}
            </button>
          </SwiperSlide>
        ))}
      </Swiper>
      {photos.length > 2 && (
        <div className="container-x mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev(600)}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-transparent hover:bg-brand hover:text-white"
            aria-label="Previous photos"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext(600)}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-transparent hover:bg-brand hover:text-white"
            aria-label="Next photos"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
