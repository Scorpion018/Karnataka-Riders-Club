/**
 * Turns the Google Sheet tabs into the JSON data files the website server reads.
 * Every row is validated with the same Zod schemas the admin panel uses, so a
 * bad row is reported and skipped instead of breaking the site.
 */
import crypto from 'node:crypto';
import type { z } from 'zod';
import { textToHtml } from './richtext.js';
import * as S from './schemas.js';
import { slugify, uniqueSlug } from './slug.js';
import {
  DOC_FILES,
  TABS,
  normalizeName,
  type CollectionName,
  type CollectionTab,
  type Column,
  type DocName,
  type KeyValueEntry,
  type KeyValueTab,
  type ListTab,
} from './spec.js';
import type { Cell, SheetData } from './xlsx.js';

export type ImageResolver = (value: string, where: string) => Promise<string>;

export interface TransformOptions {
  resolveImage: ImageResolver;
  /** How to read ambiguous dates like 03/04/2026. Indian sheets use DMY. */
  dateOrder?: 'DMY' | 'MDY';
}

export interface TransformResult {
  files: Record<string, unknown>;
  warnings: string[];
  notes: string[];
  counts: Record<string, number>;
}

type Item = Record<string, unknown>;

const COLLECTION_SCHEMAS: Record<CollectionName, z.ZodType> = {
  members: S.memberSchema,
  rides: S.rideSchema,
  photos: S.photoSchema,
  albums: S.albumSchema,
  products: S.productSchema,
  achievements: S.achievementSchema,
  leadership: S.leaderSchema,
  collaborations: S.mediaPartnerSchema,
  accessories: S.accessoryPartnerSchema,
  'social-partners': S.socialPartnerSchema,
};

const DOC_SCHEMAS: Record<DocName, z.ZodType> = {
  settings: S.settingsSchema,
  homepage: S.homepageSchema,
  community: S.communitySchema,
  rules: S.rulesSchema,
};

/* ------------------------------ Cell parsing ------------------------------ */

const isBlank = (v: Cell | undefined) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');

function asText(v: Cell | undefined): string {
  if (isBlank(v)) return '';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  return String(v).replace(/\r\n?/g, '\n').trim();
}

const TRUE = new Set(['yes', 'y', 'true', '1', 'on', 'show', 'shown', 'visible', 'published', 'enabled', '✓', '✔', 'x']);
const FALSE = new Set(['no', 'n', 'false', '0', 'off', 'hide', 'hidden', 'draft', 'disabled', 'unpublished']);

function asBool(v: Cell | undefined): boolean | undefined | 'invalid' {
  if (isBlank(v)) return undefined;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  const s = v!.toString().trim().toLowerCase();
  if (TRUE.has(s)) return true;
  if (FALSE.has(s)) return false;
  return 'invalid';
}

function asNumber(v: Cell | undefined): number | undefined | 'invalid' {
  if (isBlank(v)) return undefined;
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return 'invalid';
  const cleaned = v!.toString().replace(/[^0-9.-]/g, '');
  const n = Number(cleaned);
  return cleaned && Number.isFinite(n) ? n : 'invalid';
}

const pad = (n: number) => String(n).padStart(2, '0');

function serialToDate(serial: number): Date {
  return new Date(Math.round((serial - 25569) * 86_400_000));
}

function validYmd(y: number, m: number, d: number): string | undefined {
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return undefined;
  return `${y}-${pad(m)}-${pad(d)}`;
}

