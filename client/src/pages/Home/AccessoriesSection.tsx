import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { MediaPartnerCard } from '@/components/cards/MediaPartnerCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { MediaPartner, SectionHead } from '@/types';

export function AccessoriesSection({ head, items }: { head: SectionHead; items: MediaPartner[] }) {
  return (
    <section className="section" aria-labelledby="accessories-heading">
      <div className="container-x">
        <div id="accessories-heading">
          <SectionHeading eyebrow="Trusted Gear" title={head.heading || 'ACCESSORIES PARTNERS'} subtitle={head.subtitle} />
        </div>
        <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {items.map((item) => (
            <StaggerItem key={item.id}>
              <MediaPartnerCard item={item} compact />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
