import { ArrowRight, CalendarDays, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Img } from '@/components/common/Img';
import type { Achievement } from '@/types';
import { cn, formatDate } from '@/utils/format';

export function AchievementCard({ item, featured }: { item: Achievement; featured?: boolean }) {
  return (
    <Link
      to={`/achievements/${item.slug}`}
      className={cn('group card card-hover flex h-full overflow-hidden', featured ? 'flex-col lg:flex-row' : 'flex-col')}
    >
      <span className={cn('relative block overflow-hidden', featured ? 'aspect-[16/10] lg:aspect-auto lg:w-3/5' : 'aspect-[16/10]')}>
        <Img src={item.cover} alt={item.title} variant={featured ? 'large' : 'thumb'} className="img-zoom h-full w-full object-cover" />
        <span className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
        {item.featured && (
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-heading text-[11px] tracking-[0.18em] text-white uppercase">
            <Star className="h-3 w-3 fill-current" /> Featured
          </span>
        )}
      </span>
      <span className={cn('flex flex-1 flex-col p-6', featured && 'lg:p-10')}>
        {item.date && (
          <span className="flex items-center gap-2 text-xs font-medium tracking-wider text-muted uppercase">
            <CalendarDays className="h-3.5 w-3.5 text-brand" /> {formatDate(item.date, { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        )}
        <span className={cn('mt-3 font-heading font-semibold tracking-wide uppercase transition-colors group-hover:text-brand', featured ? 'text-3xl lg:text-4xl' : 'text-xl')}>
          {item.title}
        </span>
        {item.subtitle && <span className="mt-2 text-sm text-brand">{item.subtitle}</span>}
        {item.excerpt && <span className={cn('mt-3 text-sm leading-relaxed text-muted', featured ? 'line-clamp-4' : 'line-clamp-3')}>{item.excerpt}</span>}
        <span className="mt-auto flex items-center gap-2 pt-6 font-heading text-xs tracking-[0.2em] uppercase transition-colors group-hover:text-brand">
          Read more <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}
