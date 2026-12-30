import { HeroCarousel } from '@/components/carousels/HeroCarousel';
import { SEO } from '@/components/common/SEO';
import { ErrorState, Skeleton } from '@/components/common/Skeleton';
import { useFetch } from '@/hooks/useFetch';
import { useSettings } from '@/hooks/useSettings';
import type { HomepagePayload } from '@/types';
import { AccessoriesSection } from './AccessoriesSection';
import { BannersSection } from './BannersSection';
import { CollaborationsSection } from './CollaborationsSection';
import { ContactCardsSection } from './ContactCardsSection';
import { GallerySection } from './GallerySection';
import { LeadershipSection } from './LeadershipSection';
import { ActiveMembersSection, BirthdaysSection } from './MemberSpotlightSections';
import { RulesSection } from './RulesSection';
import { StatsSection } from './StatsSection';
import { WhyChooseSection } from './WhyChooseSection';
import { YouTubeSection } from './YouTubeSection';

function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading homepage">
      <Skeleton className="h-[100svh] rounded-none" />
      <div className="container-x space-y-6 py-20">
        <Skeleton className="h-[420px] rounded-[2rem]" />
        <Skeleton className="h-[420px] rounded-[2rem]" />
      </div>
    </div>
  );
}

export function HomePage() {
  const settings = useSettings();
  const { data, error, reload } = useFetch<HomepagePayload>('/api/homepage');

  if (!data) {
    if (error) {
      return (
        <div className="container-x pt-40 pb-24">
          <ErrorState message={error.message} onRetry={reload} />
        </div>
      );
    }
    return <HomeSkeleton />;
  }

  const h = data.homepage;
  return (
    <>
      <SEO />
      <HeroCarousel slides={h.hero.slides} autoplayMs={h.hero.autoplayMs} siteName={settings.siteName} tagline={settings.tagline} />
      <div id="home-content" />
      {h.banners.length > 0 && <BannersSection banners={h.banners} />}
      {h.birthdays.enabled && <BirthdaysSection head={h.birthdays} members={data.birthdays} />}
      {h.leadership.enabled && data.leadership.length > 0 && <LeadershipSection head={h.leadership} leaders={data.leadership} />}
      {h.activeMembers.enabled && data.activeMembers.length > 0 && <ActiveMembersSection head={h.activeMembers} members={data.activeMembers} />}
      {h.contact.enabled && h.contact.cards.length > 0 && <ContactCardsSection contact={h.contact} facebookUrl={settings.social.facebook} />}
      {h.why.enabled && <WhyChooseSection why={h.why} />}
      {h.stats.enabled && <StatsSection head={h.stats} isDemo={h.stats.isDemo} stats={data.stats} />}
      {h.gallery.enabled && data.gallery.length > 0 && <GallerySection head={h.gallery} photos={data.gallery} downloads={settings.galleryDownloads} />}
      {h.youtube.enabled && h.youtube.url && <YouTubeSection video={h.youtube} />}
      {h.collaborations.enabled && data.collaborations.length > 0 && <CollaborationsSection head={h.collaborations} items={data.collaborations} />}
      {h.accessories.enabled && data.accessories.length > 0 && <AccessoriesSection head={h.accessories} items={data.accessories} />}
      {h.rules.enabled && <RulesSection rules={data.rules} />}
    </>
  );
}
