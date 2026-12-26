import { describe, expect, it } from 'vitest';
import { withBasePath } from './sitePath';

describe('withBasePath', () => {
  it('prefixes root-relative site paths for a project Pages site', () => {
    expect(withBasePath('/data/homepage.json', '/Karnataka-Riders-Club/')).toBe('/Karnataka-Riders-Club/data/homepage.json');
    expect(withBasePath('/uploads/photo.jpg', '/Karnataka-Riders-Club/')).toBe('/Karnataka-Riders-Club/uploads/photo.jpg');
  });

  it('leaves external, relative, and already-prefixed paths unchanged', () => {
    expect(withBasePath('https://example.com/image.jpg', '/Karnataka-Riders-Club/')).toBe('https://example.com/image.jpg');
    expect(withBasePath('image.jpg', '/Karnataka-Riders-Club/')).toBe('image.jpg');
    expect(withBasePath('/Karnataka-Riders-Club/data/homepage.json', '/Karnataka-Riders-Club/')).toBe('/Karnataka-Riders-Club/data/homepage.json');
  });

  it('keeps root-hosted paths unchanged', () => {
    expect(withBasePath('/data/homepage.json', '/')).toBe('/data/homepage.json');
  });
});
