import type { ExpoConfig } from 'expo/config';

const appName = 'Meditation Timer';
const appSlug = 'meditation-timer';
const mobileIdentifier = 'com.meditationtimer.app';

const config: ExpoConfig = {
  name: appName,
  slug: appSlug,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: false,
    bundleIdentifier: mobileIdentifier,
  },
  android: {
    package: mobileIdentifier,
    predictiveBackGestureEnabled: false,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  web: {
    favicon: './assets/favicon.png',
  },
};

export default config;