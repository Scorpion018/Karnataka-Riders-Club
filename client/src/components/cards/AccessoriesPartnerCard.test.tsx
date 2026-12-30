import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AccessoryPartner } from '@/types';
import { AccessoriesPartnerCard } from './AccessoriesPartnerCard';

const partner: AccessoryPartner = {
  id: 'sample-helmets',
  order: 0,
  published: true,
  createdAt: '',
  updatedAt: '',
  name: 'Sample Helmets',
  logo: '',
  title: 'Certified Helmets',
  subtitle: '',
  description: 'Certified full-face helmets.',
  mediaType: 'image',
  image: '',
  youtubeUrl: '',
  url: '',
  ctaLabel: '',
  phone: '+1 (202) 555-0123',
  instagram: '@riders_club_test',
};

describe('AccessoriesPartnerCard', () => {
  it('shows partner details with working phone and Instagram links', () => {
    render(<AccessoriesPartnerCard item={partner} />);

    expect(screen.getByRole('heading', { name: 'Sample Helmets' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Sample Helmets logo' })).toBeInTheDocument();
    expect(screen.getByText('Certified full-face helmets.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Call Sample Helmets/ })).toHaveAttribute('href', 'tel:+12025550123');
    expect(screen.getByRole('link', { name: 'Instagram for Sample Helmets' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/riders_club_test',
    );
    expect(screen.queryByText('Certified Helmets')).not.toBeInTheDocument();
  });
});
