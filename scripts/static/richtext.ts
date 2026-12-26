/**
 * Converts the light markup used in sheet cells to HTML and back.
 *   blank line   -> new paragraph        ## Heading / ### Heading
 *   - item       -> bullet list          1. item -> numbered list
 *   > quote      -> blockquote           ---      -> divider
 *   **bold**  *italic*  [text](https://link)
 * Cells that already contain HTML are passed through (the schema sanitizes them).
 */

const HTML_HINT = /<\/?(p|br|h[1-6]|ul|ol|li|strong|b|em|i|a|blockquote|div|span|hr)\b[^>]*>/i;

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function safeHref(url: string): string | null {
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  return null;
}

function inline(text: string): string {
  let out = escapeHtml(text);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, url: string) => {
    const href = safeHref(url.replace(/&amp;/g, '&'));
    return href ? `<a href="${escapeHtml(href)}">${label}</a>` : match;
  });
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>');
  return out;
}

export function textToHtml(value: string): string {
  const text = value.replace(/\r\n?/g, '\n').trim();
  if (!text) return '';
  if (HTML_HINT.test(text)) return text;

  const blocks = text.split(/\n\s*\n/);
  const html: string[] = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trimEnd());
    if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
      html.push(`<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*•]\s+/, ''))}</li>`).join('')}</ul>`);
    } else if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
      html.push(`<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</li>`).join('')}</ol>`);
    } else if (lines.length === 1 && /^#{1,2}\s+/.test(lines[0]!)) {
      html.push(`<h2>${inline(lines[0]!.replace(/^#{1,2}\s+/, ''))}</h2>`);
    } else if (lines.length === 1 && /^#{3,6}\s+/.test(lines[0]!)) {
      html.push(`<h3>${inline(lines[0]!.replace(/^#{3,6}\s+/, ''))}</h3>`);
    } else if (lines.length === 1 && /^-{3,}$/.test(lines[0]!.trim())) {
      html.push('<hr>');
    } else if (lines.every((l) => /^>\s?/.test(l))) {
      html.push(`<blockquote><p>${lines.map((l) => inline(l.replace(/^>\s?/, ''))).join('<br>')}</p></blockquote>`);
    } else {
      html.push(`<p>${lines.map(inline).join('<br>')}</p>`);
    }
  }
  return html.join('');
}

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

export function htmlToText(html: string): string {
  if (!html) return '';
  let s = html.replace(/\r\n?/g, '\n').replace(/\n/g, ' ');
  s = s.replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, label: string) => `[${label}](${href})`);
  s = s.replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, '**$2**');
  s = s.replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, '*$2*');
  s = s.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n\n');
  s = s.replace(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/gi, '\n\n### $1\n\n');
  s = s.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner: string) => {
    let n = 0;
    return `\n\n${inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, item: string) => `${++n}. ${item}\n`)}\n\n`;
  });
  s = s.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner: string) => `\n\n${inner.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')}\n\n`);
  s = s.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner: string) => {
    const text = inner.replace(/<\/?p[^>]*>/gi, '').replace(/<br\s*\/?>/gi, '\n');
    return `\n\n${text
      .split('\n')
      .map((l) => `> ${l.trim()}`)
      .join('\n')}\n\n`;
  });
  s = s.replace(/<hr\s*\/?>/gi, '\n\n---\n\n');
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<\/p>/gi, '\n\n').replace(/<p[^>]*>/gi, '');
  s = s.replace(/<[^>]+>/g, '');
  s = decodeEntities(s);
  return s
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
