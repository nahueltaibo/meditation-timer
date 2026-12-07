import { UPDATE_FEED, updateFeed, versionCode } from '../../app.config';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { applyReleaseSigning } = require('../withReleaseSigning');

const TEMPLATE = `android {
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            keyPassword 'android'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            // Caution!
            signingConfig signingConfigs.debug
            minifyEnabled false
        }
    }
}`;

describe('versionCode', () => {
  it.each([['1.0.0', 1_000_000], ['1.2.3', 1_002_003], ['2.10.0', 2_010_000], ['0.0.1', 1]])('%s → %i', (v, code) =>
    expect(versionCode(v)).toBe(code));

  it('rises with every bump', () => {
    expect(versionCode('1.0.10')).toBeGreaterThan(versionCode('1.0.9'));
    expect(versionCode('1.1.0')).toBeGreaterThan(versionCode('1.0.999'));
    expect(versionCode('2.0.0')).toBeGreaterThan(versionCode('1.999.999'));
  });

  it.each(['1.0', '1.0.0-beta', '', '1.1000.0'])('rejects %p', v => expect(() => versionCode(v)).toThrow());
});

describe('applyReleaseSigning', () => {
  const out = applyReleaseSigning(TEMPLATE);

  it('adds an env-driven release signing config', () => {
    expect(out).toMatch(/release \{\s+if \(System\.getenv\('ANDROID_KEYSTORE_PATH'\)\)/);
    expect(out).toContain("keyAlias System.getenv('ANDROID_KEY_ALIAS')");
  });

  it('signs release with it only when the keystore is provided', () => {
    expect(out).toContain("signingConfig System.getenv('ANDROID_KEYSTORE_PATH') ? signingConfigs.release : signingConfigs.debug");
    // Debug builds keep the debug key.
    expect(out).toMatch(/debug \{\s+signingConfig signingConfigs\.debug\s+\}/);
  });

  it('is idempotent', () => expect(applyReleaseSigning(out)).toBe(out));

  it('fails loudly if the template changes', () => expect(() => applyReleaseSigning('android {}')).toThrow());
});

describe('updateFeed', () => {
  it('is off unless SELF_UPDATE=1, so the Play bundle never self-updates', () => {
    expect(updateFeed({})).toBeNull();
    expect(updateFeed({ SELF_UPDATE: '0' })).toBeNull();
    expect(updateFeed({ UPDATE_FEED_URL: 'https://qa' })).toBeNull();
  });

  it('reads the public releases repo, or a QA override', () => {
    expect(updateFeed({ SELF_UPDATE: '1' })).toBe(UPDATE_FEED);
    expect(UPDATE_FEED).toBe('https://api.github.com/repos/nahueltaibo/meditation-timer-releases/releases/latest');
    expect(updateFeed({ SELF_UPDATE: '1', UPDATE_FEED_URL: 'https://qa' })).toBe('https://qa');
  });
});