export function parseDate(v: Cell | undefined, order: 'DMY' | 'MDY' = 'DMY'): string | undefined | 'invalid' {
  if (isBlank(v)) return undefined;
  if (typeof v === 'number') return serialToDate(v).toISOString().slice(0, 10);
  const s = String(v).trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);
  if (m) return validYmd(Number(m[1]), Number(m[2]), Number(m[3])) ?? 'invalid';
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/.exec(s);
  if (m) {
    const year = Number(m[3]!.length === 2 ? `20${m[3]}` : m[3]);
    const [a, b] = [Number(m[1]), Number(m[2])];
    return (order === 'DMY' ? validYmd(year, b, a) : validYmd(year, a, b)) ?? 'invalid';
  }
  const parsed = Date.parse(s);
  if (Number.isNaN(parsed)) return 'invalid';
  const d = new Date(parsed);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseTimestamp(v: Cell | undefined, order: 'DMY' | 'MDY'): string {
  if (isBlank(v)) return '';
  if (typeof v === 'number') return serialToDate(v).toISOString();
  const date = parseDate(v, order);
  if (!date || date === 'invalid') return '';
  const time = /(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(String(v));
  return `${date}T${time ? `${pad(Number(time[1]))}:${time[2]}:${time[3] ?? '00'}` : '00:00:00'}.000Z`;
}

function enumKey(value: string): string {
  return value.toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function asEnum(v: Cell | undefined, values: Record<string, string>): string | undefined | 'invalid' {
  if (isBlank(v)) return undefined;
  const key = enumKey(String(v));
  for (const [label, stored] of Object.entries(values)) {
    if (enumKey(label) === key || enumKey(stored) === key) return stored;
  }
  return 'invalid';
}

const tokens = (v: Cell | undefined) =>
  asText(v)
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

function stableId(...parts: unknown[]): string {
  return crypto.createHash('sha1').update(parts.map((p) => String(p ?? '')).join('\u0000')).digest('hex').slice(0, 12);
}

function setPath(target: Item, path: string, value: unknown) {
  const keys = path.split('.');
  let obj = target;
  for (const key of keys.slice(0, -1)) {
    if (typeof obj[key] !== 'object' || obj[key] === null) obj[key] = {};
    obj = obj[key] as Item;
  }
  obj[keys.at(-1)!] = value;
}

function getPath(source: unknown, path: (string | number)[]): unknown {
  let cur = source;
  for (const key of path) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string | number, unknown>)[key];
  }
  return cur;
}

/* ------------------------------- Sheet access ------------------------------ */

interface ParsedRow {
  rowNumber: number;
  values: Map<string, Cell>;
}

interface ParsedTab {
  title: string;
  headers: string[];
  rows: ParsedRow[];
}

function parseTab(sheet: SheetData): ParsedTab {
  const headerIndex = sheet.rows.findIndex((r) => r.some((c) => !isBlank(c)));
  if (headerIndex < 0) return { title: sheet.name, headers: [], rows: [] };
  const headers = (sheet.rows[headerIndex] ?? []).map((c) => asText(c));
  const rows: ParsedRow[] = [];
  sheet.rows.slice(headerIndex + 1).forEach((row, i) => {
    if (!row.some((c) => !isBlank(c))) return;
    const values = new Map<string, Cell>();
    headers.forEach((h, c) => {
      if (h) values.set(normalizeName(h), row[c] ?? null);
    });
    rows.push({ rowNumber: headerIndex + i + 2, values });
  });
  return { title: sheet.name, headers, rows };
}

function columnLookup(columns: Column[]): Map<string, Column> {
  const map = new Map<string, Column>();
  for (const column of columns) {
    for (const name of [column.header, column.key, ...(column.aliases ?? [])]) {
      const key = normalizeName(name);
      if (!map.has(key)) map.set(key, column);
    }
  }
  return map;
}

/* -------------------------------- Transform -------------------------------- */

