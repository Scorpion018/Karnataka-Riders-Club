import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AccessoryPartner } from '@/types';
import { AccessoriesPartnerCard } from './AccessoriesPartnerCard';

const partner: AccessoryPartner = {
  id: 'bike-buddies',
  order: 0,
  published: true,
  createdAt: '',
  updatedAt: '',
  name: 'Bike Buddies',
  logo: '/bikebuddies.jpeg',
  title: 'Bike Buddies',
  subtitle: 'Rev up your Ride',
  description: 'Premium helmets and riding gear.',
  mediaType: 'image',
  image: '',
  youtubeUrl: '',
  url: '',
  ctaLabel: '',
  phone: '+919591646569',
  instagram: 'https://www.instagram.com/bikebuddiestd/?hl=en',
  location: '350, Kempegowdanagar, Bengaluru',
  locationUrl: 'https://maps.app.goo.gl/RGq7YrvbEC7P8pRs7',
};

describe('AccessoriesPartnerCard', () => {
  it('shows partner details with working WhatsApp, phone, Instagram and location links', () => {
    render(<AccessoriesPartnerCard item={partner} />);

    expect(screen.getByRole('heading', { name: 'Bike Buddies' })).toBeInTheDocument();
    expect(screen.getAllByText('B', { selector: 'span.text-red-600' })).toHaveLength(2);
    expect(screen.getByText('Rev up your Ride')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Bike Buddies logo' })).toBeInTheDocument();
    expect(screen.getByText('Premium helmets and riding gear.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'WhatsApp Bike Buddies' })).toHaveAttribute('href', 'https://wa.me/919591646569');
    expect(screen.getByRole('link', { name: /Call Bike Buddies/ })).toHaveAttribute('href', 'tel:+919591646569');
    expect(screen.getByRole('link', { name: 'Instagram for Bike Buddies' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/bikebuddiestd/?hl=en',
    );
    expect(screen.getByRole('link', { name: 'Location for Bike Buddies' })).toHaveAttribute('href', 'https://maps.app.goo.gl/RGq7YrvbEC7P8pRs7');
  });
});
