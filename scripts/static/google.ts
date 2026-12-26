/**
 * Google Sheets + Drive access with a service account, using only Node built-ins.
 * The sheet and the form-upload folder are shared (Viewer) with the service account
 * email, so nothing has to be made public.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import type { Cell, SheetData } from './xlsx.js';

interface ServiceAccount {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets.readonly', 'https://www.googleapis.com/auth/drive.readonly'];
const MAX_DOWNLOAD_BYTES = 40 * 1024 * 1024;

export function loadServiceAccount(): ServiceAccount | null {
  const env = process.env;
  let raw = env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim() ?? '';
  if (!raw && env.GOOGLE_SERVICE_ACCOUNT_FILE) raw = fs.readFileSync(env.GOOGLE_SERVICE_ACCOUNT_FILE, 'utf8');
  if (!raw) return null;
  if (!raw.startsWith('{')) raw = Buffer.from(raw, 'base64').toString('utf8');
  const parsed = JSON.parse(raw) as ServiceAccount;
  if (!parsed.client_email || !parsed.private_key) {
    throw new Error('The Google service account JSON is missing client_email or private_key');
  }
  return parsed;
}

const b64url = (input: Buffer | string) => Buffer.from(input).toString('base64url');

export class GoogleClient {
  private token = '';
  private expiresAt = 0;

  constructor(private account: ServiceAccount) {}

  get email(): string {
    return this.account.client_email;
  }

  private async accessToken(): Promise<string> {
    if (this.token && Date.now() < this.expiresAt - 60_000) return this.token;
    const tokenUri = this.account.token_uri || 'https://oauth2.googleapis.com/token';
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(
      JSON.stringify({ iss: this.account.client_email, scope: SCOPES.join(' '), aud: tokenUri, iat: now, exp: now + 3600 }),
    )}`;
    const signature = crypto.sign('RSA-SHA256', Buffer.from(unsigned), this.account.private_key);
    const res = await fetch(tokenUri, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: `${unsigned}.${b64url(signature)}`,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error_description?: string };
    if (!res.ok || !json.access_token) {
      throw new Error(`Google sign-in failed: ${json.error_description || res.statusText}`);
    }
    this.token = json.access_token;
    this.expiresAt = Date.now() + (json.expires_in ?? 3600) * 1000;
    return this.token;
  }

  private async request(url: string): Promise<Response> {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${await this.accessToken()}` } });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      const message = /"message":\s*"([^"]+)"/.exec(body)?.[1] ?? res.statusText;
      throw new Error(`${res.status} ${message}`);
    }
    return res;
  }

  /** Reads every tab with raw values; dates come back as serial numbers. */
  async readSpreadsheet(spreadsheetId: string): Promise<SheetData[]> {
    const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}`;
    let meta: { sheets?: { properties?: { title?: string } }[] };
    try {
      meta = (await (await this.request(`${base}?fields=sheets.properties.title`)).json()) as typeof meta;
    } catch (err) {
      throw new Error(
        `Cannot open the Google Sheet (${(err as Error).message}). Share it with ${this.email} as a Viewer and check GOOGLE_SHEET_ID.`,
      );
    }
    const titles = (meta.sheets ?? []).map((s) => s.properties?.title ?? '').filter(Boolean);
    if (!titles.length) return [];
    const params = new URLSearchParams({
      valueRenderOption: 'UNFORMATTED_VALUE',
      dateTimeRenderOption: 'SERIAL_NUMBER',
      majorDimension: 'ROWS',
    });
    for (const title of titles) params.append('ranges', `'${title.replace(/'/g, "''")}'`);
    const data = (await (await this.request(`${base}/values:batchGet?${params}`)).json()) as {
      valueRanges?: { values?: unknown[][] }[];
    };
    return titles.map((name, i) => ({
      name,
      rows: (data.valueRanges?.[i]?.values ?? []).map((row) =>
        row.map((v): Cell => (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? v : null)),
      ),
    }));
  }

  /** Downloads a Drive file. Falls back to Drive's JPEG rendition for formats sharp cannot read. */
  async downloadDriveFile(fileId: string, preferThumbnail = false): Promise<Buffer> {
    const id = encodeURIComponent(fileId);
    if (!preferThumbnail) {
      const res = await this.request(`https://www.googleapis.com/drive/v3/files/${id}?alt=media&supportsAllDrives=true`);
      const length = Number(res.headers.get('content-length') ?? 0);
      if (length > MAX_DOWNLOAD_BYTES) throw new Error(`file is larger than ${MAX_DOWNLOAD_BYTES / 1024 / 1024} MB`);
      return Buffer.from(await res.arrayBuffer());
    }
    const meta = (await (
      await this.request(`https://www.googleapis.com/drive/v3/files/${id}?fields=thumbnailLink&supportsAllDrives=true`)
    ).json()) as { thumbnailLink?: string };
    if (!meta.thumbnailLink) throw new Error('Google Drive has no preview for this file');
    const res = await this.request(meta.thumbnailLink.replace(/=s\d+$/, '=s2560'));
    return Buffer.from(await res.arrayBuffer());
  }
}
