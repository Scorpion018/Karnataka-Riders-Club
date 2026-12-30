import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { driveFileId } from './images.js';
import { htmlToText, textToHtml } from './richtext.js';
import { isMediaUrl } from './sanitize.js';
import { contentHash } from './sources.js';
import { buildXlsx, parseCsv, readTabsFolder, toCsv, TEMPLATE_DIR, writeTabsFolder } from './template.js';
import { parseDate } from './transform.js';
import { readXlsx, writeXlsx } from './xlsx.js';

const run = promisify(execFile);

describe('xlsx reader/writer', () => {
  it('round-trips text, new lines and special characters', () => {
    const buffer = writeXlsx([
      { name: 'Members', rows: [['Name', 'About'], ['Ravi & Co <KRC>', 'Line one\nLine two — ಕನ್ನಡ "quoted"']] },
      { name: 'Empty', rows: [['Only header']] },
    ]);
    const sheets = readXlsx(buffer);
    expect(sheets.map((s) => s.name)).toEqual(['Members', 'Empty']);
    expect(sheets[0]!.rows[1]).toEqual(['Ravi & Co <KRC>', 'Line one\nLine two — ಕನ್ನಡ "quoted"']);
  });
});

describe('text version of the sheet template', () => {
  it('round-trips tricky cells through CSV', () => {
    const rows = [['Name', 'Notes'], ['Ravi, "Ace"', 'line one\nline two'], [''], ['  padded  ', ''], ['a', 'b']];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });

  it('rebuilds an identical workbook from the bundled tab files', () => {
    const sheets = readTabsFolder(path.resolve(TEMPLATE_DIR));
    expect(sheets.length).toBeGreaterThanOrEqual(20);
    const rebuilt = readXlsx(buildXlsx(sheets));
    expect(rebuilt.map((s) => s.name)).toEqual(sheets.map((s) => s.name));

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'krc-tabs-'));
    writeTabsFolder(rebuilt, dir);
    expect(readTabsFolder(dir)).toEqual(sheets);
  });
});

describe('rich text cells', () => {
  it('converts the light markup to HTML and back', () => {
    const text = '## Route\n\nMeet at **6 AM**.\nBring *water*.\n\n- Helmet\n- Jacket\n\n[Map](https://maps.example.com)';
    const html = textToHtml(text);
    expect(html).toBe(
      '<h2>Route</h2><p>Meet at <strong>6 AM</strong>.<br>Bring <em>water</em>.</p><ul><li>Helmet</li><li>Jacket</li></ul><p><a href="https://maps.example.com">Map</a></p>',
    );
    expect(htmlToText(html)).toBe(text);
  });

  it('escapes HTML typed as plain text and drops unsafe links', () => {
    expect(textToHtml('5 < 6 & [x](javascript:alert(1))')).toBe('<p>5 &lt; 6 &amp; [x](javascript:alert(1))</p>');
  });
});

describe('cell parsing', () => {
  it('allows root public image assets without allowing traversal paths', () => {
    expect(isMediaUrl('/bikebuddies.jpeg')).toBe(true);
    expect(isMediaUrl('/../private.jpeg')).toBe(false);
  });

  it('reads Indian (DMY) dates, ISO dates and sheet serial numbers', () => {
    expect(parseDate('05/03/2026')).toBe('2026-03-05');
    expect(parseDate('05/03/2026', 'MDY')).toBe('2026-05-03');
    expect(parseDate('2026-12-25')).toBe('2026-12-25');
    expect(parseDate(46016)).toBe('2025-12-25');
    expect(parseDate('31/02/2026')).toBe('invalid');
  });

  it('recognizes Google Drive and Form upload links', () => {
    const id = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345';
    expect(driveFileId(`https://drive.google.com/open?id=${id}`)).toBe(id);
    expect(driveFileId(`https://drive.google.com/file/d/${id}/view?usp=sharing`)).toBe(id);
    expect(driveFileId(`https://drive.google.com/uc?export=view&id=${id}`)).toBe(id);
    expect(driveFileId('https://example.com/photo.jpg')).toBeNull();
  });
});

