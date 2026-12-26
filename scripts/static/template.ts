/**
 * The Google Sheet template, kept as plain text so it can be read, diffed and shared
 * (an .xlsx is a binary file). One CSV file per tab lives in sheet-template/tabs/.
 *
 *   npm run template          tabs/*.csv  ->  sheet-template/KRC-Website-Content.xlsx
 *   npm run template:export   the .xlsx   ->  tabs/*.csv   (after you improved the template)
 *
 * Import the .xlsx into Google Sheets once: File > Import > Upload > "Replace spreadsheet".
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeName, TABS, type Column, type ColumnType } from './spec.js';
import { readXlsx, writeXlsx, type SheetData, type WriteSheet } from './xlsx.js';

export const TEMPLATE_XLSX = 'sheet-template/KRC-Website-Content.xlsx';
export const TEMPLATE_DIR = 'sheet-template/tabs';

/* ----------------------------------- CSV ----------------------------------- */

function csvCell(value: string, alone: boolean): string {
  // A row with a single empty cell is written as "" so it is not mistaken for no row.
  if (value === '' && alone) return '""';
  return /[",\r\n]/.test(value) || /^\s|\s$/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function toCsv(rows: string[][]): string {
  return rows.map((row) => row.map((cell) => csvCell(cell, row.length === 1)).join(',')).join('\n') + '\n';
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let started = false; // true once the current row has any content (even an empty quoted cell)
  const input = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (quoted) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') {
      quoted = true;
      started = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
      started = true;
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && input[i + 1] === '\n') i++;
      if (started || cell) {
        row.push(cell);
        rows.push(row);
      } else rows.push(['']); // an empty line is an empty row
      row = [];
      cell = '';
      started = false;
    } else cell += ch;
  }
  if (started || cell) rows.push([...row, cell]);
  return rows;
}

/* ------------------------------ Tabs <-> folder ----------------------------- */

const asText = (value: unknown): string => (value === null || value === undefined ? '' : String(value));
const trimRow = (row: string[]): string[] => {
  const out = [...row];
  while (out.length > 1 && out[out.length - 1] === '') out.pop();
  return out;
};

const fileNameFor = (index: number, tab: string) => `${String(index + 1).padStart(2, '0')} ${tab}.csv`;

export function writeTabsFolder(sheets: SheetData[], dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
  for (const old of fs.readdirSync(dir)) if (old.endsWith('.csv')) fs.rmSync(path.join(dir, old));
  sheets.forEach((sheet, i) => {
    const rows = sheet.rows.map((row) => trimRow(row.map(asText)));
    fs.writeFileSync(path.join(dir, fileNameFor(i, sheet.name)), toCsv(rows.length ? rows : [['']]));
  });
}

export function readTabsFolder(dir: string): SheetData[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.csv'))
    .sort()
    .map((file) => ({
      name: file.replace(/^\d+\s+/, '').replace(/\.csv$/, ''),
      rows: parseCsv(fs.readFileSync(path.join(dir, file), 'utf8')),
    }));
}

/* --------------------------- Formatting for the .xlsx ----------------------- */

const WIDTH: Partial<Record<ColumnType, number>> = { long: 48, rich: 60, image: 42, images: 42, links: 40, videos: 40, bool: 12, number: 12, int: 12, date: 14, enum: 16 };
const WRAPPED: ColumnType[] = ['long', 'rich', 'images', 'links', 'videos'];
const capitalize = (label: string) => label.replace(/^\w/, (c) => c.toUpperCase());

function dropdownFor(column: Column): string[] | undefined {
  if (column.type === 'bool') return ['Yes', 'No'];
  if (column.type === 'enum') {
    const firstLabel = new Map<string, string>();
    for (const [label, stored] of Object.entries(column.values ?? {})) if (!firstLabel.has(stored)) firstLabel.set(stored, label);
    const labels = [...firstLabel.values()].map(capitalize);
    return labels.length ? labels : undefined;
  }
  return undefined;
}

/** Adds column widths, wrapping, a frozen header and Yes/No and status dropdowns. */
export function formatSheet(sheet: SheetData): WriteSheet {
  const rows = sheet.rows.map((row) => row.map(asText));
  const base: WriteSheet = { name: sheet.name, rows };

  if (sheet.name === 'README') return { ...base, widths: [140] };
  if (sheet.name === 'Column Guide') return { ...base, widths: [24, 26, 110], wrap: new Set([2]), freezeHeader: true };

  const spec = TABS.find((t) => t.tab === sheet.name);
  if (!spec) return { ...base, freezeHeader: true };
  if (spec.kind === 'kv') return { ...base, freezeHeader: true, widths: [28, 70, 70], wrap: new Set([1, 2]) };

  const header = rows[0] ?? [];
  const columns = header.map((h) => spec.columns.find((c) => [c.header, ...(c.aliases ?? [])].some((n) => normalizeName(n) === normalizeName(h))));
  const dropdowns: Record<number, string[]> = {};
  const wrap = new Set<number>();
  columns.forEach((column, i) => {
    if (!column) return;
    const options = dropdownFor(column);
    if (options) dropdowns[i] = options;
    if (WRAPPED.includes(column.type)) wrap.add(i);
  });
  return { ...base, freezeHeader: true, dropdowns, wrap, widths: columns.map((c) => (c ? (WIDTH[c.type] ?? 24) : 24)) };
}

export const buildXlsx = (sheets: SheetData[]): Buffer => writeXlsx(sheets.map(formatSheet));

/* ----------------------------------- CLI ----------------------------------- */

function main() {
  const xlsx = path.resolve(TEMPLATE_XLSX);
  const dir = path.resolve(TEMPLATE_DIR);

  if (process.argv[2] === 'export') {
    const sheets = readXlsx(fs.readFileSync(xlsx));
    writeTabsFolder(sheets, dir);
    console.log(`[template] Wrote ${sheets.length} tab files to ${path.relative(process.cwd(), dir)}`);
    return;
  }
  if (!fs.existsSync(dir)) throw new Error(`${path.relative(process.cwd(), dir)} not found. Nothing to build the template from.`);
  const sheets = readTabsFolder(dir);
  fs.mkdirSync(path.dirname(xlsx), { recursive: true });
  fs.writeFileSync(xlsx, buildXlsx(sheets));
  console.log(`[template] Wrote ${path.relative(process.cwd(), xlsx)} with ${sheets.length} tabs.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (err) {
    console.error(`[template] ${(err as Error).message}`);
    process.exit(1);
  }
}
