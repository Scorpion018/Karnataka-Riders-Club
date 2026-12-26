import { withBasePath } from '@/utils/sitePath';

/**
 * Where the "Admin" links go. Content is edited in Google Sheets, so this is the optional
 * VITE_ADMIN_URL (for example the Sheet's address). Empty hides the Admin links.
 */
export const ADMIN_URL: string = ((import.meta.env.VITE_ADMIN_URL as string | undefined) ?? '').trim();

/** Gallery photos and the rules poster are plain files, so downloading is a direct link. */
export const photoDownloadUrl = (photo: { src: string }) => withBasePath(photo.src);
export const rulesDownloadUrl = (image: string) => withBasePath(image);
