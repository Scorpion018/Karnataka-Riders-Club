import { ArrowRight } from 'lucide-react';
import { ParallaxImage } from '@/components/animations/ParallaxImage';
import { Reveal } from '@/components/animations/Reveal';
import { SmartLink } from '@/components/common/SmartLink';
import type { Banner } from '@/types';
import { cn } from '@/utils/format';

export function BannersSection({ banners }: { banners: Banner[] }) {
  return (
    <section className="section" aria-label="Featured banners">
      <div className="container-x space-y-6 lg:space-y-8">
        {banners.map((banner, index) => {
          const flipped = index % 2 === 1;
          return (
            <Reveal key={banner.id} direction={flipped ? 'left' : 'right'}>
              <div className="group relative isolate flex min-h-[440px] items-center overflow-hidden rounded-[2rem] bg-ink text-white sm:min-h-[520px]">
                <ParallaxImage src={banner.image} alt={banner.title || 'Banner image'} className="-z-20 transition-transform duration-[1500ms] group-hover:scale-105" />
                <div className={cn('absolute inset-0 -z-10 from-black/90 via-black/55 to-black/5', flipped ? 'bg-linear-to-l' : 'bg-linear-to-r')} />
                <span
                  className={cn('text-outline pointer-events-none absolute -bottom-6 font-display text-[11rem] leading-none text-white/15 sm:text-[16rem]', flipped ? 'left-6' : 'right-6')}
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className={cn('relative max-w-xl p-8 sm:p-12 lg:p-16', flipped && 'ml-auto text-right')}>
                  {banner.subtitle && <p className={cn('eyebrow text-accent', flipped && 'flex-row-reverse')}>{banner.subtitle}</p>}
                  {banner.title && <h2 className="display mt-4 text-5xl sm:text-6xl lg:text-7xl">{banner.title}</h2>}
                  {banner.description && <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">{banner.description}</p>}
                  {banner.buttonText && banner.buttonUrl && (
                    <SmartLink to={banner.buttonUrl} className="btn btn-light group/btn mt-8">
                      {banner.buttonText}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </SmartLink>
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
