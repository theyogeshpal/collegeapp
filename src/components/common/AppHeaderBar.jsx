import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';

export default function AppHeaderBar({
  onNotificationPress,
  rightElement,
  leftElement,
  onMenuPress,
}) {
  const insets = useSafeAreaInsets();

  const handleNotification = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      Alert.alert(
        'Notifications',
        'You have 2 new updates from VCSG Alumni Association.'
      );
    }
  };

  return (
    <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 10) + 4 }]}>
      <View style={styles.brandRow}>
        {onMenuPress && (
          <TouchableOpacity
            style={styles.menuToggleBtn}
            onPress={onMenuPress}
            activeOpacity={0.7}
            accessibilityLabel="Toggle Menu Drawer"
          >
            <Ionicons name="menu" size={23} color={COLORS.primaryDeep} />
          </TouchableOpacity>
        )}
        {leftElement}

        <View style={styles.logoContainer}>
          <Image
            source={UNIVERSITY_INFO.logoImage}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <View style={styles.titleColumn}>
          <Text style={styles.shortName}>{UNIVERSITY_INFO.shortName}</Text>
          <Text style={styles.fullName}>
            Uttaranchal University of Horticulture & Forestry
          </Text>
        </View>
      </View>

      {rightElement ? (
        rightElement
      ) : (
        <View style={styles.rightActionsRow}>
          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={handleNotification}
            activeOpacity={0.7}
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications-outline" size={20} color={COLORS.primaryDeep} />
            {UNIVERSITY_INFO.notificationCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>{UNIVERSITY_INFO.notificationCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm + 4,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  menuToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rightActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginRight: SPACING.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 1,
    ...SHADOWS.small,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  titleColumn: {
    flex: 1,
  },
  shortName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDeep,
    letterSpacing: 0.5,
  },
  fullName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    lineHeight: 13,
    marginTop: 1,
  },
  notificationBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.small,
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    minWidth: 17,
    height: 17,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    paddingHorizontal: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  moreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  moreBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDeep,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  dropdownCard: {
    position: 'absolute',
    right: 16,
    width: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.md,
    elevation: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownIconWrap: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  dropdownItemText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
});
