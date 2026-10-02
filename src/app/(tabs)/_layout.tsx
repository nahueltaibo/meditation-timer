import { Tabs } from 'expo-router';

import { TabBar } from '@/components/TabBar';
import { color } from '@/theme/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={props => <TabBar {...props} />}
      screenOptions={{ headerShown: false, animation: 'fade', sceneStyle: { backgroundColor: color.bg.base } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Meditate' }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal' }} />
    </Tabs>
  );
}
