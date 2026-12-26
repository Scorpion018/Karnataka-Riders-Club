import { describe, expect, it } from 'vitest';
import { birthdaysForMonth } from './MemberSpotlightSections';

describe('birthdaysForMonth', () => {
  it('shows only the requested month and orders birthdays by day', () => {
    const members = [
      { id: 'late', birthday: '12-28' },
      { id: 'other-month', birthday: '01-12' },
      { id: 'early', birthday: '12-03' },
      { id: 'no-birthday', birthday: '' },
    ];

    expect(birthdaysForMonth(members, 11).map((member) => member.id)).toEqual(['early', 'late']);
    expect(birthdaysForMonth(members, 0).map((member) => member.id)).toEqual(['other-month']);
  });
});
