export const bellAssetModules = {
  startBell: require('../../../assets/bells/start-bell.wav'),
  endBell: require('../../../assets/bells/end-bell.wav'),
} as const;

export type BellAssetName = keyof typeof bellAssetModules;