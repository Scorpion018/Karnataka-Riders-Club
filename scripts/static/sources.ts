/** Loads the content workbook from Google Sheets or from a local .xlsx file. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleClient, loadServiceAccount } from './google.js';
import { readTabsFolder, TEMPLATE_DIR, TEMPLATE_XLSX } from './template.js';
import { readXlsx, type SheetData } from './xlsx.js';

try {
  process.loadEnvFile();
} catch {
  // .env is optional; CI passes settings as environment variables.
}

export const DEFAULT_TEMPLATE = TEMPLATE_XLSX;
export const PUBLIC_CONTACT_ENV_KEYS = [
  'CONTACT_PHONE',
  'CONTACT_EMAIL',
  'CONTACT_ADDRESS',
  'CONTACT_WHATSAPP_URL',
  'INSTAGRAM_HANDLE',
  'YOUTUBE_URL',
  'FACEBOOK_URL',
] as const;

export interface LoadedSheets {
  sheets: SheetData[];
  source: string;
  google: GoogleClient | null;
}

export function googleClient(): GoogleClient | null {
  const account = loadServiceAccount();
  return account ? new GoogleClient(account) : null;
}

/**
 * SHEET_FILE=path.xlsx reads a local file (handy for testing a downloaded copy);
 * otherwise GOOGLE_SHEET_ID reads the live sheet; otherwise the bundled template (the .xlsx, or the text version in sheet-template/tabs if the .xlsx is missing).
 */
export async function loadSheets(): Promise<LoadedSheets> {
  const env = process.env;
  const google = googleClient();
  const file = env.SHEET_FILE?.trim();
  const sheetId = env.GOOGLE_SHEET_ID?.trim();

  if (!file && sheetId) {
    if (!google) {
      throw new Error('GOOGLE_SHEET_ID is set but no service account is configured (GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_FILE).');
    }
    return { sheets: await google.readSpreadsheet(sheetId), source: `Google Sheet ${sheetId}`, google };
  }

  const local = path.resolve(file || DEFAULT_TEMPLATE);
  if (fs.existsSync(local)) {
    return { sheets: readXlsx(fs.readFileSync(local)), source: path.relative(process.cwd(), local), google };
  }
  const tabs = path.resolve(TEMPLATE_DIR);
  if (!file && fs.existsSync(tabs)) {
    return { sheets: readTabsFolder(tabs), source: path.relative(process.cwd(), tabs), google };
  }
  throw new Error(`Content file not found: ${local}. Set GOOGLE_SHEET_ID, SHEET_FILE, or run "npm run template".`);
}

/** Fingerprint of the sheet contents, used to skip deployments when nothing changed. */
export function contentHash(sheets: SheetData[]): string {
  const publicContact = Object.fromEntries(PUBLIC_CONTACT_ENV_KEYS.map((key) => [key, process.env[key]?.trim() ?? '']));
  return crypto.createHash('sha256').update(JSON.stringify({ sheets, publicContact })).digest('hex');
}
