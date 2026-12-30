import { useFetch } from './useFetch';
import type { Settings } from '@/types';

export const DEFAULT_SETTINGS: Settings = {
  siteName: 'Karnataka Riders Club',
  shortName: 'KRC',
  tagline: 'Ride Together. Ride Safe.',
  description: '',
  logo: '/logo.jpg',
  foundingYear: 2015,
  contact: { phone: '', email: '', whatsapp: '', address: '' },
  social: { instagram: '', youtube: '', whatsapp: '', facebook: '' },
  nav: [
    { id: 'home', label: 'Home', path: '/', visible: true },
    { id: 'rides', label: 'Rides', path: '/rides', visible: true },
    { id: 'members', label: 'Members', path: '/members', visible: true },
    { id: 'photos', label: 'Photos', path: '/photos', visible: true },
    { id: 'achievements', label: 'Recent Achievements', path: '/achievements', visible: true },
    { id: 'join', label: 'Join Community', path: '/join', visible: true },
    { id: 'goodies', label: 'Buy Goodies', path: '/goodies', visible: true },
    { id: 'partners', label: 'Social Media Partners', path: '/partners', visible: true },
  ],
  clubCard: {
    title: '',
    text: '',
    image: '',
    sinceLabel: 'Since',
    yearsText: '{years}+ years riding',
    joinLabel: 'Join Us',
    joinUrl: '/join',
  },
  footer: { about: '', copyright: '', privacyHtml: '', termsHtml: '' },
  seo: { title: '', description: '', ogImage: '' },
  pageImages: { rides: '', members: '', photos: '', achievements: '', goodies: '', partners: '', legal: '' },
  galleryDownloads: true,
};

const isObject = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

/** Fills any missing keys from the defaults so partial or older settings files never break rendering. */
function withDefaults(data: Partial<Settings>): Settings {
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    const fallback = (DEFAULT_SETTINGS as unknown as Record<string, unknown>)[key];
    merged[key] = isObject(fallback) && isObject(value) ? { ...fallback, ...value } : value;
  }
  return merged as unknown as Settings;
}

let lastRaw: unknown;
let lastMerged: Settings = DEFAULT_SETTINGS;

export function useSettings(): Settings {
  const { data } = useFetch<Partial<Settings>>('/api/settings');
  if (!data) return DEFAULT_SETTINGS;
  if (data !== lastRaw) {
    lastRaw = data;
    lastMerged = withDefaults(data);
  }
  return lastMerged;
}
