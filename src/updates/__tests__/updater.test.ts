import { CHECK_DELAY_MS, CHECK_INTERVAL_MS } from '@/domain/updates';
import type { DownloadProgress, InstallStatus } from '../../../modules/app-updater';
import { createUpdater, type UpdaterDeps } from '../updater';
import { useUpdateStore } from '../useUpdateStore';

const FEED = 'https://api.github.com/repos/o/r-releases/releases/latest';
const latest = (tag = 'v1.0.2') => ({
  tag_name: tag,
  assets: [{ name: `meditate-${tag}.apk`, browser_download_url: `https://x/meditate-${tag}.apk` }],
});

function fakeNative(over: { versionCode?: number; canInstall?: boolean } = {}) {
  const info = { versionCode: 1_000_001, versionName: '1.0.1', canInstall: true, ...over };
  const listeners: { downloadProgress: ((e: DownloadProgress) => void)[]; installStatus: ((e: InstallStatus) => void)[] } = {
    downloadProgress: [],
    installStatus: [],
  };
  const native = {
    info,
    listeners,
    getInfo: jest.fn(() => ({ ...info })),
    openInstallSettings: jest.fn(),
    download: jest.fn(async (_url: string, name: string) => {
      listeners.downloadProgress.forEach(l => l({ received: 50, total: 100 }));
      return `/cache/updates/${name}`;
    }),
    install: jest.fn(async () => {}),
    addListener: jest.fn((event: 'downloadProgress' | 'installStatus', cb: (e: never) => void) => {
      const list: unknown[] = listeners[event];
      list.push(cb);
      return { remove: () => list.splice(list.indexOf(cb), 1) };
    }),
  };
  return native;
}

function setup(over: Partial<UpdaterDeps> & { native?: ReturnType<typeof fakeNative> | null } = {}) {
  const native = over.native === undefined ? fakeNative() : over.native;
  let foreground: (() => void) | null = null;
  const fetchJson = jest.fn(async () => latest() as unknown);
  const updater = createUpdater({
    feedUrl: FEED,
    fetchJson,
    onForeground: cb => {
      foreground = cb;
      return () => (foreground = null);
    },
    ...over,
    native: native as never,
  });
  return { updater, native: native!, fetchJson, resume: () => foreground?.() };
}

const state = () => useUpdateStore.getState().state;

beforeEach(() => useUpdateStore.setState({ state: { kind: 'idle' }, dismissed: null }));

describe('check', () => {
  it('offers a newer release', async () => {
    const { updater, fetchJson } = setup();
    await updater.check();
    expect(fetchJson).toHaveBeenCalledWith(FEED);
    expect(state()).toMatchObject({ kind: 'available', release: { tag: 'v1.0.2', versionCode: 1_000_002 } });
  });

  it('is up to date on the same or an older release', async () => {
    const { updater } = setup({ native: fakeNative({ versionCode: 1_000_002 }) });
    await updater.check();
    expect(state()).toEqual({ kind: 'upToDate' });
  });

  it('is up to date when the latest release has no APK', async () => {
    const { updater } = setup({ fetchJson: async () => ({ tag_name: 'v9.0.0', assets: [] }) });
    await updater.check();
    expect(state()).toEqual({ kind: 'upToDate' });
  });

  it('reports a failed check', async () => {
    const { updater } = setup({ fetchJson: async () => Promise.reject(new Error('offline')) });
    await updater.check();
    expect(state()).toEqual({ kind: 'failed', release: null, message: 'offline' });
  });

  it('keeps a known update when a later check fails', async () => {
    const fetchJson = jest.fn().mockResolvedValueOnce(latest()).mockRejectedValueOnce(new Error('offline'));
    const { updater } = setup({ fetchJson });
    await updater.check();
    await updater.check();
    expect(state()).toMatchObject({ kind: 'available', release: { tag: 'v1.0.2' } });
  });

  it('does nothing without a feed (Play build) or native module', async () => {
    for (const deps of [{ feedUrl: null }, { native: null }] as const) {
      const { updater, fetchJson } = setup(deps);
      expect(updater.enabled).toBe(false);
      await updater.check();
      expect(fetchJson).not.toHaveBeenCalled();
      expect(state()).toEqual({ kind: 'idle' });
    }
  });
});

describe('update', () => {
  it('downloads with progress, then installs', async () => {
    const { updater, native } = setup();
    await updater.check();
    const seen: string[] = [];
    const unsub = useUpdateStore.subscribe(s => seen.push(s.state.kind + ('progress' in s.state ? `:${s.state.progress}` : '')));
    await updater.update();
    unsub();
    expect(native.download).toHaveBeenCalledWith('https://x/meditate-v1.0.2.apk', 'meditate-v1.0.2.apk');
    expect(native.install).toHaveBeenCalledWith('/cache/updates/meditate-v1.0.2.apk');
    expect(seen).toEqual(['downloading:null', 'downloading:0.5', 'installing']);
    expect(native.listeners.downloadProgress).toHaveLength(0);
  });

  it('asks for install permission, then continues on return from Settings', async () => {
    const native = fakeNative({ canInstall: false });
    const { updater, resume } = setup({ native });
    const stop = updater.start();
    await updater.check();
    await updater.update();
    expect(native.openInstallSettings).toHaveBeenCalled();
    expect(native.download).not.toHaveBeenCalled();
    expect(state().kind).toBe('needsPermission');

    resume(); // still not allowed
    expect(state().kind).toBe('needsPermission');

    native.info.canInstall = true;
    resume();
    await Promise.resolve();
    await new Promise(r => setImmediate(r));
    expect(native.install).toHaveBeenCalled();
    stop();
  });

  it('keeps the download after a failed install, so retry only installs', async () => {
    const native = fakeNative();
    native.install.mockRejectedValueOnce(new Error('conflict'));
    const { updater } = setup({ native });
    await updater.check();
    await updater.update();
    expect(state()).toMatchObject({ kind: 'failed', message: 'conflict', release: { tag: 'v1.0.2' } });
    await updater.update();
    expect(native.download).toHaveBeenCalledTimes(1);
    expect(native.install).toHaveBeenCalledTimes(2);
    expect(state().kind).toBe('installing');
  });

  it('reports a failed download', async () => {
    const native = fakeNative();
    native.download.mockRejectedValueOnce(new Error('HTTP 404'));
    const { updater } = setup({ native });
    await updater.check();
    await updater.update();
    expect(state()).toMatchObject({ kind: 'failed', message: 'HTTP 404' });
    expect(native.install).not.toHaveBeenCalled();
  });

  it('turns an install failure event into a failed state', async () => {
    const { updater, native } = setup();
    const stop = updater.start();
    await updater.check();
    await updater.update();
    native.listeners.installStatus.forEach(l => l({ status: 'pendingUserAction', message: null }));
    expect(state().kind).toBe('installing');
    native.listeners.installStatus.forEach(l => l({ status: 'failure', message: 'Install aborted' }));
    expect(state()).toMatchObject({ kind: 'failed', message: 'Install aborted' });
    stop();
    expect(native.listeners.installStatus).toHaveLength(0);
  });
});

describe('start', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('checks 15 s after launch and every 6 hours', async () => {
    const { updater, fetchJson } = setup();
    const stop = updater.start();
    expect(fetchJson).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(CHECK_DELAY_MS);
    expect(fetchJson).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(fetchJson).toHaveBeenCalledTimes(2);
    stop();
    await jest.advanceTimersByTimeAsync(CHECK_INTERVAL_MS);
    expect(fetchJson).toHaveBeenCalledTimes(2);
  });
});
