import { StatusBar } from 'expo-status-bar';

import { TimerShellScreen } from './src/features/timer/TimerShellScreen';

export default function App() {
  return (
    <>
      <StatusBar style="dark" />
      <TimerShellScreen />
    </>
  );
}
