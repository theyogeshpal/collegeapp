import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  Platform,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { ADMIN_DASHBOARD_METRICS } from '../../constants/adminData';
import { useAuth } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  };

  return (
    <View style={styles.screen}>
      {/* 1. TOP APP BAR */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Admin Dashboard</Text>
          <Text style={styles.topBarSub}>admin/dashboard</Text>
        </View>

        <TouchableOpacity
          style={styles.homeShortcutButton}
          onPress={() => router.push('/admin')}
          activeOpacity={0.7}
        >
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />}
      >
        {/* ========================================================
            2. HERO SUMMARY BANNER
            ======================================================== */}
        <LinearGradient
          colors={['#071D3F', '#0B3B82', '#1558B0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          <View style={styles.heroBadgeRow}>
            <View style={styles.heroPill}>
              <Ionicons name="shield-checkmark" size={12} color="#C89933" style={{ marginRight: 4 }} />
              <Text style={styles.heroPillText}>CENTRAL GOVERNANCE</Text>
            </View>
            <Text style={styles.heroDateText}>
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>

          <Text style={styles.heroTitle}>Directorate Overview</Text>
          <Text style={styles.heroSubtitle}>
            Real-time telemetry, membership trends, and pending university clearance queues.
          </Text>
        </LinearGradient>

        {/* ========================================================
            3. KEY METRICS GRID (Total Alumni, Members, Events, Transactions)
            ======================================================== */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeaderTitle}>Key Metrics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <View style={[styles.statIconCircle, { backgroundColor: '#E0F2FE' }]}>
                <Ionicons name="people" size={20} color="#0284C7" />
              </View>
              <Text style={styles.statValueText}>{ADMIN_DASHBOARD_METRICS.totalAlumni}</Text>
              <Text style={styles.statLabelText}>Total Alumni</Text>
            </View>

            <View style={styles.statBox}>
              <View style={[styles.statIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="card" size={20} color="#16A34A" />
              </View>
              <Text style={styles.statValueText}>{ADMIN_DASHBOARD_METRICS.currentMembers}</Text>
              <Text style={styles.statLabelText}>Active Members</Text>
            </View>

            <View style={styles.statBox}>
              <View style={[styles.statIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="calendar" size={20} color="#D97706" />
              </View>
              <Text style={styles.statValueText}>{ADMIN_DASHBOARD_METRICS.upcomingEvents}</Text>
              <Text style={styles.statLabelText}>Upcoming Events</Text>
            </View>

            <View style={styles.statBox}>
              <View style={[styles.statIconCircle, { backgroundColor: '#F3E8FF' }]}>
                <Ionicons name="wallet" size={20} color="#9333EA" />
              </View>
              <Text style={[styles.statValueText, { fontSize: 17 }]}>
                {ADMIN_DASHBOARD_METRICS.monthlyTransactions}
              </Text>
              <Text style={styles.statLabelText}>Monthly Collections</Text>
            </View>
          </View>
        </View>

        {/* ========================================================
            4. PENDING APPROVAL QUEUE (Synced with DashboardController.php)
            ======================================================== */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeaderTitle}>Pending Approval Queues</Text>
          <View style={styles.pendingCard}>
            <TouchableOpacity
              style={styles.pendingItemRow}
              onPress={() => router.push('/admin/manage-alumni-pending')}
              activeOpacity={0.7}
            >
              <View style={styles.pendingItemLeft}>
                <View style={[styles.pendingDot, { backgroundColor: '#EF4444' }]} />
                <View>
                  <Text style={styles.pendingItemTitle}>Alumni Registrations</Text>
                  <Text style={styles.pendingItemSub}>Requires ID & degree verification</Text>
                </View>
              </View>
              <View style={styles.pendingBadgePill}>
                <Text style={styles.pendingBadgeText}>
                  {ADMIN_DASHBOARD_METRICS.pendingApprovals.alumni} Pending
                </Text>
                <Ionicons name="chevron-forward" size={13} color="#DC2626" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.pendingItemRow}
              onPress={() => Alert.alert('Guest House Bookings', '5 guest house booking requests awaiting room allocation.')}
              activeOpacity={0.7}
            >
              <View style={styles.pendingItemLeft}>
                <View style={[styles.pendingDot, { backgroundColor: '#F59E0B' }]} />
                <View>
                  <Text style={styles.pendingItemTitle}>Guest House Bookings</Text>
                  <Text style={styles.pendingItemSub}>Bharsar & Ranichauri VIP suites</Text>
                </View>
              </View>
              <View style={[styles.pendingBadgePill, { backgroundColor: '#FEF3C7' }]}>
                <Text style={[styles.pendingBadgeText, { color: '#D97706' }]}>
                  {ADMIN_DASHBOARD_METRICS.pendingApprovals.guestHouse} Pending
                </Text>
                <Ionicons name="chevron-forward" size={13} color="#D97706" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.pendingItemRow}
              onPress={() => Alert.alert('Transcript Requests', '8 transcript issuance requests ready for registrar dispatch.')}
              activeOpacity={0.7}
            >
              <View style={styles.pendingItemLeft}>
                <View style={[styles.pendingDot, { backgroundColor: '#3B82F6' }]} />
                <View>
                  <Text style={styles.pendingItemTitle}>Official Transcripts</Text>
                  <Text style={styles.pendingItemSub}>Registrar digital verification</Text>
                </View>
              </View>
              <View style={[styles.pendingBadgePill, { backgroundColor: '#EFF6FF' }]}>
                <Text style={[styles.pendingBadgeText, { color: '#2563EB' }]}>
                  {ADMIN_DASHBOARD_METRICS.pendingApprovals.transcripts} Pending
                </Text>
                <Ionicons name="chevron-forward" size={13} color="#2563EB" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.pendingItemRow}
              onPress={() => router.push('/share-opportunities')}
              activeOpacity={0.7}
            >
              <View style={styles.pendingItemLeft}>
                <View style={[styles.pendingDot, { backgroundColor: '#10B981' }]} />
                <View>
                  <Text style={styles.pendingItemTitle}>Share Opportunities</Text>
                  <Text style={styles.pendingItemSub}>Placement & internship postings</Text>
                </View>
              </View>
              <View style={[styles.pendingBadgePill, { backgroundColor: '#ECFDF5' }]}>
                <Text style={[styles.pendingBadgeText, { color: '#059669' }]}>
                  {ADMIN_DASHBOARD_METRICS.pendingApprovals.opportunities} Pending
                </Text>
                <Ionicons name="chevron-forward" size={13} color="#059669" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.pendingItemRow}
              onPress={() => router.push('/admin/mentor-pending')}
              activeOpacity={0.7}
            >
              <View style={styles.pendingItemLeft}>
                <View style={[styles.pendingDot, { backgroundColor: '#8B5CF6' }]} />
                <View>
                  <Text style={styles.pendingItemTitle}>Be a Mentor</Text>
                  <Text style={styles.pendingItemSub}>Alumni mentorship applications</Text>
                </View>
              </View>
              <View style={[styles.pendingBadgePill, { backgroundColor: '#F3E8FF' }]}>
                <Text style={[styles.pendingBadgeText, { color: '#7C3AED' }]}>
                  Review
                </Text>
                <Ionicons name="chevron-forward" size={13} color="#7C3AED" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* ========================================================
            5. DIRECT ADMINISTRATIVE SHORTCUTS
            ======================================================== */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeaderTitle}>Administrative Quick Shortcuts</Text>
          <View style={styles.shortcutsGrid}>
            <TouchableOpacity
              style={styles.shortcutBtn}
              onPress={() => router.push('/admin/manage-alumni')}
              activeOpacity={0.75}
            >
              <Ionicons name="people" size={20} color="#0B3B82" />
              <Text style={styles.shortcutBtnText}>Manage Alumni</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shortcutBtn}
              onPress={() => router.push('/alumni-nearby')}
              activeOpacity={0.75}
            >
              <Ionicons name="location" size={20} color="#0B3B82" />
              <Text style={styles.shortcutBtnText}>Nearby Map</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shortcutBtn}
              onPress={() => router.push('/share-opportunities')}
              activeOpacity={0.75}
            >
              <Ionicons name="briefcase" size={20} color="#0B3B82" />
              <Text style={styles.shortcutBtnText}>Opportunities</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shortcutBtn}
              onPress={() => router.push('/admin/recruit-campus')}
              activeOpacity={0.75}
            >
              <Ionicons name="reader" size={20} color="#0B3B82" />
              <Text style={styles.shortcutBtnText}>Recruit Campus</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shortcutBtn}
              onPress={() => router.push('/admin/csr-fundraising-verticals')}
              activeOpacity={0.75}
            >
              <Ionicons name="leaf" size={20} color="#059669" />
              <Text style={styles.shortcutBtnText}>CSR Verticals</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shortcutBtn}
              onPress={() => router.push('/admin')}
              activeOpacity={0.75}
            >
              <Ionicons name="chatbubbles" size={20} color="#0B3B82" />
              <Text style={styles.shortcutBtnText}>Admin Feed</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  topBarSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 1,
  },
  homeShortcutButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },

  // HERO BANNER
  heroBanner: {
    borderRadius: 20,
    padding: 20,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  heroPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: 0.5,
  },
  heroDateText: {
    fontSize: 11.5,
    color: '#E0E7FF',
    fontWeight: '500',
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
  },
  heroSubtitle: {
    fontSize: 12.5,
    color: '#E0E7FF',
    lineHeight: 18,
    marginTop: 4,
  },

  // SECTION BLOCKS
  sectionBlock: {
    gap: 10,
  },
  sectionHeaderTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginLeft: 2,
  },

  // STATS GRID
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statBox: {
    width: (SCREEN_WIDTH - 44) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValueText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  statLabelText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },

  // PENDING SECTION
  pendingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pendingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  pendingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pendingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  pendingItemTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  pendingItemSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  pendingBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },

  // SHORTCUTS
  shortcutsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  shortcutBtn: {
    width: (SCREEN_WIDTH - 42) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  shortcutBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#071D3F',
  },
});
