jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@gorhom/bottom-sheet', () => require('@gorhom/bottom-sheet/mock'));
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
// Reanimated 4.7.1's mock runs the native initializer, which throws on JSReanimated's `setCSSEventHandler`.
jest.mock('react-native-reanimated/src/css/native/proxy', () => ({
  ...jest.requireActual('react-native-reanimated/src/css/native/proxy'),
  setCSSEventHandler: jest.fn(),
}));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), navigate: jest.fn(), dismissAll: jest.fn() },
  useFocusEffect: jest.fn(),
}));
jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

// The OS alarm module is Android-native; tests take the JS fallback unless a test mocks it.
jest.mock('./modules/sit-alarm', () => ({ __esModule: true, default: null }));
jest.mock('./modules/app-updater', () => ({ __esModule: true, default: null }));
jest.mock('@/audio/player', () => ({
  configureAudio: jest.fn(),
  startAmbient: jest.fn(),
  previewAmbient: jest.fn(),
  pauseAmbient: jest.fn(),
  resumeAmbient: jest.fn(),
  stopAmbient: jest.fn(),
  ringBell: jest.fn(),
}));
jest.mock('@/audio/notifications', () => ({
  configureNotifications: jest.fn(),
  ensurePermission: jest.fn(() => Promise.resolve(true)),
  scheduleEndBell: jest.fn(() => Promise.resolve()),
  cancelEndBell: jest.fn(() => Promise.resolve()),
}));

// Tests run as if the app is in the foreground.
require('react-native').AppState.currentState = 'active';
