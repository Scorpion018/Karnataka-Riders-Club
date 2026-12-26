import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { HeroSlide } from '@/types';
import { HeroCarousel } from './HeroCarousel';

const slide = (n: number): HeroSlide => ({
  id: `s${n}`,
  image: '',
  title: `Slide title ${n}`,
  subtitle: `Subtitle ${n}`,
  description: '',
  ctaText: 'Explore',
  ctaUrl: '/rides',
  enabled: true,
});

const renderHero = (slides: HeroSlide[]) =>
  render(
    <MemoryRouter>
      <HeroCarousel slides={slides} autoplayMs={60_000} siteName="Karnataka Riders Club" tagline="Ride together" />
    </MemoryRouter>,
  );

const counter = () => screen.getByRole('tablist', { name: 'Choose slide' }).textContent;

describe('HeroCarousel', () => {
  it('renders the first slide and navigation controls', () => {
    renderHero([slide(1), slide(2), slide(3)]);
    expect(screen.getByTestId('hero-carousel')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Slide title 1' })).toBeInTheDocument();
    expect(screen.getByTestId('hero-next')).toBeInTheDocument();
    expect(screen.getByTestId('hero-prev')).toBeInTheDocument();
    expect(counter()).toContain('01');
  });

  it('moves between slides with next, previous and the slide tabs', async () => {
    renderHero([slide(1), slide(2), slide(3)]);
    await act(async () => fireEvent.click(screen.getByTestId('hero-next')));
    expect(counter()).toContain('02');
    expect(screen.getByRole('tab', { name: 'Go to slide 2' })).toHaveAttribute('aria-selected', 'true');

    await act(async () => fireEvent.click(screen.getByTestId('hero-prev')));
    expect(counter()).toContain('01');

    await act(async () => fireEvent.click(screen.getByRole('tab', { name: 'Go to slide 3' })));
    expect(counter()).toContain('03');
  });

  it('falls back to the club name when there are no slides and hides controls', () => {
    renderHero([]);
    expect(screen.getByRole('heading', { level: 1, name: 'Karnataka Riders Club' })).toBeInTheDocument();
    expect(screen.queryByTestId('hero-next')).not.toBeInTheDocument();
  });
});
