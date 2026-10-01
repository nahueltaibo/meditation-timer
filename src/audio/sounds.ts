import type { AudioSource } from 'expo-audio';

import type { Bell, Music } from '@/domain/config';

// Built from .docs/media by scripts/convert-audio.ps1. Keep bell filenames: notification sounds reference them.
export const AMBIENT: Record<Exclude<Music, 'Silence'>, AudioSource> = {
  Rain: require('../../assets/audio/rain.m4a'),
  Stream: require('../../assets/audio/stream.m4a'),
  Ocean: require('../../assets/audio/ocean.m4a'),
  'Brown noise': require('../../assets/audio/brown-noise.m4a'),
};

export const BELL: Record<Exclude<Bell, 'None'>, { source: AudioSource; file: string }> = {
  Bowl: { source: require('../../assets/audio/bowl.wav'), file: 'bowl.wav' },
  Gong: { source: require('../../assets/audio/gong.wav'), file: 'gong.wav' },
  Chime: { source: require('../../assets/audio/chime.wav'), file: 'chime.wav' },
};
