import { MapPin, Phone } from 'lucide-react';
import { InstagramIcon, WhatsAppIcon } from '@/components/common/BrandIcons';
import { Img } from '@/components/common/Img';
import type { AccessoryPartner } from '@/types';
import { instagramHandle, instagramUrl, telHref } from '@/utils/format';

export function AccessoriesPartnerCard({ item }: { item: AccessoryPartner }) {
  const title = item.title || item.name;
  const bikeBuddies = title === 'Bike Buddies';
  const whatsappUrl = item.phone ? `https://wa.me/${item.phone.replace(/\D/g, '')}` : '';

  return (
    <article className="card flex h-full flex-col items-center p-5 text-center sm:p-6">
      <h3 className="font-heading text-xl font-semibold tracking-wide">
        {bikeBuddies ? (
          <>
            <span className="text-red-600">B</span>ike <span className="text-red-600">B</span>uddies
          </>
        ) : (
          title
        )}
      </h3>
      {item.subtitle && <p className="mt-1 text-sm text-muted">{item.subtitle}</p>}
      <div className="mt-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-line bg-white">
        <Img src={item.logo} alt={`${item.name} logo`} variant="thumb" className="h-full w-full object-contain" />
      </div>
      {item.description && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{item.description}</p>}
      <div className="mt-5 grid w-full grid-cols-2 gap-2">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp ${item.name}`}
            className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 px-2 py-3 text-center text-[10px] leading-tight transition-colors hover:border-brand hover:text-brand sm:text-xs"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        )}
        {item.phone && (
          <a
            href={telHref(item.phone)}
            aria-label={`Call ${item.name} at ${item.phone}`}
            className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 px-2 py-3 text-center text-[10px] leading-tight transition-colors hover:border-brand hover:text-brand sm:text-xs"
          >
            <Phone className="h-4 w-4" />
            <span>Call</span>
          </a>
        )}
        {item.instagram && (
          <a
            href={instagramUrl(item.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram for ${item.name}`}
            className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 px-2 py-3 text-center text-[10px] leading-tight transition-colors hover:border-instagram hover:text-instagram sm:text-xs"
          >
            <InstagramIcon className="h-4 w-4" />
            <span>Instagram</span>
          </a>
        )}
        {item.locationUrl && (
          <a
            href={item.locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Location for ${item.name}`}
            className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 px-2 py-3 text-center text-[10px] leading-tight transition-colors hover:border-brand hover:text-brand sm:text-xs"
            title={item.location}
          >
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="line-clamp-3 break-words">{item.location || 'Location'}</span>
          </a>
        )}
      </div>
    </article>
  );
}
