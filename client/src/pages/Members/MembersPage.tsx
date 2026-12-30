import { Search, X } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { ProfileCard } from '@/components/cards/ProfileCard';
import { SEO } from '@/components/common/SEO';
import { CardGridSkeleton, EmptyState, ErrorState } from '@/components/common/Skeleton';
import { PageHero } from '@/components/layout/PageHero';
import { ProfileModal, type ProfileDetails } from '@/components/modals/ProfileModal';
import { useFetch } from '@/hooks/useFetch';
import { useSettings } from '@/hooks/useSettings';
import type { Member } from '@/types';

export function SearchBar({ value, onChange, placeholder, count }: { value: string; onChange: (v: string) => void; placeholder: string; count?: number }) {
  return (
    <div className="relative w-full max-w-xl">
      <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-14 w-full rounded-full border border-line bg-surface pr-24 pl-14 text-sm shadow-lg transition outline-none focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
      />
      <div className="absolute top-1/2 right-4 flex -translate-y-1/2 items-center gap-2">
        {count !== undefined && <span className="text-xs text-muted">{count}</span>}
        {value && (
          <button type="button" onClick={() => onChange('')} className="rounded-full p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export function memberToProfile(member: Member): ProfileDetails {
  return {
    name: member.name,
    photo: member.photo,
    designation: member.designation,
    memberId: member.memberId,
    about: member.about,
    intro: member.intro,
    motorcycle: member.motorcycle,
    city: member.city,
    instagram: member.instagram,
    phone: member.phone,
    details: member.details,
    dateJoined: member.dateJoined,
    birthday: member.birthday,
  };
}

export function MembersPage() {
  const settings = useSettings();
  const { data, error, reload } = useFetch<Member[]>('/api/members');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Member | null>(null);
  const deferred = useDeferredValue(query);

  const members = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    const list = data ?? [];
    if (!q) return list;
    return list.filter((m) => [m.name, m.designation, m.city, m.motorcycle, m.memberId].some((v) => v?.toLowerCase().includes(q)));
  }, [data, deferred]);

  return (
    <>
      <SEO title="Members" description="Meet the riders of the club — road captains, tourers and adventure seekers." />
      <PageHero
        eyebrow="The Riding Family"
        title="Our Members"
        subtitle="The riders who make every journey memorable. Tap a profile to know more."
        image={settings.pageImages.members}
      >
        <div className="mt-8">
          <SearchBar value={query} onChange={setQuery} placeholder="Search members by name, city or motorcycle" count={data ? members.length : undefined} />
        </div>
      </PageHero>

      <div className="container-x py-8 sm:py-16 lg:py-20">
        {!data && !error && <CardGridSkeleton count={8} className="lg:grid-cols-4" itemClassName="h-96" />}
        {error && !data && <ErrorState message={error.message} onRetry={reload} />}
        {data && members.length === 0 && <EmptyState title="No members found" message={query ? `Nothing matches “${query}”.` : 'Members will appear here soon.'} />}
        {members.length > 0 && (
          <Stagger key={deferred} className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {members.map((member) => (
              <StaggerItem key={member.id}>
                <ProfileCard
                  name={member.name}
                  photo={member.photo}
                  subtitle={member.designation}
                  text={member.intro}
                  featured={member.featured}
                  compactOnMobile
                  onClick={() => setSelected(member)}
                />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
      <ProfileModal profile={selected ? memberToProfile(selected) : null} onClose={() => setSelected(null)} />
    </>
  );
}
