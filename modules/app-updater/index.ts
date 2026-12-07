import { type EventSubscription, requireOptionalNativeModule } from 'expo';

export type InstalledInfo = {
  versionCode: number;
  versionName: string;
  /** "Install unknown apps" is allowed for this app. */
  canInstall: boolean;
};

export type DownloadProgress = { received: number; total: number };

/** pendingUserAction: Android showed its confirm dialog. success is rarely heard, since the install replaces the process. */
export type InstallStatus = { status: 'pendingUserAction' | 'success' | 'failure'; message: string | null };

type AppUpdaterModule = {
  getInfo(): InstalledInfo;
  /** Opens the "Install unknown apps" screen for this app. */
  openInstallSettings(): void;
  /** Downloads an APK into the cache and resolves with its path. A finished file for the same name is reused. */
  download(url: string, fileName: string): Promise<string>;
  /** Hands the APK to PackageInstaller. Resolves once committed; results arrive as installStatus events. */
  install(path: string): Promise<void>;
  addListener(event: 'downloadProgress', listener: (e: DownloadProgress) => void): EventSubscription;
  addListener(event: 'installStatus', listener: (e: InstallStatus) => void): EventSubscription;
};

/** Android only; null on iOS, web, Expo Go, and in tests. */
export default requireOptionalNativeModule<AppUpdaterModule>('AppUpdater');
