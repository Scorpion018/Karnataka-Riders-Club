export interface BaseItem {
  id: string;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Member extends BaseItem {
  name: string;
  memberId: string;
  designation: string;
  intro: string;
  about: string;
  photo: string;
  motorcycle: string;
  city: string;
  instagram: string;
  phone: string;
  details: string;
  dateJoined: string;
  /** Month and day only (MM-DD); the birth year is not published. */
  birthday: string;
  featured: boolean;
  showPhone: boolean;
  showInstagram: boolean;
  showCity: boolean;
  showMotorcycle: boolean;
  showDetails: boolean;
}

export interface SocialPartner extends BaseItem {
  name: string;
  partnerType: string;
  designation: string;
  intro: string;
  about: string;
  photo: string;
  instagram: string;
  phone: string;
  youtube: string;
  website: string;
  details: string;
  featured: boolean;
  showPhone: boolean;
  showInstagram: boolean;
  showDetails: boolean;
}

export interface Leader extends BaseItem {
  name: string;
  role: string;
  description: string;
  photo: string;
  instagram: string;
  phone: string;
}

export type RideStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface Ride extends BaseItem {
  title: string;
  slug: string;
  banner: string;
  date: string;
  endDate: string;
  location: string;
  startPoint: string;
  destination: string;
  distanceKm: number;
  description: string;
  content: string;
  status: RideStatus;
  externalUrl: string;
  featured: boolean;
}

export interface Photo extends BaseItem {
  src: string;
  caption: string;
  description: string;
  albumId: string;
  featured: boolean;
  downloadable: boolean;
  originalName: string;
}

export interface Album extends BaseItem {
  name: string;
  slug: string;
  description: string;
  cover: string;
}

export type ProductStatus = 'available' | 'out_of_stock' | 'coming_soon';

export interface Product extends BaseItem {
  name: string;
  subtitle: string;
  description: string;
  price: number;
  image: string;
  status: ProductStatus;
  category: string;
  url: string;
  ctaLabel: string;
}

export interface Achievement extends BaseItem {
  title: string;
  slug: string;
  subtitle: string;
  date: string;
  cover: string;
  excerpt: string;
  content?: string;
  photos: string[];
  videos: string[];
  links: { id: string; label: string; url: string }[];
  featured: boolean;
}

export interface MediaPartner extends BaseItem {
  name: string;
  logo: string;
  title: string;
  subtitle: string;
  description: string;
  mediaType: 'image' | 'youtube';
  image: string;
  youtubeUrl: string;
  url: string;
  ctaLabel: string;
}

export interface AccessoryPartner extends MediaPartner {
  phone: string;
  instagram: string;
  location: string;
  locationUrl: string;
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
  visible: boolean;
}

export interface Settings {
  siteName: string;
  shortName: string;
  tagline: string;
  description: string;
  logo: string;
  foundingYear: number;
  contact: { phone: string; email: string; whatsapp: string; address: string };
  social: { instagram: string; youtube: string; whatsapp: string; facebook: string };
  nav: NavItem[];
  clubCard: {
    title: string;
    text: string;
    image: string;
    sinceLabel: string;
    yearsText: string;
    joinLabel: string;
    joinUrl: string;
  };
  footer: { about: string; copyright: string; privacyHtml: string; termsHtml: string };
  seo: { title: string; description: string; ogImage: string };
  pageImages: Record<'rides' | 'members' | 'photos' | 'achievements' | 'goodies' | 'partners' | 'legal', string>;
  galleryDownloads: boolean;
}

export interface SectionHead {
  enabled: boolean;
  heading: string;
  subtitle: string;
}

export interface HeroSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  description: string;
  ctaText: string;
  ctaUrl: string;
  enabled: boolean;
}

export interface Banner {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
  enabled: boolean;
}

export type ContactType = 'whatsapp' | 'youtube' | 'instagram' | 'facebook' | 'phone' | 'custom';

export interface ContactCardData {
  id: string;
  type: ContactType;
  title: string;
  description: string;
  url: string;
  image: string;
  size: 'large' | 'wide' | 'tall' | 'small';
  enabled: boolean;
}

export interface Benefit {
  id: string;
  title: string;
  description: string;
}

export interface StatConfig {
  label: string;
  mode: 'auto' | 'manual';
  value: number;
  suffix: string;
}

export interface Homepage {
  hero: { autoplayMs: number; slides: HeroSlide[] };
  banners: Banner[];
  leadership: SectionHead;
  birthdays: SectionHead;
  activeMembers: SectionHead & { entries: { id: string; memberId: string; enabled: boolean }[] };
  contact: SectionHead & { eyebrow: string; cards: ContactCardData[] };
  why: {
    enabled: boolean;
    heading: string;
    intro: string;
    description: string;
    image: string;
    benefits: Benefit[];
    ctaText: string;
    ctaUrl: string;
  };
  stats: SectionHead & { isDemo: boolean; riders: StatConfig; rides: StatConfig; years: StatConfig };
  gallery: SectionHead & { continuous: boolean; limit: number };
  youtube: { enabled: boolean; heading: string; url: string; title: string; subtitle: string; description: string };
  collaborations: SectionHead;
  accessories: SectionHead;
  rules: { enabled: boolean };
}

export interface RuleSection {
  id: string;
  title: string;
  content: string;
  enabled: boolean;
}

export interface Rules {
  heading: string;
  subtitle: string;
  image: string;
  allowDownload: boolean;
  showText: boolean;
  intro: string;
  sections: RuleSection[];
}

export interface Community {
  title: string;
  heading: string;
  subtitle: string;
  intro: string;
  description: string;
  benefits: Benefit[];
  banner: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  extraHtml: string;
}

export interface StatValue {
  label: string;
  value: number;
  suffix: string;
  mode: 'auto' | 'manual';
}

export interface HomepagePayload {
  homepage: Homepage;
  leadership: Leader[];
  birthdays: Member[];
  activeMembers: Member[];
  collaborations: MediaPartner[];
  accessories: AccessoryPartner[];
  gallery: Photo[];
  rules: Rules;
  stats: { riders: StatValue; rides: StatValue; years: StatValue };
}

export interface GalleryPayload {
  albums: Album[];
  photos: Photo[];
  downloadsEnabled: boolean;
}
