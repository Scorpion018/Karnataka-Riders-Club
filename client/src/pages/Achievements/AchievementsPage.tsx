import { useMemo } from 'react';
import { Reveal, Stagger, StaggerItem } from '@/components/animations/Reveal';
import { AchievementCard } from '@/components/cards/AchievementCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import { SEO } from '@/components/common/SEO';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/common/Skeleton';
import { PageHero } from '@/components/layout/PageHero';
import { useFetch } from '@/hooks/useFetch';
import { useSettings } from '@/hooks/useSettings';
import type { Achievement } from '@/types';

export function AchievementsPage() {
  const settings = useSettings();
  const { data, error, reload } = useFetch<Achievement[]>('/api/achievements');

  const { featured, latest } = useMemo(() => {
    const list = data ?? [];
    const featuredItems = list.filter((a) => a.featured).sort((a, b) => a.order - b.order);
    const rest = list.filter((a) => !a.featured).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return { featured: featuredItems, latest: rest };
  }, [data]);

  const [lead, ...otherFeatured] = featured;

  return (
    <>
      <SEO title="Recent Achievements" description="Club milestones, long-distance rides, events and community accomplishments." />
      <PageHero
        eyebrow="Milestones"
        title="Recent Achievements"
        subtitle="Stories of milestones, long-distance rides, events and community moments."
        image={settings.pageImages.achievements || lead?.cover || data?.[0]?.cover}
      />

      <div className="container-x space-y-20 py-16 lg:py-20">
        {!data && !error && <CardGridSkeleton count={6} />}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {data && data.length === 0 && <EmptyState title="No stories yet" message="Achievements will be published here soon." />}

        {lead && (
          <section aria-label="Featured achievements" className="space-y-6">
            <Reveal>
              <AchievementCard item={lead} featured />
            </Reveal>
            {otherFeatured.length > 0 && (
              <Stagger className="grid gap-6 md:grid-cols-2">
                {otherFeatured.map((item) => (
                  <StaggerItem key={item.id}>
                    <AchievementCard item={item} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </section>
        )}

        {latest.length > 0 && (
          <section aria-labelledby="latest-stories">
            <div id="latest-stories">
              <SectionHeading eyebrow="Stories" title="More From The Club" align="left" />
            </div>
            <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((item) => (
                <StaggerItem key={item.id}>
                  <AchievementCard item={item} />
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        )}
      </div>
    </>
  );
}
