import type { AudioSource } from 'expo-audio';

import type { Bell, Music } from '@/domain/config';

// Keep bell filenames: notification sounds reference them.
export const AMBIENT: Record<Exclude<Music, 'Silence'>, AudioSource> = {
  'Bright halo': require('../../assets/audio/bright-halo.m4a'),
  'Sound healing': require('../../assets/audio/sound-healing.m4a'),
};

export const BELL: Record<Exclude<Bell, 'None'>, { source: AudioSource; file: string }> = {
  Bowl: { source: require('../../assets/audio/bowl.wav'), file: 'bowl.wav' },
  Gong: { source: require('../../assets/audio/gong.wav'), file: 'gong.wav' },
  Chime: { source: require('../../assets/audio/chime.wav'), file: 'chime.wav' },
};
