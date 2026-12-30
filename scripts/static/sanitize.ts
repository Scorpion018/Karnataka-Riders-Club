import sanitizeHtml from 'sanitize-html';

const PHONE = /^\+?[0-9 ()-]{5,20}$/;
const ROOT_PUBLIC_IMAGE = /^\/[A-Za-z0-9_-]+\.(?:jpe?g|png|webp|gif|avif)$/i;

export function isPublicImagePath(value: string): boolean {
  return ROOT_PUBLIC_IMAGE.test(value);
}

export function isExternalUrl(href: string | undefined): boolean {
  return Boolean(href && /^https?:\/\//i.test(href));
}

export function isSafeUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return !value.includes('\\');
  if (value.startsWith('#')) return true;
  try {
    const url = new URL(value);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function isSafeUrlOrPhone(value: string): boolean {
  return isSafeUrl(value) || PHONE.test(value);
}

export function isPhone(value: string): boolean {
  return !value || PHONE.test(value);
}

export function isMediaUrl(value: string): boolean {
  if (!value) return true;
  if (isPublicImagePath(value)) return true;
  if (value.startsWith('/uploads/')) {
    return /^\/uploads\/[A-Za-z0-9/_.-]+$/.test(value) && !value.includes('..');
  }
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeRichText(html: string): string {
  if (!html) return '';
  return sanitizeHtml(html, {
    allowedTags: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'h2', 'h3', 'h4', 'ul', 'ol', 'li',
      'blockquote', 'a', 'img', 'hr', 'code', 'pre', 'span',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h2',
      a: (tagName, attribs) => ({
        tagName,
        attribs: isExternalUrl(attribs.href)
          ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' }
          : { href: attribs.href ?? '', ...(attribs.title ? { title: attribs.title } : {}) },
      }),
    },
  }).trim();
}
