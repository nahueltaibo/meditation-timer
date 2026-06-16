import { bellAssetModules } from './bellAssets';

describe('bellAssetModules', () => {
  it('exposes start and end bell assets for future playback wiring', () => {
    expect(Object.keys(bellAssetModules)).toEqual(['startBell', 'endBell']);
    expect(bellAssetModules.startBell).toBeTruthy();
    expect(bellAssetModules.endBell).toBeTruthy();
  });
});