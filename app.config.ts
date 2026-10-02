import type { ConfigContext, ExpoConfig } from 'expo/config';

// Play needs a rising versionCode. Deriving it from the semver keeps app.json's version the only thing to bump.
export function versionCode(version: string): number {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!m) throw new Error(`app.json version must be MAJOR.MINOR.PATCH, got "${version}"`);
  const [major, minor, patch] = m.slice(1).map(Number);
  if (minor > 999 || patch > 999) throw new Error(`Minor and patch must be at most 999, got "${version}"`);
  return major * 1_000_000 + minor * 1_000 + patch;
}

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'Meditate',
  slug: config.slug ?? 'meditate',
  android: { ...config.android, versionCode: versionCode(config.version ?? '') },
  plugins: [...(config.plugins ?? []), './plugins/withReleaseSigning'],
});
