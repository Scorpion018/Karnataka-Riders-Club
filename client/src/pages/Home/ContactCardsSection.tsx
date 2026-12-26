import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { ContactCard } from '@/components/cards/ContactCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { Homepage } from '@/types';
import { cn } from '@/utils/format';

const SPAN: Record<string, string> = {
  large: 'sm:col-span-2 sm:row-span-2',
  wide: 'sm:col-span-2',
  tall: 'sm:row-span-2',
  small: '',
};

export function ContactCardsSection({ contact }: { contact: Homepage['contact'] }) {
  return (
    <section className="section bg-bg-soft" aria-labelledby="contact-heading">
      <div className="container-x">
        <div id="contact-heading">
          <SectionHeading eyebrow="Connect" title={contact.heading || 'STAY CONNECTED'} subtitle={contact.subtitle} align="left" />
        </div>
        <Stagger className="mt-12 grid auto-rows-[minmax(220px,auto)] grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {contact.cards.map((card) => (
            <StaggerItem key={card.id} className={cn('flex', SPAN[card.size])}>
              <ContactCard card={card} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
