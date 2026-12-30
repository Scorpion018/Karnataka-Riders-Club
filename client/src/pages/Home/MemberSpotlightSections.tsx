import { useEffect, useState } from 'react';
import { Stagger, StaggerItem } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import type { Leader, Member, SectionHead } from '@/types';
import { LeaderCard } from './LeadershipSection';

function memberAsLeader(member: Member, role: string): Pick<Leader, 'name' | 'role' | 'description' | 'photo' | 'instagram' | 'phone'> {
  return {
    name: member.name,
    role,
    description: member.intro,
    photo: member.photo,
    instagram: '',
    phone: '',
  };
}

function monthName(month: number): string {
  return new Intl.DateTimeFormat('en-IN', { month: 'long' }).format(new Date(2020, month, 1));
}

export function birthdaysForMonth<T extends Pick<Member, 'id' | 'birthday'>>(members: T[], month: number): T[] {
  const monthValue = String(month + 1).padStart(2, '0');
  return members
    .filter((member) => /^\d{2}-\d{2}$/.test(member.birthday) && member.birthday.startsWith(`${monthValue}-`))
    .sort((a, b) => a.birthday.localeCompare(b.birthday));
}

export function BirthdaysSection({ head, members }: { head: SectionHead; members: Member[] }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const current = new Date();
    const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, 1);
    const timer = window.setTimeout(() => setNow(new Date()), nextMonth.getTime() - current.getTime());
    return () => window.clearTimeout(timer);
  }, [now.getMonth(), now.getFullYear()]);

  const birthdays = birthdaysForMonth(members, now.getMonth());

  if (birthdays.length === 0) return null;

  return (
    <section className="section relative overflow-hidden" aria-labelledby="birthdays-heading">
      <div className="pointer-events-none absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <div id="birthdays-heading">
          <SectionHeading
            eyebrow={monthName(now.getMonth())}
            title={head.heading || 'BIRTHDAYS THIS MONTH'}
            subtitle={head.subtitle}
          />
        </div>
        <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:mt-14 lg:grid-cols-4 lg:gap-6">
          {birthdays.map((member) => (
            <StaggerItem key={member.id}>
              <LeaderCard
                leader={memberAsLeader(
                  member,
                  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(
                    new Date(2020, Number(member.birthday.slice(0, 2)) - 1, Number(member.birthday.slice(3))),
                  ),
                )}
              />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function ActiveMembersSection({ head, members }: { head: SectionHead; members: Member[] }) {
  return (
    <section className="section relative overflow-hidden" aria-labelledby="active-members-heading">
      <div className="pointer-events-none absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <div id="active-members-heading">
          <SectionHeading eyebrow="Our Riding Family" title={head.heading || 'TOP 10 ACTIVE MEMBERS'} subtitle={head.subtitle} />
        </div>
        <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:mt-14 lg:grid-cols-4 lg:gap-6">
          {members.map((member) => (
            <StaggerItem key={member.id}>
              <LeaderCard leader={memberAsLeader(member, member.designation)} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
