import { Link } from 'react-router-dom';
import { Img } from '@/components/common/Img';
import { LogoMark } from '@/components/common/LogoMark';
import type { Settings } from '@/types';
import { cn } from '@/utils/format';

export function SiteLogo({ settings, className, compact }: { settings: Settings; className?: string; compact?: boolean }) {
  const [first, ...rest] = settings.siteName.split(' ');
  return (
    <Link to="/" className={cn('group flex min-w-0 items-center gap-3', className)} aria-label={`${settings.siteName} — home`}>
      <span className="relative shrink-0 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
        {settings.logo ? (
          <Img src={settings.logo} alt="" variant="thumb" eager className="h-10 w-10 rounded-full object-cover lg:h-11 lg:w-11" />
        ) : (
          <LogoMark className="h-10 w-10 lg:h-11 lg:w-11" />
        )}
      </span>
      {!compact && (
        <span className="min-w-0 leading-none">
          <span className="block truncate font-display text-xl tracking-wider uppercase sm:text-2xl">
            {first} <span className="text-gradient">{rest.join(' ')}</span>
          </span>
          {settings.tagline && <span className="mt-1 hidden truncate text-[10px] tracking-[0.25em] uppercase opacity-60 sm:block">{settings.tagline}</span>}
        </span>
      )}
    </Link>
  );
}
