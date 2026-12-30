/**
 * Validation rules for every piece of website content. Each sheet row is checked
 * against these before it can reach the published site.
 */
import crypto from 'node:crypto';
import { z } from 'zod';
import { isMediaUrl, isPhone, isSafeUrl, isSafeUrlOrPhone, sanitizeRichText } from './sanitize.js';
import { extractYouTubeId } from './youtube.js';

const randomId = (bytes = 8) => crypto.randomBytes(bytes).toString('hex');

const text = (max = 200, fallback = '') => z.string().trim().max(max).default(fallback);
const required = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
const plain = (max = 5000) => z.string().max(max).default('');
const richText = z.string().max(300_000).transform(sanitizeRichText).default('');
const safeUrl = z
  .string()
  .trim()
  .max(2000)
  .refine(isSafeUrl, 'Enter a valid http(s), mailto: or tel: link, or a site path like /rides')
  .default('');
const mediaRef = z.string().trim().max(1000).refine(isMediaUrl, 'Invalid image reference');
const mediaUrl = mediaRef.default('');
const youtubeUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => !v || extractYouTubeId(v) !== null, 'Enter a valid YouTube video link')
  .default('');
const phone = z.string().trim().max(30).refine(isPhone, 'Enter a valid phone number').default('');
const email = z
  .string()
  .trim()
  .max(200)
  .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address')
  .default('');
const isoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const dateStr = z.string().trim().refine((v) => !v || isoDate(v), 'Use the YYYY-MM-DD format').default('');
const slug = z
  .string()
  .trim()
  .max(100)
  .refine((v) => !v || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), 'Use lowercase letters, numbers and hyphens')
  .default('');
const flag = (fallback: boolean) => z.boolean().default(fallback);
const subId = z.string().min(1).max(64).default(() => randomId(6));

const baseItem = {
  id: z.string().min(1).max(64),
  order: z.number().int().default(0),
  published: flag(true),
  createdAt: text(40),
  updatedAt: text(40),
};

/* ----------------------------- Collections ----------------------------- */

export const memberSchema = z.object({
  ...baseItem,
  name: required('Name', 120),
  memberId: text(40),
  designation: text(120),
  intro: text(300),
  about: plain(5000),
  photo: mediaUrl,
  motorcycle: text(120),
  city: text(120),
  instagram: text(200),
  phone,
  details: plain(3000),
  dateJoined: dateStr,
  birthday: dateStr,
  featured: flag(false),
  showPhone: flag(false),
  showInstagram: flag(true),
  showCity: flag(true),
  showMotorcycle: flag(true),
  showDetails: flag(true),
});

export const socialPartnerSchema = z.object({
  ...baseItem,
  name: required('Name', 120),
  partnerType: text(120),
  designation: text(120),
  intro: text(300),
  about: plain(5000),
  photo: mediaUrl,
  instagram: text(200),
  phone,
  youtube: safeUrl,
  website: safeUrl,
  details: plain(3000),
  featured: flag(false),
  showPhone: flag(false),
  showInstagram: flag(true),
  showDetails: flag(true),
});

export const leaderSchema = z.object({
  ...baseItem,
  name: required('Name', 120),
  role: required('Role', 80),
  description: text(240),
  photo: mediaUrl,
  instagram: text(200),
  phone,
});

export const rideStatuses = ['upcoming', 'ongoing', 'completed', 'cancelled'] as const;

export const rideSchema = z.object({
  ...baseItem,
  title: required('Title', 160),
  slug,
  banner: mediaUrl,
  date: z.string().trim().refine(isoDate, 'Ride date is required (YYYY-MM-DD)'),
  endDate: dateStr,
  location: text(160),
  startPoint: text(160),
  destination: text(160),
  distanceKm: z.number().min(0).max(100_000).default(0),
  description: text(600),
  content: richText,
  status: z.enum(rideStatuses).default('upcoming'),
  externalUrl: safeUrl,
  featured: flag(false),
});

export const photoSchema = z.object({
  ...baseItem,
  src: z.string().trim().min(1, 'Image is required').max(1000).refine(isMediaUrl, 'Invalid image reference'),
  caption: text(200),
  description: plain(1000),
  albumId: text(64),
  featured: flag(false),
  downloadable: flag(true),
  originalName: text(200),
});

