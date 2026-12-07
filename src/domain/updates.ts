// Self-updates for the GitHub APK build: parse the latest release and decide whether it's newer.

export type Release = { tag: string; versionName: string; versionCode: number; apkUrl: string; apkName: string };

/** Same scheme as app.config.ts: 1.2.3 → 1002003. Null for tags that aren't vMAJOR.MINOR.PATCH. */
export function tagVersionCode(tag: string): number | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tag.trim());
  if (!m) return null;
  const [major, minor, patch] = m.slice(1).map(Number);
  if (minor > 999 || patch > 999) return null;
  return major * 1_000_000 + minor * 1_000 + patch;
}

type GitHubAsset = { name?: unknown; browser_download_url?: unknown };
type GitHubRelease = { tag_name?: unknown; draft?: unknown; prerelease?: unknown; assets?: unknown };

/** Reads GitHub's releases/latest response. Null for drafts, prereleases, odd tags, or no APK asset. */
export function parseRelease(json: unknown): Release | null {
  if (!json || typeof json !== 'object') return null;
  const r = json as GitHubRelease;
  if (r.draft === true || r.prerelease === true || typeof r.tag_name !== 'string') return null;
  const versionCode = tagVersionCode(r.tag_name);
  if (versionCode === null) return null;
  const assets = Array.isArray(r.assets) ? (r.assets as GitHubAsset[]) : [];
  const apk = assets.find(
    a => typeof a.name === 'string' && a.name.endsWith('.apk') && typeof a.browser_download_url === 'string',
  );
  if (!apk) return null;
  return {
    tag: r.tag_name,
    versionName: r.tag_name.replace(/^v/, ''),
    versionCode,
    apkUrl: apk.browser_download_url as string,
    apkName: apk.name as string,
  };
}

export const isNewer = (release: Release, installedVersionCode: number) => release.versionCode > installedVersionCode;

export const CHECK_DELAY_MS = 15_000;
export const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
