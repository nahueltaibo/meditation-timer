// Signs release builds with the key at ANDROID_KEYSTORE_PATH (CI: upload key for the bundle, app signing key for the APK).
// Without it, release builds fall back to the debug key so PR and local builds still package.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'ANDROID_KEYSTORE_PATH';

const RELEASE_SIGNING = `
        release {
            if (System.getenv('${MARKER}')) {
                storeFile file(System.getenv('${MARKER}'))
                storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
                keyAlias System.getenv('ANDROID_KEY_ALIAS')
                keyPassword System.getenv('ANDROID_KEY_PASSWORD')
            }
        }`;

function applyReleaseSigning(gradle) {
  if (gradle.includes(MARKER)) return gradle;
  const withConfig = gradle.replace(/(signingConfigs\s*\{\s*debug\s*\{[\s\S]*?\n\s*\})/, `$1${RELEASE_SIGNING}`);
  const withBuildType = withConfig.replace(
    /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
    `$1signingConfig System.getenv('${MARKER}') ? signingConfigs.release : signingConfigs.debug`,
  );
  if (withConfig === gradle || withBuildType === withConfig) {
    throw new Error('withReleaseSigning: app/build.gradle no longer matches the expected template.');
  }
  return withBuildType;
}

module.exports = config =>
  withAppBuildGradle(config, mod => {
    mod.modResults.contents = applyReleaseSigning(mod.modResults.contents);
    return mod;
  });
module.exports.applyReleaseSigning = applyReleaseSigning;