export const albumSchema = z.object({
  ...baseItem,
  name: required('Album name', 80),
  slug,
  description: text(400),
  cover: mediaUrl,
});

export const productStatuses = ['available', 'out_of_stock', 'coming_soon'] as const;

export const productSchema = z.object({
  ...baseItem,
  name: required('Product name', 160),
  subtitle: text(160),
  description: plain(2000),
  price: z.number().min(0).max(10_000_000).default(0),
  image: mediaUrl,
  status: z.enum(productStatuses).default('available'),
  category: text(80),
  url: safeUrl,
  ctaLabel: text(40),
});

export const achievementSchema = z.object({
  ...baseItem,
  title: required('Title', 200),
  slug,
  subtitle: text(240),
  date: dateStr,
  cover: mediaUrl,
  excerpt: text(600),
  content: richText,
  photos: z.array(mediaRef).max(100).default([]),
  videos: z.array(youtubeUrl).max(20).default([]),
  links: z
    .array(z.object({ id: subId, label: text(120), url: safeUrl }))
    .max(20)
    .default([]),
  featured: flag(false),
});

export const mediaPartnerSchema = z.object({
  ...baseItem,
  name: required('Name', 120),
  logo: mediaUrl,
  title: text(160),
  subtitle: text(200),
  description: plain(2000),
  mediaType: z.enum(['image', 'youtube']).default('image'),
  image: mediaUrl,
  youtubeUrl,
  url: safeUrl,
  ctaLabel: text(40),
});

export const accessoryPartnerSchema = mediaPartnerSchema.extend({
  phone,
  instagram: text(300),
  location: text(500),
  locationUrl: safeUrl,
});

/* ------------------------------ Documents ------------------------------ */

const navItem = z.object({
  id: subId,
  label: required('Label', 40),
  path: safeUrl,
  visible: flag(true),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1, 'Site name is required').max(80).default('Karnataka Riders Club'),
  shortName: text(20, 'KRC'),
  tagline: text(160),
  description: text(600),
  logo: mediaUrl.default('/logo.jpg'),
  foundingYear: z.number().int().min(1900).max(2100).default(2015),
  contact: z
    .object({ phone, email, whatsapp: safeUrl, address: text(300) })
    .prefault({}),
  social: z
    .object({ instagram: safeUrl, youtube: safeUrl, whatsapp: safeUrl, facebook: safeUrl })
    .prefault({}),
  nav: z.array(navItem).max(20).default([]),
  clubCard: z
    .object({
      title: text(80),
      text: text(300),
      image: mediaUrl,
      sinceLabel: text(40, 'Since'),
      yearsText: text(120, '{years}+ years riding'),
      joinLabel: text(40, 'Join Us'),
      joinUrl: safeUrl.default('/join'),
    })
    .prefault({}),
  footer: z
    .object({ about: text(600), copyright: text(200), privacyHtml: richText, termsHtml: richText })
    .prefault({}),
  seo: z.object({ title: text(120), description: text(300), ogImage: mediaUrl }).prefault({}),
  pageImages: z
    .object({
      rides: mediaUrl,
      members: mediaUrl,
      photos: mediaUrl,
      achievements: mediaUrl,
      goodies: mediaUrl,
      partners: mediaUrl,
      legal: mediaUrl,
    })
    .prefault({}),
  galleryDownloads: flag(true),
});

const sectionHead = {
  enabled: flag(true),
  heading: text(120),
  subtitle: text(300),
};

const slide = z.object({
  id: subId,
  image: mediaUrl,
  title: text(120),
  subtitle: text(160),
  description: text(400),
  ctaText: text(40),
  ctaUrl: safeUrl,
  enabled: flag(true),
});

const banner = z.object({
  id: subId,
  image: mediaUrl,
  title: text(120),
  subtitle: text(160),
  description: text(500),
  buttonText: text(40),
  buttonUrl: safeUrl,
  enabled: flag(true),
});

