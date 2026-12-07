import { CHECK_DELAY_MS, CHECK_INTERVAL_MS, isNewer, parseRelease, type Release } from '@/domain/updates';
import type AppUpdater from '../../modules/app-updater';
import type { InstallStatus } from '../../modules/app-updater';
import { type UpdateState, useUpdateStore } from './useUpdateStore';

type Native = NonNullable<typeof AppUpdater>;

export type UpdaterDeps = {
  native: Native | null;
  /** GitHub releases/latest URL. Only the GitHub APK build sets it, so Play builds never self-update. */
  feedUrl: string | null;
  fetchJson: (url: string) => Promise<unknown>;
  /** Fires when the app returns to the foreground. Returns an unsubscribe. */
  onForeground: (cb: () => void) => () => void;
};

const releaseOf = (s: UpdateState): Release | null => ('release' in s ? s.release : null);
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function createUpdater({ native, feedUrl, fetchJson, onForeground }: UpdaterDeps) {
  const store = useUpdateStore;
  const get = () => store.getState().state;
  const set = (s: UpdateState) => store.getState().set(s);
  let downloaded: { tag: string; path: string } | null = null;

  const enabled = native !== null && !!feedUrl;

  async function check(): Promise<void> {
    if (!enabled) return;
    // Don't interrupt an update the person already started.
    if (['checking', 'needsPermission', 'downloading', 'installing'].includes(get().kind)) return;
    const previous = get();
    set({ kind: 'checking' });
    try {
      const release = parseRelease(await fetchJson(feedUrl));
      set(release && isNewer(release, native.getInfo().versionCode) ? { kind: 'available', release } : { kind: 'upToDate' });
    } catch (e) {
      // A failed background check keeps showing a known update rather than an error.
      const known = releaseOf(previous);
      set(known ? { kind: 'available', release: known } : { kind: 'failed', release: null, message: message(e) });
    }
  }

  async function update(): Promise<void> {
    if (!enabled) return;
    const release = releaseOf(get());
    if (!release || get().kind === 'downloading' || get().kind === 'installing') return;
    if (!native.getInfo().canInstall) {
      set({ kind: 'needsPermission', release });
      native.openInstallSettings();
      return;
    }
    try {
      let path = downloaded?.tag === release.tag ? downloaded.path : null;
      if (!path) {
        set({ kind: 'downloading', release, progress: null });
        const sub = native.addListener('downloadProgress', ({ received, total }) => {
          if (get().kind === 'downloading') set({ kind: 'downloading', release, progress: total > 0 ? received / total : null });
        });
        try {
          path = await native.download(release.apkUrl, release.apkName);
        } finally {
          sub.remove();
        }
        downloaded = { tag: release.tag, path };
      }
      set({ kind: 'installing', release });
      await native.install(path);
    } catch (e) {
      set({ kind: 'failed', release, message: message(e) });
    }
  }

  function onInstallStatus({ status, message: msg }: InstallStatus) {
    const s = get();
    if (s.kind !== 'installing') return;
    if (status === 'failure') set({ kind: 'failed', release: s.release, message: msg ?? 'Install failed' });
    else if (status === 'success') set({ kind: 'upToDate' });
  }

  // Back from Settings: carry on once installs are allowed.
  function onResume() {
    const s = get();
    if (s.kind === 'needsPermission' && native?.getInfo().canInstall) {
      set({ kind: 'available', release: s.release });
      void update();
    }
  }

  /** Checks shortly after launch and every 6 hours. Returns a cleanup. */
  function start(): () => void {
    if (!enabled) return () => {};
    const delay = setTimeout(() => void check(), CHECK_DELAY_MS);
    const interval = setInterval(() => void check(), CHECK_INTERVAL_MS);
    const installSub = native.addListener('installStatus', onInstallStatus);
    const offForeground = onForeground(onResume);
    return () => {
      clearTimeout(delay);
      clearInterval(interval);
      installSub.remove();
      offForeground();
    };
  }

  return { enabled, check, update, start, dismiss: (tag: string) => store.getState().dismiss(tag) };
}

export type Updater = ReturnType<typeof createUpdater>;
