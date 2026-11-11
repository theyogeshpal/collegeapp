import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
  Modal,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';
import { useAuth } from '../../context/AuthContext';
import AppHeaderBar from '../../components/common/AppHeaderBar';
import AlumniSocialWall from '../../components/profile/AlumniSocialWall';
import MyEventModal from '../../components/events/MyEventModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SIDEBAR_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home-outline', route: '/(tabs)' },
  { id: 'my-event', label: 'My Event', icon: 'calendar-outline', route: '/(tabs)/events' },
  { id: 'opportunities', label: 'Share Opportunities', icon: 'briefcase-outline' },
  { id: 'stories', label: 'Stories', icon: 'book-outline', route: '/(tabs)/hub' },
  { id: 'alumni', label: 'Alumni Directory', icon: 'people-outline', route: '/alumni-directory' },
  { id: 'batchmates', label: 'My BatchMates', icon: 'school-outline', route: '/community' },
  { id: 'nearby', label: 'Alumni Near By', icon: 'location-outline', route: '/alumni-nearby' },
  { id: 'mentor', label: 'Be a Mentor', icon: 'hand-left-outline' },
  { id: 'transcript', label: 'Transcript', icon: 'document-text-outline' },
  { id: 'guesthouse', label: 'Book the Guest House', icon: 'business-outline' },
  { id: 'guest-lecture', label: 'Guest Lecture', icon: 'mic-outline' },
  { id: 'achievements', label: 'Share Achievements', icon: 'trophy-outline' },
  { id: 'campus-visit', label: 'Visit the Campus', icon: 'walk-outline' },
  { id: 'membership', label: 'Membership', icon: 'card-outline', route: '/community' },
  { id: 'messages', label: 'Messages', icon: 'chatbubbles-outline', badge: '0' },
  { id: 'transactions', label: 'Transaction List', icon: 'receipt-outline' },
  { id: 'contact-us', label: 'Contact Us', icon: 'call-outline', route: '/contact-us' },
  { id: 'gallery', label: 'Gallery', icon: 'images-outline', route: '/gallery' },
  { id: 'csr', label: 'CSR Funding', icon: 'leaf-outline', route: '/csr' },
  { id: 'invite-alumni', label: 'Invite Alumni', icon: 'paper-plane-outline', route: '/invite-alumni' },
  { id: 'profile', label: 'Profile', icon: 'person-outline' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline' },
];

// 1. BE A CONTRIBUTOR OPTIONS (Matching Web Portal Screenshot 1)
const CONTRIBUTOR_OPTIONS = [
  {
    id: 'mentor',
    title: 'Be a Mentor',
    subtitle: 'Guide graduating students, review portfolios, and offer career advisory.',
    icon: 'people',
    color: '#0B3B82',
    bg: '#EFF6FF',
  },
  {
    id: 'financial',
    title: 'Financial Assistance',
    subtitle: 'Contribute to university endowments, research grants & scholarship funds.',
    icon: 'wallet',
    color: '#059669',
    bg: '#ECFDF5',
  },
  {
    id: 'recruit',
    title: 'Recruit from Campus',
    subtitle: 'Partner with VCSG central training & placement cell to hire alumni talent.',
    icon: 'briefcase',
    color: '#D97706',
    bg: '#FFFBEB',
    isExternal: true,
    link: 'https://placement.vcsguuhf.ac.in/',
  },
  {
    id: 'lecture',
    title: 'Guest Lecture',
    subtitle: 'Deliver specialized workshops, scientific webinars, and industry keynotes.',
    icon: 'mic',
    color: '#7C3AED',
    bg: '#F5F3FF',
  },
  {
    id: 'achievement',
    title: 'Share Achievement',
    subtitle: 'Feature your honours, startup milestones, awards, and doctoral thesis.',
    icon: 'trophy',
    color: '#DC2626',
    bg: '#FEF2F2',
  },
  {
    id: 'opportunities',
    title: 'Share Opportunities',
    subtitle: 'Offer career gateways across placements, internships & industrial visits.',
    icon: 'share-social',
    color: '#0284C7',
    bg: '#F0F9FF',
    subOptions: [
      { id: 'placement', title: 'Placement', icon: 'business-outline', desc: 'Post full-time corporate & research openings' },
      { id: 'internship', title: 'Internship', icon: 'school-outline', desc: 'Summer & winter industrial training slots' },
      { id: 'industrial', title: 'Industrial Visit', icon: 'trail-sign-outline', desc: 'Host student batches at your facilities' },
      { id: 'other', title: 'Other Opportunities', icon: 'layers-outline', desc: 'Fellowships, conferences & grants' },
    ],
  },
];

