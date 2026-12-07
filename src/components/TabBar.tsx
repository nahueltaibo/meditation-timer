import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, size } from '@/theme/theme';
import { updater } from '@/updates';
import { Txt } from './Txt';
import { UpdateBanner } from './UpdateBanner';

export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.wrap}>
      <UpdateBanner updater={updater} />
      <View style={[styles.bar, { height: Math.max(size.tabBar, 50 + insets.bottom) }]} accessibilityRole="tablist">
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const label = descriptors[route.key].options.title ?? route.name;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              testID={`tab-${label.toLowerCase()}`}
              onPress={() => {
                const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !e.defaultPrevented) navigateToTab(route.key);
              }}
              style={styles.tab}
            >
              <Txt variant="bodyM" style={{ color: focused ? color.text.primary : color.text.tertiary }}>{label}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: color.bg.base },
  bar: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start',
    paddingTop: 8, paddingHorizontal: 60, backgroundColor: color.bg.base,
  },
  tab: { paddingVertical: 10, paddingHorizontal: 22 },
});