export async function transformWorkbook(sheets: SheetData[], options: TransformOptions): Promise<TransformResult> {
  const dateOrder = options.dateOrder ?? 'DMY';
  const warnings: string[] = [];
  const notes: string[] = [];
  const counts: Record<string, number> = {};
  const files: Record<string, unknown> = {};

  const byName = new Map(sheets.map((s) => [normalizeName(s.name), s]));
  const known = new Set(TABS.map((t) => normalizeName(t.tab)));
  for (const sheet of sheets) {
    const key = normalizeName(sheet.name);
    if (!known.has(key) && !['readme', 'columnguide', 'instructions', 'howtouse'].includes(key)) {
      notes.push(`Tab "${sheet.name}" is not used by the website (ignored).`);
    }
  }

  const tabFor = (name: string): ParsedTab | null => {
    const sheet = byName.get(normalizeName(name));
    return sheet ? parseTab(sheet) : null;
  };

  /** Converts one cell according to its column type. Returns undefined to use the schema default. */
  async function convert(column: Column, cell: Cell | undefined, where: string): Promise<unknown> {
    const bad = (what: string) => {
      warnings.push(`${where}: "${asText(cell)}" is not ${what}; using the default.`);
      return undefined;
    };
    switch (column.type) {
      case 'text':
      case 'long':
        return isBlank(cell) ? undefined : asText(cell);
      case 'bool': {
        const b = asBool(cell);
        return b === 'invalid' ? bad('Yes or No') : b;
      }
      case 'number':
      case 'int': {
        const n = asNumber(cell);
        if (n === 'invalid') return bad('a number');
        return n === undefined ? undefined : column.type === 'int' ? Math.round(n) : n;
      }
      case 'date': {
        const d = parseDate(cell, dateOrder);
        return d === 'invalid' ? bad('a date (use YYYY-MM-DD or DD/MM/YYYY)') : d;
      }
      case 'enum': {
        const e = asEnum(cell, column.values ?? {});
        return e === 'invalid' ? bad(`one of: ${Object.keys(column.values ?? {}).join(', ')}`) : e;
      }
      case 'rich':
        return isBlank(cell) ? undefined : textToHtml(asText(cell));
      case 'image': {
        const list = tokens(cell);
        if (!list.length) return undefined;
        if (list.length > 1) notes.push(`${where}: only the first of ${list.length} images is used.`);
        return options.resolveImage(list[0]!, where);
      }
      case 'images': {
        const out: string[] = [];
        for (const token of tokens(cell)) {
          const url = await options.resolveImage(token, where);
          if (url) out.push(url);
        }
        return out;
      }
      case 'videos':
        return tokens(cell);
      case 'links':
        return asText(cell)
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [label, url] = line.includes('|') ? line.split('|').map((p) => p.trim()) : [line, line];
            return { id: stableId(label, url), label: label ?? '', url: url ?? '' };
          });
      case 'album':
        return isBlank(cell) ? undefined : asText(cell);
    }
  }

  function reportIssues(where: string, error: z.ZodError) {
    for (const issue of error.issues.slice(0, 3)) {
      const field = issue.path.length ? ` (${issue.path.join('.')})` : '';
      warnings.push(`${where}${field}: ${issue.message}`);
    }
  }

  /* ----------------------------- Collections ----------------------------- */

  const albumIds = new Map<string, string>();
  let albums: Item[] = [];

  async function buildCollection(spec: CollectionTab): Promise<Item[]> {
    const tab = tabFor(spec.tab);
    if (!tab) {
      notes.push(`Tab "${spec.tab}" not found; ${spec.tab.toLowerCase()} will be empty.`);
      return [];
    }
    const lookup = columnLookup(spec.columns);
    const unknown = tab.headers.filter((h) => h && !lookup.has(normalizeName(h)) && normalizeName(h) !== 'timestamp');
    if (unknown.length) notes.push(`Tab "${spec.tab}": ignored columns ${unknown.map((h) => `"${h}"`).join(', ')}.`);
    const missing = spec.columns.filter((c) => c.required && !tab.headers.some((h) => lookup.get(normalizeName(h)) === c));
    if (missing.length) {
      warnings.push(`Tab "${spec.tab}" is missing the required column(s) ${missing.map((c) => `"${c.header}"`).join(', ')}.`);
    }

    const schema = COLLECTION_SCHEMAS[spec.collection];
    const candidates: { item: Item; position: number; where: string }[] = [];

    for (const [position, row] of tab.rows.entries()) {
      const where = `${spec.tab} row ${row.rowNumber}`;
      const item: Item = {};
      for (const [header, cell] of row.values) {
        const column = lookup.get(header);
        if (!column) continue;
        const value = await convert(column, cell, `${where}, ${column.header}`);
        if (value !== undefined) item[column.key] = value;
      }
      const stamp = parseTimestamp(row.values.get('timestamp'), dateOrder);
      if (stamp) item.createdAt = item.updatedAt = stamp;
      // Blank required text gives the schema's friendly "X is required" message.
      for (const column of spec.columns) {
        if (column.required && item[column.key] === undefined && column.type !== 'images') item[column.key] = '';
      }

      if (spec.collection === 'photos') {
        const sources = (item.src as string[] | undefined) ?? [];
        if (!sources.length) {
          warnings.push(`${where}: no usable image; row skipped.`);
          continue;
        }
        sources.forEach((src, i) => {
          const id = item.id ? (i ? `${String(item.id)}-${i + 1}` : String(item.id)) : stableId('photo', src);
          candidates.push({ item: { ...item, src, id }, position: position + i / 100, where });
        });
        continue;
      }
      candidates.push({ item, position, where });
    }

    const takenIds = new Set<string>();
    const takenSlugs = new Set<string>();
    const out: Item[] = [];
    candidates.sort((a, b) => {
      const oa = typeof a.item.order === 'number' ? a.item.order : a.position;
      const ob = typeof b.item.order === 'number' ? b.item.order : b.position;
      return oa - ob || a.position - b.position;
    });

    for (const { item, where } of candidates) {
      let id = String(item.id || stableId(spec.collection, ...spec.idFrom.map((k) => item[k])));
      if (takenIds.has(id)) id = `${id}-${takenIds.size}`;
      const candidate: Item = { ...item, id, order: out.length };
      if (spec.slugFrom) {
        const source = String(candidate.slug || candidate[spec.slugFrom] || '');
        candidate.slug = uniqueSlug(slugify(source), takenSlugs);
      }
      if (spec.collection === 'photos' && typeof candidate.albumId === 'string') {
        candidate.albumId = albumFor(candidate.albumId);
      }
      const parsed = schema.safeParse(candidate);
      if (!parsed.success) {
        reportIssues(`${where} skipped`, parsed.error);
        continue;
      }
      const value = parsed.data as Item;
      takenIds.add(id);
      if (spec.slugFrom) takenSlugs.add(String(value.slug));
      out.push(value);
    }
    return out;
  }

  function albumFor(name: string): string {
    const key = normalizeName(name);
    const existing = albumIds.get(key);
    if (existing) return existing;
    const slug = uniqueSlug(slugify(name), new Set(albums.map((a) => String(a.slug))));
    const album = S.albumSchema.parse({ id: stableId('albums', name), name, slug, order: albums.length, published: true }) as Item;
    albums.push(album);
    albumIds.set(key, String(album.id));
    notes.push(`Created album "${name}" from the Photos tab (add it to the Albums tab to add a cover or description).`);
    return String(album.id);
  }

  const collectionSpecs = TABS.filter((t): t is CollectionTab => t.kind === 'collection');
  const albumSpec = collectionSpecs.find((t) => t.collection === 'albums')!;
  albums = await buildCollection(albumSpec);
  for (const album of albums) {
    for (const key of [album.name, album.slug, album.id]) albumIds.set(normalizeName(String(key)), String(album.id));
  }

  for (const spec of collectionSpecs) {
    if (spec.collection === 'albums') continue;
    const items = await buildCollection(spec);
    files[spec.file] = items;
    counts[spec.tab] = items.length;
  }
  files[albumSpec.file] = albums;
  counts[albumSpec.tab] = albums.length;

  /* ------------------------------- Documents ------------------------------ */

  const docs = Object.fromEntries(
    (Object.keys(DOC_SCHEMAS) as DocName[]).map((name) => [name, DOC_SCHEMAS[name].parse({}) as Item]),
  ) as Record<DocName, Item>;
  const defaults = structuredClone(docs);

  async function applyKeyValue(spec: KeyValueTab) {
    const tab = tabFor(spec.tab);
    if (!tab) {
      notes.push(`Tab "${spec.tab}" not found; default values are used.`);
      return;
    }
    const keyHeader = ['setting', 'key', 'field', 'name'].find((h) => tab.headers.some((x) => normalizeName(x) === h));
    if (!keyHeader || !tab.headers.some((x) => normalizeName(x) === 'value')) {
      warnings.push(`Tab "${spec.tab}" needs "Setting" and "Value" columns.`);
      return;
    }
    const entries = new Map(spec.entries.map((e) => [e.path.toLowerCase(), e]));
    for (const row of tab.rows) {
      const path = asText(row.values.get(keyHeader)).toLowerCase();
      if (!path) continue;
      const entry: KeyValueEntry | undefined = entries.get(path);
      if (!entry) {
        notes.push(`${spec.tab} row ${row.rowNumber}: unknown setting "${path}" (ignored).`);
        continue;
      }
      const column: Column = { header: entry.path, key: entry.path, type: entry.type, note: '', values: entry.values };
      const cell = row.values.get('value');
      const value = await convert(column, cell, `${spec.tab} "${entry.path}"`);
      if (value !== undefined) setPath(docs[spec.doc], entry.path, value);
      else if (isBlank(cell) && ['text', 'long', 'rich', 'image'].includes(entry.type)) setPath(docs[spec.doc], entry.path, '');
    }
  }

  async function applyList(spec: ListTab) {
    const tab = tabFor(spec.tab);
    if (!tab) {
      notes.push(`Tab "${spec.tab}" not found; it will be empty.`);
      setPath(docs[spec.doc], spec.path, []);
      return;
    }
    const lookup = columnLookup(spec.columns);
    const items: Item[] = [];
    for (const row of tab.rows) {
      const where = `${spec.tab} row ${row.rowNumber}`;
      const item: Item = { id: `${normalizeName(spec.tab)}-${items.length + 1}` };
      for (const [header, cell] of row.values) {
        const column = lookup.get(header);
        if (!column) continue;
        const value = await convert(column, cell, `${where}, ${column.header}`);
        if (value !== undefined) item[column.key] = value;
      }
      items.push(item);
    }
    setPath(docs[spec.doc], spec.path, items);
    counts[spec.tab] = items.length;
  }

  for (const spec of TABS) {
    if (spec.kind === 'kv') await applyKeyValue(spec);
    else if (spec.kind === 'list') await applyList(spec);
  }

  for (const name of Object.keys(DOC_SCHEMAS) as DocName[]) {
    const schema = DOC_SCHEMAS[name];
    let value = docs[name];
    for (let attempt = 0; attempt < 50; attempt++) {
      const parsed = schema.safeParse(value);
      if (parsed.success) {
        files[DOC_FILES[name]] = parsed.data;
        break;
      }
      const issue = parsed.error.issues[0]!;
      const path = issue.path as (string | number)[];
      const label = TABS.find((t) => t.kind !== 'collection' && t.doc === name)?.tab ?? name;
      warnings.push(`${label}: ${path.join('.') || '(value)'}: ${issue.message}. Using the default instead.`);
      // Drop the broken list entry, or restore the default value for a setting.
      const listIndex = path.findIndex((p) => typeof p === 'number');
      value = structuredClone(value);
      if (listIndex >= 0) {
        const list = getPath(value, path.slice(0, listIndex)) as unknown[];
        list.splice(path[listIndex] as number, 1);
      } else {
        setPath(value, path.join('.'), getPath(defaults[name], path));
      }
      if (attempt === 49) files[DOC_FILES[name]] = defaults[name];
    }
  }

  return { files, warnings, notes, counts };
}
