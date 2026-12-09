import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  Platform,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { chatApi, alumniApi, isUserOnline, formatLastSeen } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AVATAR_COLORS = [
  '#0B3B82', '#1E40AF', '#059669', '#D97706', '#7C3AED',
  '#DC2626', '#0284C7', '#4F46E5', '#0D9488', '#B45309'
];

const getAvatarColor = (name) => {
  if (!name) return '#0B3B82';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

const getInitials = (name) => {
  if (!name) return 'AL';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const formatChatTime = (timeStr) => {
  if (!timeStr) return '';
  const now = new Date();
  const date = new Date(timeStr);
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (isNaN(diffSec) || diffSec < 0) return 'Just now';
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffSec < 172800) return 'Yesterday';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
};

export default function MessagesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const fetchLiveContacts = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await chatApi.getConversations({ search: searchQuery });
      const list = res?.data || [];

      if (Array.isArray(list) && list.length > 0) {
        const mapped = list.map((u) => ({
          id: u.id,
          receiverId: u.receiver_id || u.id,
          name: u.name || 'Alumni Member',
          avatar: (typeof u.avatar === 'string' && u.avatar.startsWith('http')) ? u.avatar
            : (typeof u.image === 'string' && u.image.startsWith('http')) ? u.image
            : null,
          role: u.role || 'Alumni Member',
          college: u.college || 'VCSG UUHF',
          lastMessage: u.last_message || 'Tap to start conversation',
          lastTime: formatChatTime(u.last_message_time),
          unreadCount: u.unread || 0,
          status: isUserOnline(u.last_seen) ? 'Online' : 'Offline',
          lastSeenText: formatLastSeen(u.last_seen),
        }));
        setContacts(mapped);
      } else {
        const dirRes = await alumniApi.getAlumniDirectory();
        const dirList = dirRes?.data?.data || dirRes?.data || [];
        if (Array.isArray(dirList) && dirList.length > 0) {
          const mapped = dirList.map((u) => ({
            id: u.id,
            receiverId: u.id,
            name: u.name || 'Alumni Member',
            avatar: (typeof u.avatar === 'string' && u.avatar.startsWith('http')) ? u.avatar
            : (typeof u.image === 'string' && u.image.startsWith('http')) ? u.image
            : null,
            role: u.course || u.department || 'Alumni Member',
            college: u.college || 'VCSG UUHF',
            lastMessage: 'Tap to start conversation',
            lastTime: '',
            unreadCount: 0,
            status: 'Offline',
            lastSeenText: 'Offline',
          }));
          setContacts(mapped);
        } else {
          setContacts([]);
        }
      }
    } catch (err) {
      console.warn('Failed to load chat conversations:', err);
      setContacts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchLiveContacts();
  }, [fetchLiveContacts]);

  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return contacts;
    const q = searchQuery.toLowerCase().trim();
    return contacts.filter(
      (user) =>
        user.name.toLowerCase().includes(q) ||
        (user.college && user.college.toLowerCase().includes(q)) ||
        (user.role && user.role.toLowerCase().includes(q)) ||
        (user.lastMessage && user.lastMessage.toLowerCase().includes(q))
    );
  }, [contacts, searchQuery]);

  const onRefresh = () => {
    fetchLiveContacts(true);
  };

  const handleOpenChat = (item) => {
    router.push({
      pathname: '/chat',
      params: {
        id: item.id,
        receiverId: item.receiverId,
        name: item.name,
        avatar: item.avatar,
        role: item.role,
        college: item.college,
        status: item.status,
        lastSeenText: item.lastSeenText,
      },
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      
      <View style={[styles.topBar, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/admin');
            }
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>MESSAGES & CHATS</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarBadge}
          onPress={() => router.replace('/admin')}
          activeOpacity={0.7}
        >
          <Ionicons name="shield-checkmark" size={13} color="#C89933" />
          <Text style={styles.topBarBadgeText}>PORTAL</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
        }
      >
        
        <View style={styles.chatContainer}>
          
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.chatHeaderTitle}>Chat</Text>
              <Text style={styles.chatHeaderSub}>
                {contacts.length} University Members & Faculty
              </Text>
            </View>
            <View style={styles.onlineCounterPill}>
              <View
                style={[
                  styles.greenPulseDot,
                  contacts.filter((c) => c.status === 'Online').length === 0 && {
                    backgroundColor: '#94A3B8',
                  },
                ]}
              />
              <Text style={styles.onlineCounterText}>
                {contacts.filter((c) => c.status === 'Online').length} Online
              </Text>
            </View>
          </View>

          
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search People"
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          
          <View style={styles.conversationsList}>
            {loading && !refreshing ? (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#0B3B82" />
                <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>
                  Loading university conversations...
                </Text>
              </View>
            ) : filteredContacts.length === 0 ? (
              <View style={styles.noResultsBox}>
                <Ionicons name="chatbubbles-outline" size={36} color="#94A3B8" style={{ marginBottom: 8 }} />
                <Text style={styles.noResultsTitle}>No conversations found</Text>
                <Text style={styles.noResultsSub}>Try searching with another name or department</Text>
              </View>
            ) : (
              filteredContacts.map((item, index) => {
                const isOnline = item.status === 'Online';
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.chatRowItem,
                      index < filteredContacts.length - 1 && styles.chatRowBorder,
                    ]}
                    onPress={() => handleOpenChat(item)}
                    activeOpacity={0.7}
                  >
                    
                    <View style={styles.avatarWrapper}>
                      {item.avatar ? (
                        <Image source={{ uri: item.avatar }} style={styles.avatarImg} />
                      ) : (
                        <View style={[styles.avatarImg, { backgroundColor: getAvatarColor(item.name), alignItems: 'center', justifyContent: 'center' }]}>
                          <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>{getInitials(item.name)}</Text>
                        </View>
                      )}
                      <View
                        style={[
                          styles.statusDot,
                          { backgroundColor: isOnline ? '#22C55E' : '#94A3B8' },
                        ]}
                      />
                    </View>

                    
                    <View style={styles.contentCol}>
                      <View style={styles.nameTimeRow}>
                        <Text style={styles.userNameText} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text
                          style={[
                            styles.timeText,
                            isOnline && styles.timeTextOnline,
                          ]}
                          numberOfLines={1}
                        >
                          {item.lastTime || (isOnline ? 'Online' : (item.lastSeenText || 'Offline'))}
                        </Text>
                      </View>

                      <Text style={styles.roleSubText} numberOfLines={1}>
                        {item.role} • {item.college}
                      </Text>

                      <View style={styles.msgBadgeRow}>
                        <Text style={styles.lastMessageText} numberOfLines={1}>
                          {item.lastMessage || 'Tap to start conversation'}
                        </Text>

                        {item.unreadCount > 0 ? (
                          <View style={styles.unreadBadge}>
                            <Text style={styles.unreadBadgeText}>{item.unreadCount}</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.25)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    marginLeft: 12,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C89933',
    letterSpacing: 0.8,
  },
  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  topBarBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  chatContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chatHeaderTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  chatHeaderSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  onlineCounterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  greenPulseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#22C55E',
  },
  onlineCounterText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 0,
  },
  conversationsList: {
    borderRadius: 10,
  },
  chatRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  chatRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E2E8F0',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  contentCol: {
    flex: 1,
    justifyContent: 'center',
  },
  nameTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  userNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    marginRight: 8,
  },
  timeText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  timeTextOnline: {
    color: '#16A34A',
    fontWeight: '700',
  },
  roleSubText: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 3,
  },
  msgBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessageText: {
    fontSize: 12,
    color: '#475569',
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: '#0B3B82',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  noResultsBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  noResultsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  noResultsSub: {
    fontSize: 12,
    color: '#94A3B8',
  },
});
