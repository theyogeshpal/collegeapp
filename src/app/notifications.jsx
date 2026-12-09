import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { notificationApi } from '../services/api/notificationApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Helper to determine icon & badge theme based on notification content
const getNotificationStyle = (title = '', message = '') => {
  const text = `${title} ${message}`.toLowerCase();

  if (text.includes('account') || text.includes('approval') || text.includes('membership') || text.includes('verified')) {
    return {
      icon: 'shield-checkmark-outline',
      iconColor: '#059669',
      iconBg: '#ECFDF5',
      category: 'Account',
    };
  }
  if (text.includes('reservation') || text.includes('booking') || text.includes('ticket') || text.includes('guest house')) {
    return {
      icon: 'ticket-outline',
      iconColor: '#0284C7',
      iconBg: '#F0F9FF',
      category: 'Booking',
    };
  }
  if (text.includes('payment') || text.includes('order') || text.includes('transaction') || text.includes('fee')) {
    return {
      icon: 'card-outline',
      iconColor: '#D97706',
      iconBg: '#FFFBEB',
      category: 'Payment',
    };
  }
  if (text.includes('event') || text.includes('meet') || text.includes('conclave') || text.includes('reunion')) {
    return {
      icon: 'calendar-outline',
      iconColor: '#7C3AED',
      iconBg: '#F5F3FF',
      category: 'Events',
    };
  }
  if (text.includes('job') || text.includes('career') || text.includes('internship') || text.includes('hiring')) {
    return {
      icon: 'briefcase-outline',
      iconColor: '#4F46E5',
      iconBg: '#EEF2FF',
      category: 'Career',
    };
  }
  if (text.includes('notice') || text.includes('circular') || text.includes('announcement') || text.includes('news')) {
    return {
      icon: 'megaphone-outline',
      iconColor: '#EA580C',
      iconBg: '#FFF7ED',
      category: 'Circular',
    };
  }
  return {
    icon: 'notifications-outline',
    iconColor: '#0B3B82',
    iconBg: '#EFF6FF',
    category: 'General',
  };
};

