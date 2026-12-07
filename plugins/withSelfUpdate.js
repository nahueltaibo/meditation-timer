// Adds the install permission for the GitHub APK build (SELF_UPDATE=1, see app.config.ts).
// The Play bundle never applies this plugin: Play forbids self-updates and restricts this permission.
const { AndroidConfig } = require('expo/config-plugins');

module.exports = config =>
  AndroidConfig.Permissions.withPermissions(config, ['android.permission.REQUEST_INSTALL_PACKAGES']);
