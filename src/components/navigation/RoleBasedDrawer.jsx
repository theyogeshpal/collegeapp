import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { getSidebarNav, isUserAdmin } from '../../constants/adminData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AVATAR_COLORS = [
  '#0B3B82', '#1E3A8A', '#065F46', '#7C2D12', '#4C1D95',
  '#831843', '#14532D', '#701A75', '#1E293B', '#164E63',
];

const getAvatarColor = (name) => {
  if (!name) return '#0B3B82';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name) => {
  if (!name) return 'AL';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export default function RoleBasedDrawer({ visible, onClose }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [expandedAccordion, setExpandedAccordion] = useState(null);

  const adminActive = isUserAdmin(user);
  const currentNav = useMemo(() => getSidebarNav(user), [user]);

  const userAvatarUrl =
    typeof user?.avatar === 'string' && user.avatar.startsWith('http')
      ? user.avatar
      : typeof user?.image === 'string' && user.image.startsWith('http')
      ? user.image
      : null;

  const toggleAccordion = (id) => {
    setExpandedAccordion((prev) => (prev === id ? null : id));
  };

  const handleNavClick = (route, title) => {
    onClose();
    if (!route) {
      Alert.alert(title || 'Module', 'This section will open shortly.');
      return;
    }
    // Strict Access Control Guard: Prevent non-admins from opening admin queues or settings
    if (
      !adminActive &&
      (route.includes('event-pending') ||
        route.includes('/admin/manage-') ||
        route.includes('/admin/dashboard') ||
        route.includes('/admin/event-category'))
    ) {
      Alert.alert(
        'Access Denied',
        `The "${title}" page is exclusively accessible to Administrators.`,
        [{ text: 'OK' }]
      );
      return;
    }

    if (route.startsWith('http')) {
      Alert.alert('Redirecting', `Opening ${title} portal...`);
      return;
    }

    try {
      router.push(route);
    } catch {
      Alert.alert(title, `Navigating to ${title}...`);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      adminActive
        ? 'Are you sure you want to sign out from the Administrative Console?'
        : 'Are you sure you want to sign out from the Alumni Portal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            onClose();
            logout();
            router.replace('/login');
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.drawerContainer, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 20 }]}>
          
          <View style={styles.drawerHeader}>
            <View style={styles.drawerAdminBadge}>
              {userAvatarUrl ? (
                <Image
                  source={{ uri: userAvatarUrl }}
                  style={[
                    styles.drawerAvatarImg,
                    { borderColor: adminActive ? '#22C55E' : '#3B82F6' },
                  ]}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    styles.drawerAvatarImg,
                    styles.drawerAvatarFallback,
                    {
                      backgroundColor: getAvatarColor(user?.name),
                      borderColor: adminActive ? '#22C55E' : '#3B82F6',
                    },
                  ]}
                >
                  <Text style={styles.drawerAvatarInitials}>
                    {getInitials(user?.name)}
                  </Text>
                </View>
              )}
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.drawerAdminName} numberOfLines={1}>
                  {user?.name || (adminActive ? 'Administrator Alumni' : 'Alumni Member')}
                </Text>
                <Text style={styles.drawerAdminSub} numberOfLines={1}>
                  {adminActive ? 'Admin Directorate' : (user?.degree || user?.role || 'Alumni Member')}
                </Text>
                <View style={[
                  styles.roleBadgePill,
                  { backgroundColor: adminActive ? '#14532D' : '#1E3A8A' },
                ]}>
                  <Text style={[
                    styles.roleBadgePillText,
                    { color: adminActive ? '#86EFAC' : '#93C5FD' },
                  ]}>
                    {adminActive ? 'ADMINISTRATOR' : 'ALUMNI MEMBER'}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.drawerCloseBtn}
              onPress={onClose}
              activeOpacity={0.7}
              accessibilityLabel="Close Navigation Drawer"
            >
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          
          <ScrollView style={styles.drawerScroll} showsVerticalScrollIndicator={false}>
            
            <Text style={styles.drawerSectionLabel}>
              {adminActive ? 'COMMUNITY & SERVICES' : 'PORTAL DIRECTORY'}
            </Text>
            {currentNav.portalLinks.map((item) => {
              if (item.subItems && item.subItems.length > 0) {
                const isExpanded = expandedAccordion === item.id;
                return (
                  <View key={item.id} style={{ marginBottom: 2 }}>
                    <TouchableOpacity
                      style={[
                        styles.drawerItemRow,
                        isExpanded && styles.drawerItemRowActive,
                      ]}
                      onPress={() => toggleAccordion(item.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={item.icon}
                        size={18}
                        color={isExpanded ? '#C89933' : '#94A3B8'}
                        style={{ marginRight: 12 }}
                      />
                      <Text
                        style={[
                          styles.drawerItemText,
                          isExpanded && styles.drawerItemTextActive,
                          { flex: 1 },
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={15}
                        color={isExpanded ? '#C89933' : '#94A3B8'}
                      />
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.accordionSubList}>
                        {item.subItems.map((sub) => (
                          <TouchableOpacity
                            key={sub.id}
                            style={styles.accordionSubRow}
                            onPress={() => handleNavClick(sub.route, sub.title)}
                            activeOpacity={0.7}
                          >
                            <View
                              style={[
                                styles.subItemBullet,
                                sub.id === 'event-category' && {
                                  backgroundColor: '#C89933',
                                },
                              ]}
                            />
                            <Text
                              style={[
                                styles.accordionSubText,
                                sub.id === 'event-category' && {
                                  color: '#E5B856',
                                  fontWeight: '700',
                                },
                              ]}
                            >
                              {sub.title}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                );
              }

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.drawerItemRow,
                    item.id === 'home' && styles.drawerItemRowActive,
                  ]}
                  onPress={() => handleNavClick(item.route, item.title)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={item.id === 'home' ? '#E5B856' : '#94A3B8'}
                    style={{ marginRight: 12 }}
                  />
                  <Text
                    style={[
                      styles.drawerItemText,
                      item.id === 'home' && styles.drawerItemTextActive,
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            })}

            
            {(adminActive || user?.isAdmin) && currentNav.managementAccordions && currentNav.managementAccordions.length > 0 && (
              <>
                <Text style={[styles.drawerSectionLabel, { marginTop: 20 }]}>
                  ADMIN MANAGEMENT
                </Text>

                {currentNav.managementAccordions.map((acc) => {
                  const isExpanded = expandedAccordion === acc.id;
                  return (
                    <View key={acc.id} style={styles.accordionGroup}>
                      <TouchableOpacity
                        style={styles.accordionHeaderRow}
                        onPress={() => toggleAccordion(acc.id)}
                        activeOpacity={0.75}
                      >
                        <View style={styles.accordionTitleCol}>
                          <Ionicons
                            name={acc.icon}
                            size={17}
                            color={isExpanded ? '#C89933' : '#94A3B8'}
                            style={{ marginRight: 10 }}
                          />
                          <Text style={styles.accordionTitleText}>{acc.title}</Text>
                        </View>
                        <Ionicons
                          name={isExpanded ? 'chevron-up' : 'chevron-down'}
                          size={16}
                          color="#94A3B8"
                        />
                      </TouchableOpacity>

                      {isExpanded && (
                        <View style={styles.accordionSubList}>
                          {acc.subItems.map((sub) => (
                            <TouchableOpacity
                              key={sub.id}
                              style={styles.accordionSubRow}
                              onPress={() => handleNavClick(sub.route, sub.title)}
                              activeOpacity={0.7}
                            >
                              <View style={styles.subItemBullet} />
                              <Text style={styles.accordionSubText}>{sub.title}</Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </>
            )}

            
            <TouchableOpacity
              style={styles.drawerLogoutBtn}
              onPress={handleLogout}
              activeOpacity={0.75}
            >
              <Ionicons name="log-out-outline" size={18} color="#EF4444" style={{ marginRight: 10 }} />
              <Text style={styles.drawerLogoutText}>Logout</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <TouchableOpacity
          style={styles.modalBackdropTap}
          activeOpacity={1}
          onPress={onClose}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    flexDirection: 'row',
  },
  modalBackdropTap: {
    flex: 1,
  },
  drawerContainer: {
    width: Math.min(SCREEN_WIDTH * 0.82, 320),
    backgroundColor: '#111827',
    paddingHorizontal: 16,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 10,
  },
  drawerAdminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  drawerAvatarImg: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  drawerAvatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerAvatarInitials: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  drawerAdminName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  drawerAdminSub: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
    marginTop: 1,
  },
  roleBadgePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  roleBadgePillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  drawerCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerScroll: {
    flex: 1,
  },
  drawerSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  drawerItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 2,
  },
  drawerItemRowActive: {
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
  },
  drawerItemText: {
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  drawerItemTextActive: {
    color: '#E5B856',
    fontWeight: '700',
  },
  accordionGroup: {
    marginBottom: 4,
  },
  accordionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  accordionTitleCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accordionTitleText: {
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  accordionSubList: {
    paddingLeft: 28,
    paddingVertical: 4,
  },
  accordionSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  subItemBullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#64748B',
    marginRight: 10,
  },
  accordionSubText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  drawerLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  drawerLogoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },
});
