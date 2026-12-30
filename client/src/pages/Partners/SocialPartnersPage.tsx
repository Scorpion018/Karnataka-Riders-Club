import { useDeferredValue, useMemo, useState } from 'react';
import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { ProfileCard } from '@/components/cards/ProfileCard';
import { SEO } from '@/components/common/SEO';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/common/Skeleton';
import { PageHero } from '@/components/layout/PageHero';
import { ProfileModal } from '@/components/modals/ProfileModal';
import { useFetch } from '@/hooks/useFetch';
import { useSettings } from '@/hooks/useSettings';
import type { SocialPartner } from '@/types';
import { SearchBar } from '../Members/MembersPage';

export function SocialPartnersPage() {
  const settings = useSettings();
  const { data, error, reload } = useFetch<SocialPartner[]>('/api/partners');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<SocialPartner | null>(null);
  const deferred = useDeferredValue(query);

  const partners = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    const list = data ?? [];
    if (!q) return list;
    return list.filter((p) => [p.name, p.partnerType, p.designation].some((v) => v?.toLowerCase().includes(q)));
  }, [data, deferred]);

  return (
    <>
      <SEO title="Social Media Partners" description="Creators, photographers and communities who partner with the club." />
      <PageHero
        eyebrow="Creators & Communities"
        title="Social Media Partners"
        subtitle="The vloggers, photographers and pages who help share our journeys with the world."
        image={settings.pageImages.partners}
      >
        <div className="mt-8">
          <SearchBar value={query} onChange={setQuery} placeholder="Search partners" count={data ? partners.length : undefined} />
        </div>
      </PageHero>

      <div className="container-x py-8 sm:py-16 lg:py-20">
        {!data && !error && <CardGridSkeleton count={8} className="lg:grid-cols-4" itemClassName="h-96" />}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {data && partners.length === 0 && <EmptyState title="No partners found" message={query ? `Nothing matches “${query}”.` : 'Partners will appear here soon.'} />}
        {partners.length > 0 && (
          <Stagger key={deferred} className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {partners.map((partner) => (
              <StaggerItem key={partner.id}>
                <ProfileCard
                  name={partner.name}
                  photo={partner.photo}
                  subtitle={partner.designation || partner.partnerType}
                  text={partner.intro}
                  featured={partner.featured}
                  compactOnMobile
                  onClick={() => setSelected(partner)}
                  ctaLabel="View partner"
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
      <ProfileModal
        profile={
          selected
            ? {
                name: selected.name,
                photo: selected.photo,
                type: selected.partnerType,
                designation: selected.designation,
                about: selected.about,
                intro: selected.intro,
                instagram: selected.instagram,
                phone: selected.phone,
                youtube: selected.youtube,
                website: selected.website,
                details: selected.details,
              }
            : null
        }
        onClose={() => setSelected(null)}
      />
    </>
  );
}
