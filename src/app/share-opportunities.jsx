import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Linking,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { useAuth } from '../context/AuthContext';
import {
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITIES_DATA,
} from '../constants/opportunitiesData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ShareOpportunitiesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { isLoggedIn, user } = useAuth();

  // Active Category matching web URLs: 'Placement' | 'Internship' | 'Industrial-Visit' | 'Any other relevant opportunities'
  const initialCategory = params?.category || 'Placement';
  const [activeCategory, setActiveCategory] = useState(initialCategory);

  // Modal for Job Details
  const [selectedJob, setSelectedJob] = useState(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  // Find active category config
  const activeCategoryConfig = useMemo(() => {
    return (
      OPPORTUNITY_CATEGORIES.find((c) => c.id === activeCategory) ||
      OPPORTUNITY_CATEGORIES[0]
    );
  }, [activeCategory]);

  // Current listings for active category
  const currentListings = useMemo(() => {
    return OPPORTUNITIES_DATA[activeCategory] || [];
  }, [activeCategory]);

  const handleOpenDetails = (job) => {
    setSelectedJob(job);
    setDetailsModalVisible(true);
  };

  const handleApplyNow = (job) => {
    Alert.alert(
      'Apply for Opportunity',
      `Submit your resume and alumni verification details for "${job.title}"?\n\nAn official application will be dispatched to ${job.applyEmail || 'placement@uuhf.ac.in'}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Proceed & Apply',
          onPress: async () => {
            setDetailsModalVisible(false);
            const mailUrl = `mailto:${job.applyEmail}?subject=Application for ${encodeURIComponent(
              job.title
            )} - ${encodeURIComponent(user?.name || 'Alumni')}&body=Dear Placement Team,%0D%0A%0D%0AI wish to apply for ${encodeURIComponent(
              job.title
            )} at ${encodeURIComponent(job.location)}.%0D%0A%0D%0AMy Details:%0D%0AName: ${encodeURIComponent(
              user?.name || ''
            )}%0D%0ABatch: ${encodeURIComponent(user?.batch || '')}%0D%0AEmail: ${encodeURIComponent(
              user?.email || ''
            )}`;
            try {
              const supported = await Linking.canOpenURL(mailUrl);
              if (supported) {
                await Linking.openURL(mailUrl);
                return;
              }
            } catch (e) {
              // fallback
            }
            Alert.alert(
              'Application Dispatched',
              `Your application has been received for "${job.title}". The campus placement coordinator will contact you at ${user?.email}.`
            );
          },
        },
      ]
    );
  };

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
          <Text style={styles.navBarBadge}>CAREER & INDUSTRY GATEWAYS</Text>
          <Text style={styles.navBarTitle}>Share Opportunities</Text>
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
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================
            2. HERO SECTION (1:1 Web Screenshot Match)
            Title (e.g. Placement / Internship / Industrial Visit)
            Breadcrumbs: Home / {Title} (with green active accent)
            ======================================================== */}
        <View style={styles.heroWrapper}>
          <LinearGradient
            colors={['#0F172A', '#1E293B', '#0A192F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroSection}
          >
            <View style={styles.heroBackdropPattern} />

            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>
                {activeCategoryConfig.title}
              </Text>

              {/* Breadcrumb matching web: Home / {Category} */}
              <View style={styles.breadcrumbRow}>
                <TouchableOpacity onPress={() => router.push('/(tabs)')} activeOpacity={0.8}>
                  <Text style={styles.breadcrumbLink}>Home</Text>
                </TouchableOpacity>
                <Text style={styles.breadcrumbSeparator}>/</Text>
                <Text style={styles.breadcrumbActive}>
                  {activeCategoryConfig.title}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* ========================================================
            3. AUTH GUARD CHECK
            As on web: Unauthenticated visitors cannot access opportunities
            ======================================================== */}
        {!isLoggedIn ? (
          <View style={styles.authLockCard}>
            <View style={styles.lockIconBox}>
              <Ionicons name="lock-closed" size={32} color="#0B3B82" />
            </View>

            <Text style={styles.lockTitle}>Login Required</Text>
            <Text style={styles.lockSubtitle}>
              Share Opportunities (Placements, Internships & Industrial Visits) are accessible to verified members of VCSG UUHF. Please sign in to view available opportunities.
            </Text>

            <TouchableOpacity
              style={styles.loginCtaBtn}
              activeOpacity={0.85}
              onPress={() => router.push('/login')}
            >
              <Ionicons name="log-in-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.loginCtaText}>Log In to View Opportunities</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* ========================================================
                4. CATEGORY SELECTOR PILLS
                Switch between: Placement | Internship | Industrial Visit | Other
                ======================================================== */}
            <View style={styles.categoryPillsSection}>
              <Text style={styles.categorySectionLabel}>Browse Opportunity Type:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryPillsRow}
              >
                {OPPORTUNITY_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.categoryPill,
                        isActive && styles.categoryPillActive,
                      ]}
                      onPress={() => setActiveCategory(cat.id)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={cat.icon}
                        size={13}
                        color={isActive ? '#FFFFFF' : '#0B3B82'}
                        style={{ marginRight: 6 }}
                      />
                      <Text
                        style={[
                          styles.categoryPillText,
                          isActive && styles.categoryPillTextActive,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* ========================================================
                5. LISTINGS AREA OR EMPTY STATE (1:1 Web Screenshot Match)
                ======================================================== */}
            {currentListings.length === 0 ? (
              /* EMPTY STATE: Exactly matching screenshots 1, 3, 4: "No Job Found" */
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIconBox}>
                  <Ionicons name="briefcase-outline" size={40} color="#CBD5E1" />
                </View>
                <Text style={styles.noJobFoundText}>No Job Found</Text>
                <Text style={styles.emptySubText}>
                  There are currently no active listings published under {activeCategoryConfig.title}.
                </Text>

                <TouchableOpacity
                  style={styles.postOpportunityBtn}
                  activeOpacity={0.85}
                  onPress={() =>
                    Alert.alert(
                      'Post an Opportunity',
                      `Are you hiring or organizing an industrial visit for VCSG UUHF alumni & students?\n\nPlease contact the alumni placement coordinator at placement@uuhf.ac.in or 01348-297808 to publish your listing.`
                    )
                  }
                >
                  <Ionicons name="add-circle-outline" size={16} color="#0B3B82" style={{ marginRight: 6 }} />
                  <Text style={styles.postOpportunityBtnText}>Post a New Opportunity</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.postOpportunityBtn, { marginTop: 10, backgroundColor: '#FFFFFF', borderColor: '#CBD5E1' }]}
                  activeOpacity={0.85}
                  onPress={() => Linking.openURL('https://placement.vcsguuhf.ac.in/')}
                >
                  <Ionicons name="open-outline" size={15} color="#071D3F" style={{ marginRight: 6 }} />
                  <Text style={[styles.postOpportunityBtnText, { color: '#071D3F' }]}>Recruit from Campus (Placement Portal)</Text>
                </TouchableOpacity>
              </View>
            ) : (
              /* OPPORTUNITY CARDS: Exactly matching screenshot 2 (Haldiram Internship) */
              <View style={styles.listingsContainer}>
                {currentListings.map((job) => (
                  <View key={job.id} style={styles.jobCard}>
                    {/* Top Row: Logo + Title + Date */}
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.companyLogoBox}>
                        <Image
                          source={UNIVERSITY_INFO.logoImage}
                          style={styles.companyLogo}
                          resizeMode="contain"
                        />
                      </View>

                      <View style={styles.cardHeaderTextColumn}>
                        <Text style={styles.jobTitle}>{job.title}</Text>
                        <View style={styles.dateRow}>
                          <Ionicons name="calendar-outline" size={12} color="#64748B" style={{ marginRight: 4 }} />
                          <Text style={styles.dateText}>{job.date}</Text>
                        </View>
                      </View>
                    </View>

                    {/* Category Label */}
                    <View style={styles.categoryBadgeRow}>
                      <Text style={styles.categoryBadgeLabel}>{job.category}</Text>
                    </View>

                    {/* Short Description */}
                    <Text style={styles.jobShortDesc}>{job.description}</Text>

                    {/* Meta Row: Full Time, Rudrapur, Rs 25,000 */}
                    <View style={styles.jobMetaRow}>
                      <View style={styles.metaItem}>
                        <Ionicons name="briefcase-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                        <Text style={styles.metaText}>{job.employeeStatus},</Text>
                      </View>

                      <View style={styles.metaItem}>
                        <Ionicons name="location-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                        <Text style={styles.metaText}>{job.location}</Text>
                      </View>

                      <View style={styles.metaItem}>
                        <Ionicons name="cash-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                        <Text style={styles.metaText}>{job.salary}</Text>
                      </View>
                    </View>

                    {/* Divider */}
                    <View style={styles.cardDivider} />

                    {/* "More Details" Button (Matching Screenshot 2 Link) */}
                    <TouchableOpacity
                      style={styles.moreDetailsBtn}
                      activeOpacity={0.7}
                      onPress={() => handleOpenDetails(job)}
                    >
                      <Text style={styles.moreDetailsBtnText}>More Details</Text>
                      <Ionicons name="chevron-forward" size={14} color="#0B3B82" style={{ marginLeft: 4 }} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* ========================================================
          6. "MORE DETAILS" MODAL (1:1 Web Job Details Page Match)
          ======================================================== */}
      {selectedJob && (
        <Modal
          visible={detailsModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setDetailsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              {/* Modal Top Bar */}
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalCategoryBadge}>{selectedJob.category.toUpperCase()}</Text>
                  <Text style={styles.modalTitle}>{selectedJob.title}</Text>
                  <Text style={styles.modalCompany}>{selectedJob.company}</Text>
                </View>

                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setDetailsModalVisible(false)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#071D3F" />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.modalBody}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 24 }}
              >
                {/* Meta Highlights Grid */}
                <View style={styles.modalMetaGrid}>
                  <View style={styles.modalMetaBox}>
                    <Text style={styles.modalMetaLabel}>LOCATION</Text>
                    <Text style={styles.modalMetaValue}>📍 {selectedJob.location}</Text>
                  </View>
                  <View style={styles.modalMetaBox}>
                    <Text style={styles.modalMetaLabel}>STIPEND / SALARY</Text>
                    <Text style={styles.modalMetaValue}>💰 {selectedJob.salary}</Text>
                  </View>
                  <View style={styles.modalMetaBox}>
                    <Text style={styles.modalMetaLabel}>EMPLOYMENT</Text>
                    <Text style={styles.modalMetaValue}>💼 {selectedJob.employeeStatus}</Text>
                  </View>
                  <View style={styles.modalMetaBox}>
                    <Text style={styles.modalMetaLabel}>DEADLINE</Text>
                    <Text style={styles.modalMetaValue}>📅 {selectedJob.deadline}</Text>
                  </View>
                </View>

                {/* Context & Overview */}
                <Text style={styles.modalSectionTitle}>Overview</Text>
                <Text style={styles.modalSectionText}>{selectedJob.jobContext}</Text>

                {/* Responsibilities */}
                {selectedJob.jobResponsibility && (
                  <>
                    <Text style={styles.modalSectionTitle}>Key Responsibilities</Text>
                    {selectedJob.jobResponsibility.map((resp, i) => (
                      <View key={i} style={styles.bulletRow}>
                        <Ionicons name="checkmark-circle" size={14} color="#059669" style={{ marginTop: 2, marginRight: 8 }} />
                        <Text style={styles.bulletText}>{resp}</Text>
                      </View>
                    ))}
                  </>
                )}

                {/* Educational Requirements */}
                <Text style={styles.modalSectionTitle}>Educational Requirements</Text>
                <Text style={styles.modalSectionText}>{selectedJob.educationalRequirements}</Text>

                {/* Additional Requirements */}
                {selectedJob.additionalRequirements && (
                  <>
                    <Text style={styles.modalSectionTitle}>Additional Requirements</Text>
                    {selectedJob.additionalRequirements.map((req, i) => (
                      <View key={i} style={styles.bulletRow}>
                        <Ionicons name="arrow-forward-circle" size={14} color="#0B3B82" style={{ marginTop: 2, marginRight: 8 }} />
                        <Text style={styles.bulletText}>{req}</Text>
                      </View>
                    ))}
                  </>
                )}

                {/* Contact Desk */}
                <View style={styles.contactDeskBox}>
                  <Ionicons name="call-outline" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.contactDeskTitle}>{selectedJob.contactPerson}</Text>
                    <Text style={styles.contactDeskSub}>Helpline: {selectedJob.contactNumber}</Text>
                  </View>
                </View>
              </ScrollView>

              {/* Modal Bottom Action: Apply Now */}
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.applyNowBtn}
                  activeOpacity={0.85}
                  onPress={() => handleApplyNow(selectedJob)}
                >
                  <Ionicons name="paper-plane" size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.applyNowBtnText}>Apply for Opportunity</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
    paddingBottom: 40,
  },

  /* HERO SECTION (1:1 Web Screenshot Match) */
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
    color: '#22C55E', // Green accent matching screenshots
  },

  /* AUTH GUARD CARD */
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

  /* CATEGORY PILLS BAR */
  categoryPillsSection: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  categorySectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  categoryPillsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 6,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.full,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  categoryPillActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  categoryPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
  },

  /* EMPTY STATE (Matching Screenshots 1, 3, 4: "No Job Found") */
  emptyContainer: {
    margin: SPACING.md,
    paddingVertical: 50,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  emptyIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  noJobFoundText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
  },
  emptySubText: {
    fontSize: 12.5,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 20,
    maxWidth: 280,
    lineHeight: 18,
  },
  postOpportunityBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
  },
  postOpportunityBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* LISTINGS & JOB CARDS (Matching Screenshot 2 - Haldiram Internship) */
  listingsContainer: {
    paddingHorizontal: SPACING.md,
    gap: 14,
  },
  jobCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  companyLogoBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    padding: 2,
  },
  companyLogo: {
    width: '100%',
    height: '100%',
  },
  cardHeaderTextColumn: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 3,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#64748B',
  },
  categoryBadgeRow: {
    marginBottom: 8,
  },
  categoryBadgeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  jobShortDesc: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
    marginBottom: 14,
  },
  jobMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 8,
  },
  moreDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  moreDetailsBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* DETAILS MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingTop: 18,
    paddingHorizontal: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalCategoryBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 2,
  },
  modalCompany: {
    fontSize: 12.5,
    color: '#64748B',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  modalBody: {
    paddingTop: 16,
  },
  modalMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  modalMetaBox: {
    width: (SCREEN_WIDTH - 60) / 2,
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalMetaLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 2,
  },
  modalMetaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
    marginTop: 12,
    marginBottom: 6,
  },
  modalSectionText: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 19,
    marginBottom: 10,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  bulletText: {
    flex: 1,
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
  },
  contactDeskBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  contactDeskTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  contactDeskSub: {
    fontSize: 11,
    color: '#475569',
    marginTop: 1,
  },
  modalFooter: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  applyNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    ...SHADOWS.small,
  },
  applyNowBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
