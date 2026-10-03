import { type AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { AppState } from 'react-native';

import type { Bell, Music } from '@/domain/config';
import { AMBIENT, BELL } from './sounds';

const FADE_IN_MS = 2000;
const FADE_OUT_MS = 3000;
const FADE_STEP_MS = 50;

let ambient: AudioPlayer | null = null;
let fade: ReturnType<typeof setInterval> | null = null;
const bells = new Map<Bell, AudioPlayer>();

export async function configureAudio() {
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'mixWithOthers' });
}

function fadeTo(player: AudioPlayer, target: number, ms: number, done?: () => void) {
  if (fade) clearInterval(fade);
  const from = player.volume, steps = Math.max(1, Math.round(ms / FADE_STEP_MS));
  let i = 0;
  fade = setInterval(() => {
    i++;
    player.volume = from + (target - from) * (i / steps);
    if (i >= steps) {
      clearInterval(fade!);
      fade = null;
      done?.();
    }
  }, FADE_STEP_MS);
}

// onTick fires from native playback events, which keep arriving while JS timers are paused on a locked screen.
export function startAmbient(music: Music, onTick?: () => void) {
  const p = playAmbient(music);
  if (!p) return;
  if (onTick) p.addListener('playbackStatusUpdate', onTick);
  // Android needs an active media session to keep playing while locked.
  p.setActiveForLockScreen(true, { title: 'Meditate', artist: music });
}

// Same player and level as a sit, without lock-screen controls. Stop it with stopAmbient.
export function previewAmbient(music: Music) {
  playAmbient(music);
}

function playAmbient(music: Music): AudioPlayer | null {
  stopAmbient(0);
  if (music === 'Silence') return null;
  const p = createAudioPlayer(AMBIENT[music], { updateInterval: 250 });
  p.loop = true;
  p.volume = 0;
  p.play();
  fadeTo(p, 1, FADE_IN_MS);
  ambient = p;
  return p;
}

export function pauseAmbient() {
  ambient?.pause();
}

export function resumeAmbient() {
  ambient?.play();
}

export function stopAmbient(fadeMs = FADE_OUT_MS) {
  const p = ambient;
  ambient = null;
  if (!p) return;
  const release = () => {
    p.pause();
    p.clearLockScreenControls();
    p.remove();
  };
  // Fades need JS timers, which don't run in the background.
  if (fadeMs > 0 && p.playing && AppState.currentState === 'active') fadeTo(p, 0, fadeMs, release);
  else {
    if (fade) clearInterval(fade);
    fade = null;
    release();
  }
}

export function ringBell(bell: Bell) {
  if (bell === 'None') return;
  let p = bells.get(bell);
  if (!p) {
    p = createAudioPlayer(BELL[bell].source);
    bells.set(bell, p);
  }
  p.seekTo(0);
  p.play();
}
