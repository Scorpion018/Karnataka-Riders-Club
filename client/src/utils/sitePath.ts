export function withBasePath(path: string, base = import.meta.env.BASE_URL): string {
  const prefix = base.replace(/\/+$/, '');
  if (!prefix || !path.startsWith('/') || path.startsWith('//') || path === prefix || path.startsWith(`${prefix}/`)) return path;
  return `${prefix}${path}`;
}
