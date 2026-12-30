import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import { A11y, Autoplay, EffectFade, Keyboard } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/effect-fade';
import { Img } from '@/components/common/Img';
import { SmartLink } from '@/components/common/SmartLink';
import type { HeroSlide } from '@/types';
import { cn } from '@/utils/format';

interface HeroCarouselProps {
  slides: HeroSlide[];
  autoplayMs: number;
  siteName: string;
  tagline: string;
}

export function HeroCarousel({ slides, autoplayMs, siteName, tagline }: HeroCarouselProps) {
  const [active, setActive] = useState(0);
  const [progressKey, setProgressKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const swiperRef = useRef<SwiperType | null>(null);
  const reduce = useReducedMotion();
  const multiple = slides.length > 1;

  const items: HeroSlide[] = slides.length
    ? slides
    : [{ id: 'fallback', image: '', title: siteName, subtitle: tagline, description: '', ctaText: 'Explore Rides', ctaUrl: '/rides', enabled: true }];

  return (
    <section
      className="relative h-[75svh] max-h-[1100px] min-h-[480px] overflow-hidden bg-ink text-white sm:h-[100svh] sm:min-h-[600px]"
      aria-roledescription="carousel"
      aria-label="Featured highlights"
      onMouseEnter={() => {
        // stop() (unlike pause()) is not undone when an arrow click finishes its transition.
        setPaused(true);
        swiperRef.current?.autoplay?.stop();
      }}
      onMouseLeave={() => {
        setPaused(false);
        setProgressKey((k) => k + 1);
        if (multiple) swiperRef.current?.autoplay?.start();
      }}
    >
      <Swiper
        modules={[Autoplay, EffectFade, Keyboard, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={multiple}
        loopPreventsSliding={false}
        speed={reduce ? 300 : 1300}
        autoplay={multiple ? { delay: autoplayMs, disableOnInteraction: false } : false}
        keyboard={{ enabled: true }}
        a11y={{ prevSlideMessage: 'Previous slide', nextSlideMessage: 'Next slide' }}
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        onSlideChange={(swiper) => {
          setActive(swiper.realIndex);
          setProgressKey((k) => k + 1);
        }}
        className="h-full"
        data-testid="hero-carousel"
      >
        {items.map((slide, index) => (
          <SwiperSlide key={slide.id} className="relative h-full" aria-label={`${index + 1} of ${items.length}`}>
            <div className="absolute inset-0 overflow-hidden">
              <Img
                src={slide.image}
                alt={slide.title || siteName}
                eager={index === 0}
                responsive
                className={cn(
                  'h-full w-full object-cover transition-transform ease-out',
                  !reduce && 'duration-[8000ms]',
                  active === index && !reduce ? 'scale-110' : 'scale-100',
                )}
              />
            </div>
            <div className="absolute inset-0 bg-linear-to-r from-black/85 via-black/45 to-black/10" />
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/40" />

            <div className="relative mx-auto flex h-full max-w-[1600px] items-center px-4 sm:px-6 lg:px-8">
              <AnimatePresence mode="wait">
                {active === index && (
                  <motion.div
                    key={`${slide.id}-${progressKey}`}
                    className="max-w-3xl pt-16"
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                    variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } } }}
                  >
                    {slide.subtitle && (
                      <motion.p
                        className="eyebrow text-accent"
                        variants={{ hidden: { opacity: 0, x: -30 }, show: { opacity: 1, x: 0, transition: { duration: 0.6 } } }}
                      >
                        {slide.subtitle}
                      </motion.p>
                    )}
                    {slide.title && (
                      <motion.h1
                        className="display mt-5 text-[3.6rem] drop-shadow-2xl sm:text-8xl lg:text-[8.5rem]"
                        variants={{
                          hidden: { opacity: 0, y: 60, filter: 'blur(8px)' },
                          show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
                        }}
                      >
                        {slide.title}
                      </motion.h1>
                    )}
                    {slide.description && (
                      <motion.p
                        className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
                        variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7 } } }}
                      >
                        {slide.description}
                      </motion.p>
                    )}
                    {slide.ctaText && slide.ctaUrl && (
                      <motion.div className="mt-9 flex flex-wrap gap-4" variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
                        <SmartLink to={slide.ctaUrl} className="btn btn-primary group">
                          {slide.ctaText}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </SmartLink>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {multiple && (
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto flex max-w-[1600px] items-end justify-between gap-6 px-4 pb-8 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3" role="tablist" aria-label="Choose slide">
              {items.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active === index}
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => swiperRef.current?.slideToLoop(index)}
                  className="group relative h-1 w-10 overflow-hidden rounded-full bg-white/25 sm:w-16"
                >
                  {active === index && (
                    <span
                      key={progressKey}
                      className="absolute inset-y-0 left-0 rounded-full bg-linear-to-r from-brand to-accent"
                      style={{
                        animation: reduce ? undefined : `hero-progress ${autoplayMs}ms linear forwards`,
                        animationPlayState: paused ? 'paused' : 'running',
                        width: reduce ? '100%' : undefined,
                      }}
                    />
                  )}
                </button>
              ))}
              <span className="ml-3 font-display text-xl tracking-widest text-white/80">
                {String(active + 1).padStart(2, '0')} <span className="text-white/40">/ {String(items.length).padStart(2, '0')}</span>
              </span>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 backdrop-blur transition hover:border-transparent hover:bg-brand"
                aria-label="Previous slide"
                data-testid="hero-prev"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 backdrop-blur transition hover:border-transparent hover:bg-brand"
                aria-label="Next slide"
                data-testid="hero-next"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <a
        href="#home-content"
        onClick={(e) => {
          const target = document.getElementById('home-content');
          if (!target) return;
          e.preventDefault();
          target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        }}
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-white/70 uppercase transition hover:text-white md:flex"
      >
        Scroll
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
