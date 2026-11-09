import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS, RADIUS } from '../../constants/theme';

export default function CustomTabBar({ state, descriptors, navigation }) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const TAB_CONFIG = {
    index: {
      label: 'Home',
      iconActive: 'home',
      iconInactive: 'home-outline',
      path: '/(tabs)',
    },
    alumni: {
      label: 'Alumni',
      iconActive: 'people',
      iconInactive: 'people-outline',
      path: '/(tabs)/alumni',
    },
    hub: {
      label: 'News',
      isCenter: true,
      iconActive: 'newspaper',
      iconInactive: 'newspaper-outline',
      path: '/(tabs)/hub',
    },
    events: {
      label: 'Events',
      iconActive: 'calendar',
      iconInactive: 'calendar-outline',
      path: '/(tabs)/events',
    },
    profile: {
      label: 'Profile',
      iconActive: 'person',
      iconInactive: 'person-outline',
      path: '/(tabs)/profile',
    },
  };

  const routes = state?.routes || [
    { name: 'index', key: 'index' },
    { name: 'alumni', key: 'alumni' },
    { name: 'hub', key: 'hub' },
    { name: 'events', key: 'events' },
    { name: 'profile', key: 'profile' },
  ];

  return (
    <View style={[styles.tabBarWrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.tabBarContainer}>
        {routes.map((route, index) => {
          const config = TAB_CONFIG[route.name] || {
            label: route.name,
            iconActive: 'ellipse',
            iconInactive: 'ellipse-outline',
            path: `/(tabs)/${route.name}`,
          };

          const isFocused =
            typeof state?.index === 'number'
              ? state.index === index
              : route.name === 'index'
              ? pathname === '/' || pathname === '/(tabs)' || pathname === '/index'
              : pathname.includes(route.name);

          const onPress = () => {
            if (navigation && typeof navigation.emit === 'function') {
              try {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (event?.defaultPrevented) return;
              } catch (e) {
                // Ignore navigation emit errors
              }
            }

            if (navigation && typeof navigation.navigate === 'function') {
              try {
                navigation.navigate({ name: route.name, merge: true });
              } catch (e) {
                // Ignore navigation navigate errors
              }
            }

            if (config.path) {
              try {
                router.navigate(config.path);
              } catch (e) {
                try {
                  router.push(config.path);
                } catch (pushErr) {
                  // Fallback
                }
              }
            }
          };

          // Render Floating Raised Center Button
          if (config.isCenter) {
            return (
              <View key={route.name} style={styles.centerButtonWrapper}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={onPress}
                  style={[styles.centerButton, isFocused && styles.centerButtonActive]}
                  accessibilityLabel="News & Dispatches"
                >
                  <Ionicons name="newspaper" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text
                  style={[
                    styles.centerLabel,
                    { color: isFocused ? COLORS.primary : COLORS.tabInactive },
                  ]}
                >
                  {config.label}
                </Text>
              </View>
            );
          }

          // Regular Tab Items
          return (
            <TouchableOpacity
              key={route.name}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={styles.tabItem}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isFocused ? config.iconActive : config.iconInactive}
                size={22}
                color={isFocused ? COLORS.primary : COLORS.tabInactive}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: isFocused ? COLORS.primary : COLORS.tabInactive },
                  isFocused && styles.tabLabelActive,
                ]}
              >
                {config.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
    ...SHADOWS.medium,
  },
  tabBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 58,
    position: 'relative',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 3,
  },
  tabLabelActive: {
    fontWeight: '800',
  },
  centerButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: -18,
  },
  centerButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  centerButtonActive: {
    backgroundColor: '#071D3F',
    borderWidth: 3,
    borderColor: '#F7D58B',
  },
  centerLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
});
