import type { ConfigContext, ExpoConfig } from 'expo/config';

// Play needs a rising versionCode. Deriving it from the semver keeps app.json's version the only thing to bump.
export function versionCode(version: string): number {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!m) throw new Error(`app.json version must be MAJOR.MINOR.PATCH, got "${version}"`);
  const [major, minor, patch] = m.slice(1).map(Number);
  if (minor > 999 || patch > 999) throw new Error(`Minor and patch must be at most 999, got "${version}"`);
  return major * 1_000_000 + minor * 1_000 + patch;
}

// The public repo CI copies each release's APK to. The source repo is private, so the app can't read its releases.
export const UPDATE_FEED = 'https://api.github.com/repos/nahueltaibo/meditation-timer-releases/releases/latest';

/** The GitHub APK build (SELF_UPDATE=1) updates itself from UPDATE_FEED; UPDATE_FEED_URL overrides it for QA. */
export function updateFeed(env: Record<string, string | undefined>): string | null {
  return env.SELF_UPDATE === '1' ? env.UPDATE_FEED_URL || UPDATE_FEED : null;
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const feed = updateFeed(process.env);
  return {
    ...config,
    name: config.name ?? 'Meditate',
    slug: config.slug ?? 'meditate',
    android: { ...config.android, versionCode: versionCode(config.version ?? '') },
    // Left out rather than null: Expo serializes a null extra as {}.
    extra: { ...config.extra, ...(feed ? { updateFeed: feed } : {}) },
    plugins: [...(config.plugins ?? []), './plugins/withReleaseSigning', ...(feed ? ['./plugins/withSelfUpdate'] : [])],
  };
};