// Relative time formatting helper
const formatNotificationTime = (isoString) => {
  if (!isoString) return '';
  const now = new Date();
  const date = new Date(isoString);
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (isNaN(diffSec) || diffSec < 0) return 'Just now';
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 172800) return 'Yesterday';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLoggedIn } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async (isRefresh = false) => {
    if (!isLoggedIn) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await notificationApi.getNotifications({ filter });
      const items = res?.data || [];
      setNotifications(items);
      setUnreadCount(res?.unread_count || items.filter((n) => !n.is_read).length);
    } catch (err) {
      console.warn('Failed to fetch notifications:', err?.message || err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isLoggedIn, filter]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleNotificationPress = async (item) => {
    if (!item.is_read) {
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      try {
        await notificationApi.markAsRead(item.id);
      } catch (err) {
        console.warn('Failed to mark notification as read:', err);
      }
    }

    // Navigate to link if provided and valid
    if (item.link) {
      try {
        const link = item.link.trim();
        if (link.startsWith('/')) {
          router.push(link);
        }
      } catch (e) {
        console.warn('Cannot navigate to notification link:', item.link);
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);

    try {
      await notificationApi.markAllAsRead();
    } catch (err) {
      console.warn('Failed to mark all as read:', err);
      fetchNotifications();
    }
  };

  const handleDeleteNotification = async (id) => {
    // Optimistic removal
    setNotifications((prev) => prev.filter((item) => item.id !== id));

    try {
      await notificationApi.deleteNotification(id);
    } catch (err) {
      console.warn('Failed to delete notification:', err);
    }
  };

  const handleClearAll = async () => {
    setNotifications([]);
    setUnreadCount(0);

    try {
      await notificationApi.clearAllNotifications();
    } catch (err) {
      console.warn('Failed to clear notifications:', err);
      fetchNotifications();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSub}>
              {unreadCount > 0 ? `${unreadCount} unread update${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
            </Text>
          </View>

          {isLoggedIn && notifications.length > 0 && (
            <View style={styles.headerActions}>
              {unreadCount > 0 && (
                <TouchableOpacity
                  style={styles.headerActionBtn}
                  onPress={handleMarkAllAsRead}
                  activeOpacity={0.7}
                >
                  <Ionicons name="checkmark-done" size={14} color="#93C5FD" style={{ marginRight: 3 }} />
                  <Text style={styles.headerActionText}>Mark Read</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.headerActionBtn, styles.clearHeaderBtn]}
                onPress={handleClearAll}
                activeOpacity={0.7}
              >
                <Text style={styles.headerActionText}>Clear</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        
        {isLoggedIn && (
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
              onPress={() => setFilter('all')}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterChipText, filter === 'all' && styles.filterChipTextActive]}>
                All
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterChip, filter === 'unread' && styles.filterChipActive]}
              onPress={() => setFilter('unread')}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterChipText, filter === 'unread' && styles.filterChipTextActive]}>
                Unread
              </Text>
              {unreadCount > 0 && (
                <View style={styles.unreadChipBadge}>
                  <Text style={styles.unreadChipBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>

      
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0B3B82" />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : !isLoggedIn ? (
        /* Not Logged In State */
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="lock-closed-outline" size={38} color="#0B3B82" />
          </View>
          <Text style={styles.emptyTitle}>Sign In Required</Text>
          <Text style={styles.emptySubtitle}>
            Please sign in to view your personalized university notices, ticket updates, and approvals.
          </Text>
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => router.push('/login')}
            activeOpacity={0.8}
          >
            <Ionicons name="log-in-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.signInBtnText}>Sign In Now</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchNotifications(true)}
              colors={['#0B3B82']}
              tintColor="#0B3B82"
            />
          }
        >
          {notifications.length > 0 ? (
            notifications.map((item) => {
              const styleInfo = getNotificationStyle(item.title, item.message);
              const isUnread = !item.is_read;

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.notifCard, isUnread && styles.notifCardUnread]}
                  onPress={() => handleNotificationPress(item)}
                  activeOpacity={0.85}
                >
                  <View style={styles.notifRow}>
                    
                    <View style={[styles.iconCircle, { backgroundColor: styleInfo.iconBg }]}>
                      <Ionicons name={styleInfo.icon} size={20} color={styleInfo.iconColor} />
                    </View>

                    
                    <View style={styles.notifBody}>
                      <View style={styles.cardTopRow}>
                        <View style={styles.titleWithDot}>
                          {isUnread && <View style={styles.unreadDot} />}
                          <Text
                            style={[styles.notifTitle, isUnread && styles.notifTitleBold]}
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                        </View>
                        <Text style={styles.notifTime}>
                          {formatNotificationTime(item.created_at)}
                        </Text>
                      </View>

                      
                      {!!item.message && (
                        <Text style={styles.notifMessage} numberOfLines={3}>
                          {item.message}
                        </Text>
                      )}

                      
                      {!!item.link && (
                        <View style={styles.linkRow}>
                          <Text style={styles.linkText}>View Details</Text>
                          <Ionicons name="chevron-forward" size={13} color="#0B3B82" />
                        </View>
                      )}
                    </View>

                    
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => handleDeleteNotification(item.id)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityLabel="Delete notification"
                    >
                      <Ionicons name="close" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            /* Clean Empty State */
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="notifications-off-outline" size={40} color="#CBD5E1" />
              </View>
              <Text style={styles.emptyTitle}>
                {filter === 'unread' ? 'No Unread Notifications' : 'No Notifications'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {filter === 'unread'
                  ? "You've read all your recent notifications."
                  : "You're all caught up! There are no new university announcements or updates."}
              </Text>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  header: {
    backgroundColor: '#071D3F',
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#0E2E5C',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  clearHeaderBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  headerActionText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  filterChipActive: {
    backgroundColor: '#FFFFFF',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#93C5FD',
  },
  filterChipTextActive: {
    color: '#071D3F',
  },
  unreadChipBadge: {
    marginLeft: 6,
    backgroundColor: '#0B3B82',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  unreadChipBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 10,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: '#64748B',
  },
  notifCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  notifCardUnread: {
    borderColor: '#BFDBFE',
    backgroundColor: '#F8FAFC',
    borderLeftWidth: 4,
    borderLeftColor: '#0B3B82',
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBody: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  titleWithDot: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
    gap: 6,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#0B3B82',
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  notifTitleBold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  notifTime: {
    fontSize: 11,
    color: '#94A3B8',
  },
  notifMessage: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
    marginTop: 2,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 2,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
  },
  deleteBtn: {
    padding: 2,
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  signInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 18,
  },
  signInBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