describe('deployment content hash', () => {
  it('changes when a public contact environment value changes', () => {
    const oldPhone = process.env.CONTACT_PHONE;
    try {
      process.env.CONTACT_PHONE = '+91 90000 11111';
      const first = contentHash([]);
      process.env.CONTACT_PHONE = '+91 90000 22222';
      expect(contentHash([])).not.toBe(first);
    } finally {
      if (oldPhone === undefined) delete process.env.CONTACT_PHONE;
      else process.env.CONTACT_PHONE = oldPhone;
    }
  });
});

describe('static build', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'krc-static-'));
  const out = path.join(root, 'site');
  let stdout = '';

  const read = (file: string) => JSON.parse(fs.readFileSync(path.join(out, file), 'utf8')) as { data: unknown };

  beforeAll(async () => {
    fs.mkdirSync(out, { recursive: true });
    fs.copyFileSync(path.resolve('client/index.html'), path.join(out, 'index.html'));
    const sheet = path.join(root, 'content.xlsx');
    fs.writeFileSync(
      sheet,
      writeXlsx([
        {
          name: 'Members',
          rows: [
            ['Timestamp', 'Full Name', 'Phone Number', 'Show Phone', 'City', 'Published', 'Member ID', 'Birthday', 'Date of Joining'],
            ['25/12/2026 10:30:00', 'Private Rider', '+91 98450 11111', '', 'Mysuru', '', 'TEST-PRIVATE', '25/12/1990', '01/01/2020'],
            ['', 'Public Rider', '+91 98450 22222', 'Yes', 'Hubballi', 'Yes', 'TEST-PUBLIC', '26/12/1991', '05/03/2021'],
            ['', 'Hidden Rider', '', '', '', 'No', 'TEST-HIDDEN', '10/10/1992', '01/01/2022'],
            ['', '', '', '', '', '', '', '', ''],
            ['', '', '+91 98450 33333', '', 'No name', '', '', '', ''],
          ],
        },
        { name: 'Top 10 Active Members', rows: [['Member ID', 'Show'], ['TEST-PUBLIC', 'Yes'], ['TEST-PRIVATE', 'No']] },
        {
          name: 'Rides',
          rows: [
            ['Title', 'Date', 'Status', 'Full Story', 'External Link'],
            ['Coorg Monsoon Ride', '14/07/2026', 'Upcoming', 'Day one.\n\n<script>alert(1)</script>**Fun**', ''],
            ['Bad Link Ride', '2026-08-01', 'completed', '', 'javascript:alert(1)'],
          ],
        },
        {
          name: 'Photos',
          rows: [
            ['Photo', 'Caption', 'Album'],
            ['/uploads/samples/scene-01.jpg, /uploads/samples/scene-02.jpg', 'Two at once', 'Coorg 2026'],
            ['https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz012345', 'From a form', ''],
          ],
        },
        { name: 'Settings', rows: [['Setting', 'Value'], ['siteName', 'Test Riders'], ['foundingYear', 'not a year']] },
      ]),
    );
    const env = {
      ...process.env,
      SHEET_FILE: sheet,
      STATIC_OUT: out,
      STATIC_WORK: path.join(root, 'work'),
      STATIC_CACHE: path.join(root, 'cache'),
      SITE_URL: 'https://krc.example.org',
      GOOGLE_SHEET_ID: '',
      GOOGLE_SERVICE_ACCOUNT_JSON: '',
      GOOGLE_SERVICE_ACCOUNT_FILE: '',
      CONTACT_PHONE: '+91 98450 99999',
      CONTACT_EMAIL: 'hello@krc.example.org',
      CONTACT_ADDRESS: 'Bengaluru, Karnataka',
      CONTACT_WHATSAPP_URL: 'https://wa.me/919845099999',
      INSTAGRAM_HANDLE: '@krc.example',
      YOUTUBE_URL: 'https://youtube.com/@krc.example',
      FACEBOOK_URL: 'https://facebook.com/krc.example',
    };
    const tsx = path.resolve('node_modules/tsx/dist/cli.mjs');
    ({ stdout } = await run(process.execPath, [tsx, 'scripts/static/build.ts'], { env, timeout: 120_000 }));
  }, 150_000);

  afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

  it('publishes only visible members and keeps private phone numbers out', () => {
    const members = read('data/members.json').data as {
      name: string;
      phone: string;
      city: string;
      createdAt: string;
      birthday: string;
      dateJoined: string;
    }[];
    expect(members.map((m) => m.name)).toEqual(['Private Rider', 'Public Rider']);
    expect(members[0]!.phone).toBe('');
    expect(members[1]!.phone).toBe('+91 98450 22222');
    expect(members[0]!.createdAt).toBe('2026-12-25T10:30:00.000Z');
    expect(members[0]!.birthday).toBe('12-25');
    expect(members[0]!.dateJoined).toBe('2020-01-01');
    const homepage = read('data/homepage.json').data as { birthdays: typeof members; activeMembers: typeof members };
    expect(homepage.activeMembers.map((m) => m.name)).toEqual(['Public Rider']);
    expect(homepage.birthdays[0]!.birthday).not.toContain('1990');
    const everything = fs.readdirSync(out, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && /\.(json|html|xml|txt)$/.test(f.name))
      .map((f) => fs.readFileSync(path.join(f.parentPath, f.name), 'utf8'))
      .join('\n');
    expect(everything).not.toContain('98450 11111');
    expect(everything).not.toContain('98450 33333');
    expect(stdout).toMatch(/Members row 6 skipped \(name\): Name is required/);
  });

  it('builds ride pages with sanitized stories and rejects unsafe links', () => {
    const rides = read('data/rides.json').data as { slug: string; date: string; status: string }[];
    expect(rides).toHaveLength(1);
    expect(rides[0]).toMatchObject({ slug: 'coorg-monsoon-ride', date: '2026-07-14', status: 'upcoming' });
    const ride = read('data/rides/coorg-monsoon-ride.json').data as { content: string };
    expect(ride.content).toContain('<strong>Fun</strong>');
    expect(ride.content).not.toContain('<script');
    expect(stdout).toMatch(/Rides row 3 skipped \(externalUrl\)/);
  });

  it('splits multi-image cells, creates albums and copies only used images', () => {
    const gallery = read('data/gallery.json').data as { albums: { id: string; name: string }[]; photos: { src: string; albumId: string }[] };
    expect(gallery.photos.map((p) => p.src)).toEqual(['/uploads/samples/scene-01.jpg', '/uploads/samples/scene-02.jpg']);
    expect(gallery.albums.map((a) => a.name)).toEqual(['Coorg 2026']);
    expect(gallery.photos[0]!.albumId).toBe(gallery.albums[0]!.id);
    expect(fs.existsSync(path.join(out, 'uploads/samples/scene-01.jpg'))).toBe(true);
    expect(fs.existsSync(path.join(out, 'uploads/samples/thumbs/scene-01.webp'))).toBe(true);
    expect(fs.existsSync(path.join(out, 'uploads/samples/scene-05.jpg'))).toBe(false);
    expect(stdout).toMatch(/Google Drive images were skipped/);
  });

  it('applies settings, falls back on invalid values and writes hosting files', () => {
    const settings = read('data/settings.json').data as {
      siteName: string;
      foundingYear: number;
      contact: { phone: string; email: string; address: string; whatsapp: string };
      social: { instagram: string; youtube: string; facebook: string; whatsapp: string };
    };
    expect(settings.siteName).toBe('Test Riders');
    expect(settings.foundingYear).toBe(2015);
    expect(settings.contact).toMatchObject({
      phone: '+91 98450 99999',
      email: 'hello@krc.example.org',
      address: 'Bengaluru, Karnataka',
      whatsapp: 'https://wa.me/919845099999',
    });
    expect(settings.social).toMatchObject({
      instagram: 'https://www.instagram.com/krc.example/',
      youtube: 'https://youtube.com/@krc.example',
      facebook: 'https://facebook.com/krc.example',
      whatsapp: 'https://wa.me/919845099999',
    });
    expect(stdout).toMatch(/"not a year" is not a number/);
    expect(fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8')).toContain('https://krc.example.org/rides/coorg-monsoon-ride');
    expect(fs.readFileSync(path.join(out, 'index.html'), 'utf8')).toContain('<title>Test Riders</title>');
    expect(fs.readFileSync(path.join(out, '_headers'), 'utf8')).toContain('Content-Security-Policy');
    expect(read('data/version.json')).toHaveProperty('contentHash');
    expect(fs.existsSync(path.join(out, 'data/admins.json'))).toBe(false);
  });
});
