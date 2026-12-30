import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import { A11y, Keyboard } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import { MediaPartnerCard } from '@/components/cards/MediaPartnerCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { MediaPartner, SectionHead } from '@/types';

export function CollaborationsSection({ head, items }: { head: SectionHead; items: MediaPartner[] }) {
  const swiperRef = useRef<SwiperType | null>(null);
  return (
    <section className="section overflow-hidden bg-bg-soft" aria-labelledby="collab-heading">
      <div className="container-x">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div id="collab-heading">
            <SectionHeading eyebrow="Partnerships" title={head.heading || 'BRAND COLLABORATIONS'} subtitle={head.subtitle} align="left" />
          </div>
          {items.length > 1 && (
            <div className="flex shrink-0 gap-3">
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-transparent hover:bg-brand hover:text-white"
                aria-label="Previous collaboration"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-line transition hover:border-transparent hover:bg-brand hover:text-white"
                aria-label="Next collaboration"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
        <Swiper
          modules={[A11y, Keyboard]}
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          spaceBetween={24}
          slidesPerView={1.05}
          keyboard={{ enabled: true }}
          breakpoints={{ 640: { slidesPerView: 1.6 }, 900: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } }}
          className="mt-8 !overflow-visible sm:mt-12"
        >
          {items.map((item) => (
            <SwiperSlide key={item.id} className="!h-auto">
              <MediaPartnerCard item={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
