import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { useAuth } from '../context/AuthContext';
import { BATCH_DIRECTORY_DATA, BATCH_MEMBERS_DATA } from '../constants/batchmatesData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AllBatchmatesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { isLoggedIn, user } = useAuth();

  // If user is logged in and no specific batch was passed, default to user's batch if available
  const initialBatch = params?.batchYear || user?.batch || '2022';
  const [selectedBatch, setSelectedBatch] = useState(initialBatch);
  const [searchQuery, setSearchQuery] = useState('');

  // All available batch years
  const availableBatches = useMemo(() => {
    return BATCH_DIRECTORY_DATA.batches.map((b) => b.year);
  }, []);

  // Members of the currently selected batch
  const currentBatchMembers = useMemo(() => {
    const list = BATCH_MEMBERS_DATA[selectedBatch] || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.degree && m.degree.toLowerCase().includes(q)) ||
        (m.college && m.college.toLowerCase().includes(q))
    );
  }, [selectedBatch, searchQuery]);

  return (
    <View style={styles.screen}>
      {/* 1. TOP APP BAR */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 10) + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>

        <View style={styles.navBarTitleContainer}>
          <Text style={styles.navBarBadge}>BATCHMATES DIRECTORY</Text>
          <Text style={styles.navBarTitle}>All Alumni</Text>
        </View>

        <TouchableOpacity
          style={styles.homeShortcutButton}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.8}
        >
          <Ionicons name="home-outline" size={18} color="#071D3F" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================
            2. HERO SECTION (1:1 Web Screenshot Match)
            "All Alumni" | "Home / All Alumni" with dark background
            ======================================================== */}
        <View style={styles.heroWrapper}>
          <LinearGradient
            colors={['#0F172A', '#1E293B', '#0A192F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroSection}
          >
            {/* Dark background decorative overlay */}
            <View style={styles.heroBackdropPattern} />

            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>All Alumni</Text>

              {/* Breadcrumbs matching web: Home / All Alumni */}
              <View style={styles.breadcrumbRow}>
                <TouchableOpacity onPress={() => router.push('/(tabs)')} activeOpacity={0.8}>
                  <Text style={styles.breadcrumbLink}>Home</Text>
                </TouchableOpacity>
                <Text style={styles.breadcrumbSeparator}>/</Text>
                <Text style={styles.breadcrumbActive}>All Alumni</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* ========================================================
            AUTH GUARD CHECK
            If not logged in, prompt sign in as per user request
            ======================================================== */}
        {!isLoggedIn ? (
          <View style={styles.authLockCard}>
            <View style={styles.lockIconBox}>
              <Ionicons name="lock-closed" size={32} color="#0B3B82" />
            </View>

            <Text style={styles.lockTitle}>Login Required</Text>
            <Text style={styles.lockSubtitle}>
              Batch member directory is restricted to verified members of VCSG UUHF. Please sign in to view batchmates.
            </Text>

            <TouchableOpacity
              style={styles.loginCtaBtn}
              activeOpacity={0.85}
              onPress={() => router.push('/login')}
            >
              <Ionicons name="log-in-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.loginCtaText}>Log In to View Batchmates</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* ========================================================
                3. BATCH SELECTOR & STATUS STRIP
                Shows logged-in alumni's batch and allows switching
                ======================================================== */}
            <View style={styles.batchSelectorSection}>
              {user?.batch && (
                <View style={styles.loggedInUserBatchPill}>
                  <View style={styles.userDot} />
                  <Text style={styles.userBatchText}>
                    Logged in as <Text style={styles.userBatchHighlight}>{user.name}</Text>
                    {user.batch ? ` (Batch ${user.batch})` : ''}
                  </Text>
                  {selectedBatch !== user.batch && (
                    <TouchableOpacity
                      style={styles.switchMyBatchBtn}
                      activeOpacity={0.8}
                      onPress={() => setSelectedBatch(user.batch)}
                    >
                      <Text style={styles.switchMyBatchText}>View My Batch</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* Batches horizontal pill bar */}
              <Text style={styles.selectBatchLabel}>Select Graduation Batch:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.batchesPillsRow}
              >
                {availableBatches.map((year) => {
                  const isActive = selectedBatch === year;
                  const isUserBatch = user?.batch === year;
                  return (
                    <TouchableOpacity
                      key={year}
                      style={[
                        styles.batchPill,
                        isActive && styles.batchPillActive,
                        isUserBatch && !isActive && styles.batchPillMyBatch,
                      ]}
                      onPress={() => setSelectedBatch(year)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name="school"
                        size={12}
                        color={isActive ? '#FFFFFF' : '#0B3B82'}
                        style={{ marginRight: 5 }}
                      />
                      <Text
                        style={[
                          styles.batchPillText,
                          isActive && styles.batchPillTextActive,
                        ]}
                      >
                        Batch {year}
                      </Text>
                      {isUserBatch && (
                        <View style={[styles.myBatchIndicator, isActive && styles.myBatchIndicatorActive]}>
                          <Text style={[styles.myBatchIndicatorText, isActive && styles.myBatchIndicatorTextActive]}>
                            YOU
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Search Bar for Members */}
              <View style={styles.searchBar}>
                <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.searchInput}
                  placeholder={`Search alumni in Batch ${selectedBatch}...`}
                  placeholderTextColor="#94A3B8"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery ? (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={16} color="#94A3B8" />
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* Active Batch Summary Header */}
              <View style={styles.batchSummaryRow}>
                <Text style={styles.batchSummaryHeading}>
                  Batch {selectedBatch} Alumni
                </Text>
                <View style={styles.memberCountBadge}>
                  <Text style={styles.memberCountText}>
                    {currentBatchMembers.length} {currentBatchMembers.length === 1 ? 'Member' : 'Members'}
                  </Text>
                </View>
              </View>
            </View>

            {/* ========================================================
                4. ALUMNI CARDS GRID (1:1 Match to Screenshot 2)
                Square placeholder image / photo, Name, "Batch YYYY"
                ======================================================== */}
            {currentBatchMembers.length === 0 ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconBox}>
                  <Ionicons name="people-outline" size={36} color="#94A3B8" />
                </View>
                <Text style={styles.emptyTitle}>No Alumni Found</Text>
                <Text style={styles.emptySubtitle}>
                  {searchQuery
                    ? `No matching alumni found for "${searchQuery}" in Batch ${selectedBatch}.`
                    : `No alumni records currently registered for Batch ${selectedBatch}.`}
                </Text>
                <TouchableOpacity
                  style={styles.inviteBtn}
                  activeOpacity={0.85}
                  onPress={() => router.push('/invite-alumni')}
                >
                  <Ionicons name="paper-plane-outline" size={15} color="#0B3B82" style={{ marginRight: 6 }} />
                  <Text style={styles.inviteBtnText}>Invite Batchmates to Join</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.alumniGrid}>
                {currentBatchMembers.map((member) => (
                  <View key={member.id} style={styles.alumniCard}>
                    {/* Placeholder image box matching web screenshot 2 */}
                    <View style={styles.photoContainer}>
                      {member.avatar ? (
                        typeof member.avatar === 'string' ? (
                          <Image
                            source={{ uri: member.avatar }}
                            style={styles.avatarImage}
                            resizeMode="cover"
                          />
                        ) : (
                          <Image
                            source={member.avatar}
                            style={styles.avatarImage}
                            resizeMode="cover"
                          />
                        )
                      ) : (
                        /* Web Screenshot 2 Image Placeholder */
                        <View style={styles.photoPlaceholder}>
                          <Ionicons name="image-outline" size={48} color="#CBD5E1" />
                        </View>
                      )}
                    </View>

                    {/* Member Details */}
                    <View style={styles.cardInfo}>
                      <Text style={styles.memberName} numberOfLines={1}>
                        {member.name}
                      </Text>
                      <Text style={styles.memberBatch} numberOfLines={1}>
                        {member.batch}
                      </Text>

                      {member.degree && (
                        <Text style={styles.memberDegree} numberOfLines={1}>
                          {member.degree}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 59, 130, 0.08)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBarTitleContainer: {
    alignItems: 'center',
  },
  navBarBadge: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
  },
  navBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
  },
  homeShortcutButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },

  /* HERO SECTION (1:1 Web Banner Match) */
  heroWrapper: {
    marginBottom: SPACING.md,
  },
  heroSection: {
    paddingVertical: 36,
    paddingHorizontal: SPACING.lg,
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBackdropPattern: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.08,
    backgroundColor: '#FFFFFF',
  },
  heroContent: {
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
    marginBottom: 6,
    textAlign: 'center',
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breadcrumbLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  breadcrumbSeparator: {
    fontSize: 13,
    color: '#94A3B8',
    marginHorizontal: 6,
  },
  breadcrumbActive: {
    fontSize: 13,
    fontWeight: '700',
    color: '#22C55E', // Green accent matching web screenshot
  },

  /* AUTH LOCK CARD */
  authLockCard: {
    margin: SPACING.lg,
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  lockIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  lockTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 8,
  },
  lockSubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
  },
  loginCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: RADIUS.md,
    ...SHADOWS.small,
  },
  loginCtaText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* BATCH SELECTOR */
  batchSelectorSection: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  loggedInUserBatchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  userDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },
  userBatchText: {
    flex: 1,
    fontSize: 12,
    color: '#1E3A8A',
  },
  userBatchHighlight: {
    fontWeight: '800',
  },
  switchMyBatchBtn: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  switchMyBatchText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  selectBatchLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  batchesPillsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 10,
  },
  batchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.full,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  batchPillActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  batchPillMyBatch: {
    borderColor: '#3B82F6',
    backgroundColor: '#F0F9FF',
  },
  batchPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  batchPillTextActive: {
    color: '#FFFFFF',
  },
  myBatchIndicator: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 6,
  },
  myBatchIndicatorActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  myBatchIndicatorText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#1E40AF',
  },
  myBatchIndicatorTextActive: {
    color: '#FFFFFF',
  },

  /* SEARCH BAR */
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 4,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#071D3F',
    padding: 0,
  },

  batchSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  batchSummaryHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  memberCountBadge: {
    backgroundColor: '#E2E8F0',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  memberCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },

  /* ALUMNI CARDS GRID (Screenshot 2 Match) */
  alumniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.md,
    gap: 12,
  },
  alumniCard: {
    width: (SCREEN_WIDTH - SPACING.md * 2 - 12) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  photoContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cardInfo: {
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  memberName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#071D3F',
    marginBottom: 3,
    textAlign: 'center',
  },
  memberBatch: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    textAlign: 'center',
  },
  memberDegree: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#94A3B8',
    marginTop: 3,
    textAlign: 'center',
  },

  /* EMPTY STATE */
  emptyContainer: {
    margin: SPACING.md,
    padding: 30,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  inviteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
  },
  inviteBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
});
