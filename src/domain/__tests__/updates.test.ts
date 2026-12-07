import { versionCode } from '../../../app.config';
import { isNewer, parseRelease, tagVersionCode } from '../updates';

const release = (over: Record<string, unknown> = {}) => ({
  tag_name: 'v1.2.3',
  draft: false,
  prerelease: false,
  assets: [
    { name: 'notes.txt', browser_download_url: 'https://x/notes.txt' },
    { name: 'meditate-v1.2.3.apk', browser_download_url: 'https://x/meditate-v1.2.3.apk' },
  ],
  ...over,
});

describe('tagVersionCode', () => {
  it.each(['1.0.0', '1.2.3', '2.10.0', '0.0.1'])('matches app.config versionCode for %s', v => {
    expect(tagVersionCode(`v${v}`)).toBe(versionCode(v));
    expect(tagVersionCode(v)).toBe(versionCode(v));
  });

  it.each(['v1.0', 'v1.0.0-beta', '', 'latest', 'v1.1000.0'])('rejects %p', t => expect(tagVersionCode(t)).toBeNull());
});

describe('parseRelease', () => {
  it('reads the tag and the APK asset', () => {
    expect(parseRelease(release())).toEqual({
      tag: 'v1.2.3',
      versionName: '1.2.3',
      versionCode: 1_002_003,
      apkUrl: 'https://x/meditate-v1.2.3.apk',
      apkName: 'meditate-v1.2.3.apk',
    });
  });

  it.each([
    ['a draft', release({ draft: true })],
    ['a prerelease', release({ prerelease: true })],
    ['no APK', release({ assets: [{ name: 'app-release.aab', browser_download_url: 'https://x/a.aab' }] })],
    ['no assets', release({ assets: undefined })],
    ['an odd tag', release({ tag_name: 'nightly' })],
    ['an error body', { message: 'Not Found' }],
    ['null', null],
  ])('skips %s', (_, json) => expect(parseRelease(json)).toBeNull());
});

describe('isNewer', () => {
  const r = parseRelease(release())!;
  it('compares version codes', () => {
    expect(isNewer(r, 1_002_002)).toBe(true);
    expect(isNewer(r, 1_002_003)).toBe(false);
    expect(isNewer(r, 1_003_000)).toBe(false);
  });
});
