import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../services/api/notificationApi';

export default function AppHeaderBar({
  onNotificationPress,
  rightElement,
  leftElement,
  notificationCount,
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLoggedIn } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    if (isLoggedIn) {
      notificationApi.getUnreadCount()
        .then((res) => {
          if (isMounted && res?.data?.unread_count !== undefined) {
            setUnreadCount(res.data.unread_count);
          }
        })
        .catch(() => {});
    } else {
      setUnreadCount(0);
    }
    return () => {
      isMounted = false;
    };
  }, [isLoggedIn]);

  const activeBadgeCount = notificationCount !== undefined ? notificationCount : unreadCount;

  const handleNotification = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      router.push('/notifications');
    }
  };

  return (
    <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 10) + 4 }]}>
      <View style={styles.brandRow}>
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

      {rightElement !== undefined ? (
        rightElement
      ) : isLoggedIn ? (
        <View style={styles.rightActionsRow}>
          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={handleNotification}
            activeOpacity={0.7}
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications-outline" size={20} color={COLORS.primaryDeep} />
            {activeBadgeCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>
                  {activeBadgeCount > 99 ? '99+' : activeBadgeCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      ) : null}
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