const contactCard = z.object({
  id: subId,
  type: z.enum(['whatsapp', 'youtube', 'instagram', 'facebook', 'phone', 'custom']).default('custom'),
  title: text(80),
  description: text(240),
  url: z
    .string()
    .trim()
    .max(2000)
    .refine(isSafeUrlOrPhone, 'Enter a valid link or phone number')
    .default(''),
  image: mediaUrl,
  size: z.enum(['large', 'wide', 'tall', 'small']).default('small'),
  enabled: flag(true),
});

const stat = z
  .object({
    label: text(60),
    mode: z.enum(['auto', 'manual']).default('auto'),
    value: z.number().min(0).max(10_000_000).default(0),
    suffix: text(6),
  })
  .prefault({});

const benefit = z.object({ id: subId, title: text(80), description: text(300) });

export const homepageSchema = z.object({
  hero: z
    .object({
      autoplayMs: z.number().int().min(2000).max(30_000).default(6000),
      slides: z.array(slide).max(30).default([]),
    })
    .prefault({}),
  banners: z.array(banner).max(6).default([]),
  leadership: z.object(sectionHead).prefault({}),
  birthdays: z.object(sectionHead).prefault({}),
  activeMembers: z
    .object({
      ...sectionHead,
      entries: z.array(z.object({ id: subId, memberId: required('Member ID', 40), enabled: flag(true) })).max(100).default([]),
    })
    .prefault({}),
  contact: z.object({ ...sectionHead, eyebrow: text(80, 'Connect'), cards: z.array(contactCard).max(12).default([]) }).prefault({}),
  why: z
    .object({
      enabled: flag(true),
      heading: text(120),
      intro: text(240),
      description: plain(2000),
      image: mediaUrl,
      benefits: z.array(benefit).max(24).default([]),
      ctaText: text(40),
      ctaUrl: safeUrl,
    })
    .prefault({}),
  stats: z
    .object({ ...sectionHead, isDemo: flag(true), riders: stat, rides: stat, years: stat })
    .prefault({}),
  gallery: z
    .object({
      ...sectionHead,
      continuous: flag(true),
      limit: z.number().int().min(3).max(60).default(12),
    })
    .prefault({}),
  youtube: z
    .object({
      enabled: flag(true),
      heading: text(120),
      url: youtubeUrl,
      title: text(160),
      subtitle: text(200),
      description: plain(2000),
    })
    .prefault({}),
  collaborations: z.object(sectionHead).prefault({}),
  accessories: z.object(sectionHead).prefault({}),
  rules: z.object({ enabled: flag(true) }).prefault({}),
});

export const communitySchema = z.object({
  title: text(120),
  heading: text(160),
  subtitle: text(300),
  intro: plain(2000),
  description: richText,
  benefits: z.array(benefit).max(24).default([]),
  banner: mediaUrl,
  bannerTitle: text(120),
  bannerSubtitle: text(240),
  bannerUrl: safeUrl,
  ctaLabel: text(40),
  ctaUrl: safeUrl,
  extraHtml: richText,
});

export const rulesSchema = z.object({
  heading: text(120),
  subtitle: text(300),
  image: mediaUrl,
  allowDownload: flag(true),
  showText: flag(true),
  intro: richText,
  sections: z
    .array(z.object({ id: subId, title: text(160), content: richText, enabled: flag(true) }))
    .max(60)
    .default([]),
});

export type Member = z.infer<typeof memberSchema>;
export type SocialPartner = z.infer<typeof socialPartnerSchema>;
export type Leader = z.infer<typeof leaderSchema>;
export type Ride = z.infer<typeof rideSchema>;
export type Photo = z.infer<typeof photoSchema>;
export type Album = z.infer<typeof albumSchema>;
export type Product = z.infer<typeof productSchema>;
export type Achievement = z.infer<typeof achievementSchema>;
export type MediaPartner = z.infer<typeof mediaPartnerSchema>;
export type AccessoryPartner = z.infer<typeof accessoryPartnerSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Homepage = z.infer<typeof homepageSchema>;
export type Community = z.infer<typeof communitySchema>;
export type Rules = z.infer<typeof rulesSchema>;