// 2. ALUMNI ASSISTANCE OPTIONS (Matching Web Portal Screenshot 2)
const ALUMNI_ASSISTANCE_OPTIONS = [
  {
    id: 'transcript',
    badge: 'ACADEMIC CREDENTIAL',
    title: 'Transcript',
    subtitle: 'Apply for official sealed transcripts, duplicate marksheets & degree verification.',
    icon: 'document-text',
    color: '#0284C7',
    bg: '#E0F2FE',
    processingTime: '3-5 Working Days',
  },
  {
    id: 'visit-campus',
    badge: 'INSTITUTIONAL PERMIT',
    title: 'Visit Campus',
    subtitle: 'Schedule an official campus visit with security gate clearance & lab tours across Bharsar & Ranichauri.',
    icon: 'business',
    color: '#059669',
    bg: '#ECFDF5',
    processingTime: 'Instant Pass',
  },
  {
    id: 'guest-house',
    badge: 'VIP RESERVATION',
    title: 'Book a Guest House',
    subtitle: 'Reserve university VIP & faculty guest house rooms and suites at subsidized alumni tariff rates.',
    icon: 'bed',
    color: '#D97706',
    bg: '#FFFBEB',
    processingTime: 'Subject to Availability',
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { isLoggedIn, user, login, logout } = useAuth();

  // Active sub-page tab: 'feed' | 'contributor' | 'assistance'
  const [activeTab, setActiveTab] = useState(
    params?.tab || (isLoggedIn ? 'feed' : 'contributor')
  );

  // Portal Drawer Menu
  const [menuVisible, setMenuVisible] = useState(false);

  // My Event Command Center Modal
  const [eventModalVisible, setEventModalVisible] = useState(false);

  // State to toggle 'Share Opportunities' sub-menu expansion
  const [expandedOpportunities, setExpandedOpportunities] = useState(false);

  useEffect(() => {
    if (params?.tab) {
      setActiveTab(params.tab);
    } else if (isLoggedIn && (!activeTab || activeTab === 'contributor')) {
      setActiveTab('feed');
    }
  }, [params?.tab, isLoggedIn]);

  // Protected Auth Guard for any Contributor or Assistance Action
  const handleProtectedAction = (item, subOption = null) => {
    // If it's recruit from campus, redirect directly to official placement portal link
    if (item.id === 'recruit') {
      Linking.openURL('https://placement.vcsguuhf.ac.in/').catch(() => {
        Alert.alert('Error', 'Unable to open placement portal link.');
      });
      return;
    }

    const actionName = subOption ? `${item.title} ➔ ${subOption.title}` : item.title;

    if (!isLoggedIn) {
      Alert.alert(
        'Login Required',
        `You must be signed in to your account to access "${actionName}".\n\nPlease log in to proceed.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sign In',
            onPress: () => router.push('/login'),
          },
        ]
      );
      return;
    }

    // Direct routing for Share Opportunities
    if (item.id === 'opportunities') {
      let targetCat = 'Placement';
      if (subOption?.id === 'internship') targetCat = 'Internship';
      else if (subOption?.id === 'industrial') targetCat = 'Industrial-Visit';
      else if (subOption?.id === 'other') targetCat = 'Any other relevant opportunities';
      else if (subOption?.id === 'placement') targetCat = 'Placement';

      router.push({
        pathname: '/share-opportunities',
        params: { category: targetCat },
      });
      return;
    }

    // When logged in, show verified confirmation
    Alert.alert(
      actionName,
      `Welcome, ${user.name}!\n\nYour official request for "${actionName}" has been initiated. The VCSG UUHF alumni administration cell will contact you at ${user.email}.`,
      [{ text: 'OK' }]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out from the VCSG UUHF Portal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      {/* 1. TOP APP BAR - Clean university header */}
      <AppHeaderBar />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================
            2. USER IDENTITY & STATUS CARD (GUEST vs LOGGED IN)
            ======================================================== */}
        <View style={styles.userCardSection}>
          {!isLoggedIn ? (
            /* GUEST STATE */
            <LinearGradient
              colors={['#071D3F', '#0B3B82', '#1558B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.guestCard}
            >
              <View style={styles.guestAvatarRow}>
                <View style={styles.guestAvatarBox}>
                  <Ionicons name="person" size={28} color="#94A3B8" />
                </View>
                <View style={styles.guestStatusInfo}>
                  <View style={styles.guestBadgePill}>
                    <Text style={styles.guestBadgePillText}>GUEST ACCESS</Text>
                  </View>
                  <Text style={styles.guestTitle}>Welcome Visitor</Text>
                  <Text style={styles.guestSub}>VCSG UUHF Portal</Text>
                </View>
              </View>

              <Text style={styles.guestNoticeText}>
                Sign in with your credentials to access campus services, notices, directory, transcripts, and portal features.
              </Text>

              <View style={styles.guestActionsRow}>
                <TouchableOpacity
                  style={styles.signInBtn}
                  activeOpacity={0.85}
                  onPress={() => router.push('/login')}
                >
                  <Ionicons name="log-in-outline" size={16} color="#071D3F" style={{ marginRight: 6 }} />
                  <Text style={styles.signInBtnText}>Log In</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.registerBtn}
                  activeOpacity={0.85}
                  onPress={() => router.push('/register')}
                >
                  <Text style={styles.registerBtnText}>Register Account</Text>
                </TouchableOpacity>
              </View>

              {/* Public Portal Quick Links for Guests */}
              <View style={styles.guestQuickLinksRow}>
                <TouchableOpacity
                  style={styles.guestQuickLinkPill}
                  activeOpacity={0.75}
                  onPress={() => router.push('/contact-us')}
                >
                  <Ionicons name="call-outline" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.guestQuickLinkText}>Contact Us</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.guestQuickLinkPill}
                  activeOpacity={0.75}
                  onPress={() => router.push('/gallery')}
                >
                  <Ionicons name="images-outline" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.guestQuickLinkText}>Gallery</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.guestQuickLinkPill}
                  activeOpacity={0.75}
                  onPress={() => router.push('/csr')}
                >
                  <Ionicons name="leaf-outline" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.guestQuickLinkText}>CSR</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.guestQuickLinkPill}
                  activeOpacity={0.75}
                  onPress={() => router.push('/invite-alumni')}
                >
                  <Ionicons name="paper-plane-outline" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.guestQuickLinkText}>Invite Alumni</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          ) : (
            /* LOGGED IN ALUMNI STATE */
            <LinearGradient
              colors={['#071D3F', '#0B2447']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.loggedInCard}
            >
              <View style={styles.loggedInHeaderRow}>
                <View style={styles.loggedInAvatarBox}>
                  <Text style={styles.loggedInInitials}>
                    {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                  </Text>
                </View>

                <View style={styles.loggedInMainInfo}>
                  <View style={styles.verifiedLifeBadge}>
                    <Ionicons name="shield-checkmark" size={11} color="#F7D58B" style={{ marginRight: 4 }} />
                    <Text style={styles.verifiedLifeBadgeText}>VERIFIED LIFE ALUMNI</Text>
                  </View>
                  <Text style={styles.loggedInName}>{user.name}</Text>
                  <Text style={styles.loggedInEmail}>{user.email}</Text>
                </View>
              </View>

              <View style={styles.loggedInDetailsRow}>
                <View style={styles.detailChip}>
                  <Ionicons name="school" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.detailChipText}>Batch {user.batch}</Text>
                </View>
                <View style={styles.detailChip}>
                  <Ionicons name="business" size={12} color="#60A5FA" style={{ marginRight: 4 }} />
                  <Text style={styles.detailChipText} numberOfLines={1}>
                    {user.college.split(',')[0]}
                  </Text>
                </View>
              </View>

              {/* Single Dedicated Administrator Console Button */}
              {user?.isAdmin && (
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#16A34A',
                    borderRadius: 14,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    marginTop: 12,
                  }}
                  onPress={() => router.push('/admin')}
                  activeOpacity={0.85}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="shield-checkmark" size={19} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#FFFFFF' }}>
                      Open Admin Console
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              )}

              <View style={styles.loggedInFooterRow}>
                <Text style={styles.membershipIdText}>Pass: {user.membershipId}</Text>
                <TouchableOpacity
                  style={styles.signOutSmallBtn}
                  onPress={handleLogout}
                  activeOpacity={0.7}
                >
                  <Ionicons name="log-out-outline" size={14} color="#EF4444" style={{ marginRight: 4 }} />
                  <Text style={styles.signOutSmallBtnText}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          )}
        </View>

        {/* ========================================================
            3. SUB-TABS: "SOCIAL FEED" vs "BE A CONTRIBUTOR" vs "ALUMNI ASSISTANCE"
            ======================================================== */}
        <View style={styles.dualTabsContainer}>
          {isLoggedIn && (
            <TouchableOpacity
              style={[styles.dualTabBtn, activeTab === 'feed' && styles.dualTabBtnActive]}
              onPress={() => setActiveTab('feed')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={14}
                color={activeTab === 'feed' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.dualTabBtnText, activeTab === 'feed' && styles.dualTabBtnTextActive]}>
                Feed
              </Text>
              {activeTab === 'feed' && <View style={styles.tabBottomBar} />}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.dualTabBtn, activeTab === 'contributor' && styles.dualTabBtnActive]}
            onPress={() => setActiveTab('contributor')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="heart-outline"
              size={14}
              color={activeTab === 'contributor' ? '#0B3B82' : '#64748B'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.dualTabBtnText, activeTab === 'contributor' && styles.dualTabBtnTextActive]}>
              Contributor
            </Text>
            {activeTab === 'contributor' && <View style={styles.tabBottomBar} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dualTabBtn, activeTab === 'assistance' && styles.dualTabBtnActive]}
            onPress={() => setActiveTab('assistance')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="help-buoy-outline"
              size={14}
              color={activeTab === 'assistance' ? '#0B3B82' : '#64748B'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.dualTabBtnText, activeTab === 'assistance' && styles.dualTabBtnTextActive]}>
              Assistance
            </Text>
            {activeTab === 'assistance' && <View style={styles.tabBottomBar} />}
          </TouchableOpacity>
        </View>

        {/* ========================================================
            TAB 0: ALUMNI SOCIAL WALL (Matches Web Screenshot)
            ======================================================== */}
        {isLoggedIn && activeTab === 'feed' && (
          <View style={styles.tabContentSection}>
            <AlumniSocialWall />
          </View>
        )}

        {/* ========================================================
            TAB 1: BE A CONTRIBUTOR
            ======================================================== */}
        {activeTab === 'contributor' && (
          <View style={styles.tabContentSection}>
            <View style={styles.sectionHeaderBlock}>
              <View style={styles.sectionBadgePill}>
                <Ionicons name="heart" size={11} color="#D97706" style={{ marginRight: 4 }} />
                <Text style={styles.sectionBadgeText}>GIVING BACK & MENTORSHIP</Text>
              </View>
              <Text style={styles.sectionMainTitle}>Be a Contributor</Text>
              <Text style={styles.sectionSubDesc}>
                Empower university scholars, share industry opportunities, and strengthen the Himalayan academic legacy.
              </Text>
            </View>

            {/* List of Contributor Cards */}
            <View style={styles.cardsList}>
              {CONTRIBUTOR_OPTIONS.map((item) => {
                const isOpportunities = item.id === 'opportunities';

                return (
                  <View key={item.id} style={styles.serviceCardWrapper}>
                    <TouchableOpacity
                      style={styles.serviceCard}
                      activeOpacity={0.8}
                      onPress={() => {
                        if (isOpportunities) {
                          setExpandedOpportunities(!expandedOpportunities);
                        } else {
                          handleProtectedAction(item);
                        }
                      }}
                    >
                      <View style={[styles.serviceIconBox, { backgroundColor: item.bg }]}>
                        <Ionicons name={item.icon} size={22} color={item.color} />
                      </View>

                      <View style={styles.serviceTextCol}>
                        <View style={styles.serviceTitleRow}>
                          <Text style={styles.serviceTitle}>{item.title}</Text>
                          {item.isExternal && (
                            <Ionicons name="open-outline" size={13} color="#64748B" style={{ marginLeft: 4 }} />
                          )}
                        </View>
                        <Text style={styles.serviceSubtitle} numberOfLines={2}>
                          {item.subtitle}
                        </Text>
                      </View>

                      {/* Right Lock / Chevron Icon */}
                      <View style={styles.serviceRightAction}>
                        {!isLoggedIn ? (
                          <View style={styles.lockBadge}>
                            <Ionicons name="lock-closed" size={13} color="#94A3B8" />
                          </View>
                        ) : isOpportunities ? (
                          <Ionicons
                            name={expandedOpportunities ? 'chevron-up' : 'chevron-down'}
                            size={18}
                            color="#0B3B82"
                          />
                        ) : (
                          <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                        )}
                      </View>
                    </TouchableOpacity>

                    {/* Expandable Sub-Menu for "Share Opportunities" (Matches Screenshot) */}
                    {isOpportunities && expandedOpportunities && (
                      <View style={styles.subOpportunitiesContainer}>
                        <Text style={styles.subOpportunitiesHeader}>
                          SELECT OPPORTUNITY CATEGORY
                        </Text>

                        {item.subOptions.map((sub) => (
                          <TouchableOpacity
                            key={sub.id}
                            style={styles.subOpportunityItem}
                            activeOpacity={0.75}
                            onPress={() => handleProtectedAction(item, sub)}
                          >
                            <View style={styles.subOpportunityIconCircle}>
                              <Ionicons name={sub.icon} size={15} color="#0B3B82" />
                            </View>

                            <View style={styles.subOpportunityTextCol}>
                              <Text style={styles.subOpportunityTitle}>{sub.title}</Text>
                              <Text style={styles.subOpportunityDesc}>{sub.desc}</Text>
                            </View>

                            {!isLoggedIn ? (
                              <Ionicons name="lock-closed" size={12} color="#94A3B8" />
                            ) : (
                              <Ionicons name="arrow-forward" size={14} color="#0B3B82" />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ========================================================
            TAB 2: ALUMNI ASSISTANCE (Transcript, Visit Campus, Guest House)
            ======================================================== */}
        {activeTab === 'assistance' && (
          <View style={styles.tabContentSection}>
            <View style={styles.sectionHeaderBlock}>
              <View style={[styles.sectionBadgePill, { backgroundColor: '#E0F2FE' }]}>
                <Ionicons name="help-buoy" size={11} color="#0284C7" style={{ marginRight: 4 }} />
                <Text style={[styles.sectionBadgeText, { color: '#0369A1' }]}>
                  CAMPUS SERVICES & SUPPORT
                </Text>
              </View>
              <Text style={styles.sectionMainTitle}>Alumni Assistance</Text>
              <Text style={styles.sectionSubDesc}>
                Official services for alumni credentials, campus visit clearance, and subsidized guest accommodations.
              </Text>
            </View>

            {/* List of Alumni Assistance Service Cards */}
            <View style={styles.cardsList}>
              {ALUMNI_ASSISTANCE_OPTIONS.map((service) => (
                <View key={service.id} style={styles.serviceCardWrapper}>
                  <TouchableOpacity
                    style={styles.serviceCard}
                    activeOpacity={0.8}
                    onPress={() => handleProtectedAction(service)}
                  >
                    <View style={[styles.serviceIconBox, { backgroundColor: service.bg }]}>
                      <Ionicons name={service.icon} size={22} color={service.color} />
                    </View>

                    <View style={styles.serviceTextCol}>
                      <View style={styles.serviceTitleRow}>
                        <Text style={styles.serviceTitle}>{service.title}</Text>
                        <View style={styles.serviceProcessingPill}>
                          <Text style={styles.serviceProcessingText}>
                            {service.processingTime}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.serviceSubtitle} numberOfLines={2}>
                        {service.subtitle}
                      </Text>
                    </View>

                    {/* Right Lock / Chevron Icon */}
                    <View style={styles.serviceRightAction}>
                      {!isLoggedIn ? (
                        <View style={styles.lockBadge}>
                          <Ionicons name="lock-closed" size={13} color="#94A3B8" />
                        </View>
                      ) : (
                        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                      )}
                    </View>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* HELPDESK INFO CARD */}
            <View style={styles.assistanceHelpdeskCard}>
              <View style={styles.helpdeskHeaderRow}>
                <Ionicons name="headset" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
                <Text style={styles.helpdeskHeading}>Need Direct Campus Assistance?</Text>
              </View>
              <Text style={styles.helpdeskSub}>
                For urgent transcript dispatch, guest house room availability, or special campus access permissions:
              </Text>

              <View style={styles.helpdeskContactsRow}>
                <View style={styles.contactItem}>
                  <Ionicons name="call" size={14} color="#059669" style={{ marginRight: 6 }} />
                  <Text style={styles.contactItemText}>{UNIVERSITY_INFO.helpline}</Text>
                </View>
                <View style={styles.contactItem}>
                  <Ionicons name="mail" size={14} color="#0284C7" style={{ marginRight: 6 }} />
                  <Text style={styles.contactItemText}>{UNIVERSITY_INFO.email}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 4. FULL PORTAL NAVIGATION DRAWER (All 18 Links from screenshot) */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.drawerContainer, { paddingTop: insets.top + 10 }]}>
            {/* Drawer Top Profile */}
            <View style={styles.drawerHeader}>
              <View style={styles.drawerAvatarBox}>
                <Text style={styles.drawerInitials}>
                  {user?.name
                    ? user.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                    : 'AL'}
                </Text>
              </View>
              <View style={styles.drawerUserCol}>
                <Text style={styles.drawerUserName}>{user?.name || 'Alumni Member'}</Text>
                <Text style={styles.drawerUserEmail} numberOfLines={1}>
                  {user?.email || 'alumniuuhf@gmail.com'}
                </Text>
                <View style={styles.drawerVerifiedBadge}>
                  <Text style={styles.drawerVerifiedText}>✓ LIFE ALUMNI PASS</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeDrawerBtn}
                onPress={() => setMenuVisible(false)}
              >
                <Ionicons name="close" size={22} color="#071D3F" />
              </TouchableOpacity>
            </View>

            {/* Menu Links */}
            <ScrollView style={styles.drawerLinksScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.drawerSectionLabel}>PORTAL DIRECTORY</Text>

              {SIDEBAR_ITEMS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.drawerItemRow}
                  activeOpacity={0.7}
                  onPress={() => {
                    setMenuVisible(false);
                    if (item.id === 'my-event') {
                      setTimeout(() => setEventModalVisible(true), 250);
                      return;
                    }
                    if (item.id === 'batchmates') {
                      if (!isLoggedIn) {
                        Alert.alert(
                          'Login Required',
                          'Please sign in to your account to view your batchmates.',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Log In', onPress: () => router.push('/login') },
                          ]
                        );
                        return;
                      }
                      router.push({
                        pathname: '/all-batchmates',
                        params: { batchYear: user?.batch || '2022' },
                      });
                      return;
                    }
                    if (item.id === 'opportunities') {
                      if (!isLoggedIn) {
                        Alert.alert(
                          'Login Required',
                          'Please sign in to your account to view opportunities.',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Log In', onPress: () => router.push('/login') },
                          ]
                        );
                        return;
                      }
                      router.push('/share-opportunities');
                      return;
                    }
                    if (item.route) {
                      router.push(item.route);
                    } else {
                      Alert.alert(item.label, `${item.label} module is active.`);
                    }
                  }}
                >
                  <View style={styles.drawerItemLeft}>
                    <Ionicons name={item.icon} size={19} color="#0B3B82" style={{ marginRight: 12 }} />
                    <Text style={styles.drawerItemText}>{item.label}</Text>
                  </View>
                  {item.badge ? (
                    <View style={styles.drawerItemBadge}>
                      <Text style={styles.drawerItemBadgeText}>{item.badge}</Text>
                    </View>
                  ) : (
                    <Ionicons name="chevron-forward" size={14} color="#CBD5E1" />
                  )}
                </TouchableOpacity>
              ))}

              {/* Logout Button */}
              <TouchableOpacity
                style={styles.drawerLogoutBtn}
                activeOpacity={0.8}
                onPress={() => {
                  setMenuVisible(false);
                  handleLogout();
                }}
              >
                <Ionicons name="log-out-outline" size={20} color="#DC2626" style={{ marginRight: 10 }} />
                <Text style={styles.drawerLogoutText}>Sign Out of Portal</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 5. MY EVENT COMMAND CENTER MODAL */}
      <MyEventModal
        visible={eventModalVisible}
        onClose={() => setEventModalVisible(false)}
        onSelectAllEvents={() => router.push('/(tabs)/events')}
        onSelectMyEvents={() => router.push('/(tabs)/events')}
        onSelectMyTickets={() =>
          Alert.alert('My Tickets', 'You have 1 active alumni ticket for "Campus Reunion 2026".')
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },

  /* 2. USER CARD */
  userCardSection: {
    marginBottom: SPACING.md,
  },
  guestCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.medium,
  },
  guestAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  guestAvatarBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  guestStatusInfo: {
    flex: 1,
  },
  guestBadgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(247, 213, 139, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: RADIUS.full,
    marginBottom: 4,
  },
  guestBadgePillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },
  guestTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  guestSub: {
    fontSize: 11.5,
    color: '#DCE7F5',
  },
  guestNoticeText: {
    fontSize: 12,
    lineHeight: 17,
    color: '#CBD5E1',
    marginBottom: 16,
  },
  guestActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  signInBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7D58B',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  signInBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  registerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  registerBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  guestQuickLinksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
  },
  guestQuickLinkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  guestQuickLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* LOGGED IN CARD */
  loggedInCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.4)',
    ...SHADOWS.medium,
  },
  loggedInHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  loggedInAvatarBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#F7D58B',
  },
  loggedInInitials: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  loggedInMainInfo: {
    flex: 1,
  },
  verifiedLifeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.4)',
    marginBottom: 4,
  },
  verifiedLifeBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },
  loggedInName: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  loggedInEmail: {
    fontSize: 11.5,
    color: '#94A3B8',
  },
  loggedInDetailsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  detailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  detailChipText: {
    fontSize: 10.5,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  loggedInFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
    paddingTop: 10,
  },
  membershipIdText: {
    fontSize: 10.5,
    color: '#34D399',
    fontWeight: '700',
  },
  signOutSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signOutSmallBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
  },

  /* 3. DUAL SUB-TABS SELECTOR */
  dualTabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  dualTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    position: 'relative',
  },
  dualTabBtnActive: {
    backgroundColor: '#F8FAFC',
  },
  dualTabBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748B',
  },
  dualTabBtnTextActive: {
    color: '#0B3B82',
    fontWeight: '800',
  },
  tabBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: '15%',
    right: '15%',
    height: 3,
    backgroundColor: '#0B3B82',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },

  /* TAB CONTENT SECTION */
  tabContentSection: {
    marginBottom: SPACING.lg,
  },
  sectionHeaderBlock: {
    marginBottom: 12,
  },
  sectionBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  sectionBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.5,
  },
  sectionMainTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  sectionSubDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: '#64748B',
  },

  /* CARDS LIST */
  cardsList: {
    gap: 10,
    marginBottom: SPACING.md,
  },
  serviceCardWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
  },
  serviceIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  serviceTextCol: {
    flex: 1,
    marginRight: 8,
  },
  serviceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    flexWrap: 'wrap',
    gap: 6,
  },
  serviceTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
  },
  serviceProcessingPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  serviceProcessingText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#0284C7',
  },
  serviceSubtitle: {
    fontSize: 11.5,
    lineHeight: 16,
    color: '#64748B',
  },
  serviceRightAction: {
    paddingLeft: 4,
  },
  lockBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* SUB-OPPORTUNITIES */
  subOpportunitiesContainer: {
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
    padding: 12,
    paddingTop: 10,
  },
  subOpportunitiesHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 8,
    paddingLeft: 4,
  },
  subOpportunityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  subOpportunityIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  subOpportunityTextCol: {
    flex: 1,
    marginRight: 8,
  },
  subOpportunityTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#071D3F',
    marginBottom: 1,
  },
  subOpportunityDesc: {
    fontSize: 10.5,
    color: '#64748B',
  },

  /* HELPDESK INFO CARD */
  assistanceHelpdeskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  helpdeskHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  helpdeskHeading: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  helpdeskSub: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 10,
  },
  helpdeskContactsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  contactItemText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#071D3F',
  },

  /* OPEN DIRECTORY BAR INSIDE USER CARD */
  openDirectoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7D58B',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    marginTop: 12,
    marginBottom: 6,
    ...SHADOWS.small,
  },
  openDirectoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  openDirectoryText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  openDirectoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(7, 29, 63, 0.1)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  openDirectoryBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#071D3F',
    marginRight: 2,
  },

  /* MODAL DRAWER */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.65)',
  },
  drawerContainer: {
    width: '82%',
    maxWidth: 320,
    height: '100%',
    backgroundColor: '#FFFFFF',
    ...SHADOWS.large,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  drawerAvatarBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  drawerInitials: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F7D58B',
  },
  drawerUserCol: {
    flex: 1,
  },
  drawerUserName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
  },
  drawerUserEmail: {
    fontSize: 10.5,
    color: '#64748B',
    marginBottom: 3,
  },
  drawerVerifiedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  drawerVerifiedText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#059669',
  },
  closeDrawerBtn: {
    padding: 6,
  },
  drawerLinksScroll: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  drawerSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  drawerItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  drawerItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerItemText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  drawerItemBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  drawerItemBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
  },
  drawerLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 30,
    paddingVertical: 11,
    paddingHorizontal: 12,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
  },
  drawerLogoutText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#DC2626',
  },
});
