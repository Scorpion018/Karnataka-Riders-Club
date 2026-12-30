import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { ContactCard } from '@/components/cards/ContactCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { Homepage } from '@/types';
import { cn } from '@/utils/format';

const SPAN: Record<string, string> = {
  large: 'col-span-2 sm:col-span-2 sm:row-span-2',
  wide: 'sm:col-span-2',
  tall: 'sm:row-span-2',
  small: '',
};

export function ContactCardsSection({ contact, facebookUrl }: { contact: Homepage['contact']; facebookUrl: string }) {
  const cards = contact.cards
    .filter((card) => card.type !== 'facebook' || card.url || facebookUrl)
    .map((card) => (card.type === 'facebook' && !card.url ? { ...card, url: facebookUrl } : card));

  return (
    <section className="section bg-bg-soft" aria-labelledby="contact-heading">
      <div className="container-x">
        <div id="contact-heading">
          <SectionHeading eyebrow={contact.eyebrow || 'Connect'} title={contact.heading || 'STAY CONNECTED'} subtitle={contact.subtitle} align="left" />
        </div>
        <Stagger className="mt-12 grid auto-rows-[minmax(150px,auto)] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[minmax(220px,auto)] sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {cards.map((card) => (
            <StaggerItem key={card.id} className={cn('flex', SPAN[card.size])}>
              <ContactCard card={card} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
