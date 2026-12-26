import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from '@/components/common/BrandIcons';
import type { Settings } from '@/types';
import { cn } from '@/utils/format';

const ITEMS = [
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon, hover: 'hover:bg-instagram' },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon, hover: 'hover:bg-youtube' },
  { key: 'whatsapp', label: 'WhatsApp', Icon: WhatsAppIcon, hover: 'hover:bg-whatsapp' },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon, hover: 'hover:bg-[#1877f2]' },
] as const;

export function SocialLinks({ social, className, size = 'md' }: { social: Settings['social']; className?: string; size?: 'sm' | 'md' }) {
  const links = ITEMS.filter((item) => social[item.key]);
  if (!links.length) return null;
  return (
    <ul className={cn('flex items-center gap-2', className)}>
      {links.map(({ key, label, Icon, hover }) => (
        <li key={key}>
          <a
            href={social[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={cn(
              'flex items-center justify-center rounded-full border border-current/15 transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:text-white',
              size === 'sm' ? 'h-9 w-9' : 'h-10 w-10',
              hover,
            )}
          >
            <Icon className="h-4 w-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
