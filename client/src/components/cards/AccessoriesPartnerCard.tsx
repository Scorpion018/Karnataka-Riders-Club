import { Phone } from 'lucide-react';
import { InstagramIcon } from '@/components/common/BrandIcons';
import { Img } from '@/components/common/Img';
import type { AccessoryPartner } from '@/types';
import { instagramHandle, instagramUrl, telHref } from '@/utils/format';

export function AccessoriesPartnerCard({ item }: { item: AccessoryPartner }) {
  const hasContacts = Boolean(item.phone || item.instagram);

  return (
    <article className="card flex h-full flex-col items-center p-5 text-center sm:p-6">
      <h3 className="font-heading text-lg font-semibold tracking-wide uppercase">{item.name}</h3>
      <div className="mt-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-line bg-ink">
        <Img src={item.logo} alt={`${item.name} logo`} variant="thumb" className="h-full w-full object-cover" />
      </div>
      {item.description && <p className="mt-4 text-sm leading-relaxed text-muted">{item.description}</p>}
      {hasContacts && (
        <div className={`mt-auto grid w-full gap-2 pt-5 ${item.phone && item.instagram ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {item.phone && (
            <a
              href={telHref(item.phone)}
              aria-label={`Call ${item.name} at ${item.phone}`}
              className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 px-2 py-2 text-xs transition-colors hover:border-brand hover:text-brand"
            >
              <Phone className="h-4 w-4" />
              <span className="max-w-full truncate">{item.phone}</span>
            </a>
          )}
          {item.instagram && (
            <a
              href={instagramUrl(item.instagram)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram for ${item.name}`}
              className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface-2 px-2 py-2 text-xs transition-colors hover:border-instagram hover:text-instagram"
            >
              <InstagramIcon className="h-4 w-4" />
              <span className="max-w-full truncate">{instagramHandle(item.instagram)}</span>
            </a>
          )}
        </div>
      )}
    </article>
  );
}
