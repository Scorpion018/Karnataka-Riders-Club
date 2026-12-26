import { describe, expect, it } from 'vitest';
import { extractYouTubeId, youTubeEmbedUrl, youTubeThumbnail } from './youtube';

const ID = 'aqz-KE-bpKQ';

describe('extractYouTubeId', () => {
  it.each([
    [`https://www.youtube.com/watch?v=${ID}`],
    [`https://youtube.com/watch?v=${ID}&t=42s`],
    [`https://m.youtube.com/watch?feature=share&v=${ID}`],
    [`https://music.youtube.com/watch?v=${ID}`],
    [`https://youtu.be/${ID}`],
    [`https://youtu.be/${ID}?si=abc123`],
    [`https://www.youtube.com/shorts/${ID}`],
    [`https://youtube.com/shorts/${ID}?feature=share`],
    [`https://www.youtube.com/embed/${ID}`],
    [`https://www.youtube-nocookie.com/embed/${ID}`],
    [`https://www.youtube.com/live/${ID}`],
    [`youtube.com/watch?v=${ID}`],
    [ID],
  ])('extracts the id from %s', (url) => {
    expect(extractYouTubeId(url)).toBe(ID);
  });

  it.each([[''], ['https://vimeo.com/12345'], ['https://www.youtube.com/watch?v=short'], ['https://evil.com/watch?v=aqz-KE-bpKQ'], ['not a url at all'], ['javascript:alert(1)']])(
    'returns null for %s',
    (url) => {
      expect(extractYouTubeId(url)).toBeNull();
    },
  );
});

describe('embed helpers', () => {
  it('uses the privacy-enhanced domain', () => {
    const url = youTubeEmbedUrl(ID, true);
    expect(url.startsWith(`https://www.youtube-nocookie.com/embed/${ID}`)).toBe(true);
    expect(url).toContain('autoplay=1');
  });

  it('builds a thumbnail url', () => {
    expect(youTubeThumbnail(ID)).toContain(ID);
  });
});
