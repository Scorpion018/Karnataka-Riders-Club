import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { AccessoriesPartnerCard } from '@/components/cards/AccessoriesPartnerCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { AccessoryPartner, SectionHead } from '@/types';

export function AccessoriesSection({ head, items }: { head: SectionHead; items: AccessoryPartner[] }) {
  return (
    <section className="section" aria-labelledby="accessories-heading">
      <div className="container-x">
        <div id="accessories-heading">
          <SectionHeading eyebrow="Trusted Gear" title={head.heading || 'ACCESSORIES PARTNERS'} subtitle={head.subtitle} />
        </div>
        <Stagger className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {items.map((item) => (
            <StaggerItem key={item.id} className={items.length === 1 ? 'lg:col-start-2' : undefined}>
              <AccessoriesPartnerCard item={item} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
