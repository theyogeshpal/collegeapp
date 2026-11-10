import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  Alert,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { useAuth } from '../context/AuthContext';
import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_SUB_PAGES,
  MEMBERSHIP_PAGE_DATA,
  ALUMNI_GROUPS_DATA,
  BATCHMATES_PAGE_DATA,
  COUNCIL_BODIES,
  MANAGEMENT_COLLEGES_DATA,
} from '../constants/communityData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CommunityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // Active sub-page among the 6 sub-pages
  // Default: 'get-membership'
  const initialPage = params?.page || 'get-membership';
  const [activePageId, setActivePageId] = useState(initialPage);
  const { isLoggedIn, user } = useAuth();
  const [batchSearchQuery, setBatchSearchQuery] = useState('');

  // Council body filter for management pages (defaults to 'life-member' to match web screenshot)
  const [selectedCouncilBody, setSelectedCouncilBody] = useState('life-member');

  // Find active subpage object
  const activeSubPage =
    COMMUNITY_SUB_PAGES.find((p) => p.id === activePageId) || COMMUNITY_SUB_PAGES[0];

  const handleApplyMembership = () => {
    // Redirect directly to login screen as requested
    router.push('/login');
  };

  const handleJoinGroup = async (group) => {
    if (group.link) {
      try {
        const supported = await Linking.canOpenURL(group.link);
        if (supported) {
          await Linking.openURL(group.link);
          return;
        }
      } catch (e) {
        // Fallback to alert
      }
    }
    Alert.alert(group.name, `Connecting to official ${group.name} (${group.membersCount}).`);
  };

  const handleSelectBatch = (batchYear) => {
    if (!isLoggedIn) {
      Alert.alert(
        'Login Required',
        'Please sign in to your account to view batch members and graduation directory.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Log In',
            onPress: () => router.push('/login'),
          },
        ]
      );
      return;
    }

    // Logged in: open the all-batchmates screen for this batch
    router.push({
      pathname: '/all-batchmates',
      params: { batchYear: batchYear || user?.batch || '2022' },
    });
  };

  return (
    <View style={styles.screen}>
      {/* 1. TOP NAVBAR HEADER */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>

        <View style={styles.navBarTitleContainer}>
          <Text style={styles.navBarCategoryBadge}>
            {activeSubPage.categoryId.toUpperCase()}
          </Text>
          <Text style={styles.navBarTitle} numberOfLines={1}>
            {activeSubPage.label}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.homeShortcutButton}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.8}
        >
          <Ionicons name="home-outline" size={18} color="#071D3F" />
        </TouchableOpacity>
      </View>

      {/* 2. THE 6 SUB-PAGES HORIZONTAL TAB SELECTOR */}
      <View style={styles.subPagesBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subPagesScrollContent}
        >
          {COMMUNITY_SUB_PAGES.map((subPage, idx) => {
            const isActive = activePageId === subPage.id;
            return (
              <TouchableOpacity
                key={subPage.id}
                style={[
                  styles.subPagePill,
                  isActive && styles.subPagePillActive,
                ]}
                onPress={() => setActivePageId(subPage.id)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.subPageDot,
                    isActive && styles.subPageDotActive,
                    subPage.categoryId === 'management' && styles.subPageDotManagement,
                  ]}
                />
                <Ionicons
                  name={subPage.icon}
                  size={14}
                  color={isActive ? '#FFFFFF' : '#0B3B82'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.subPagePillText,
                    isActive && styles.subPagePillTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {subPage.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 3. SCROLLABLE CONTENT FOR THE SELECTED SUB-PAGE */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ================================================================
            SUB-PAGE 1: GET MEMBERSHIP (1:1 Web Portal Screenshot Match)
            ================================================================ */}
        {activePageId === 'get-membership' && (
          <>
            {/* HERO BANNER */}
            <LinearGradient
              colors={['#071D3F', '#0B3B82', '#1558B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroSection}
            >
              {/* Breadcrumb & Pill */}
              <View style={styles.heroTopMeta}>
                <View style={styles.breadcrumbRow}>
                  <Ionicons name="home" size={11} color="rgba(255, 255, 255, 0.75)" />
                  <Text style={styles.breadcrumbText}>
                    {MEMBERSHIP_PAGE_DATA.hero.breadcrumb}
                  </Text>
                </View>

                <View style={styles.heroBadgePill}>
                  <Ionicons name="ribbon" size={11} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.heroBadgePillText}>
                    {MEMBERSHIP_PAGE_DATA.hero.badge}
                  </Text>
                </View>
              </View>

              {/* Main Headline */}
              <Text style={styles.heroHeading}>
                {MEMBERSHIP_PAGE_DATA.hero.title}{'\n'}
                <Text style={styles.heroHeadingHighlight}>
                  {MEMBERSHIP_PAGE_DATA.hero.titleHighlight}
                </Text>
              </Text>

              <Text style={styles.heroLead}>
                {MEMBERSHIP_PAGE_DATA.hero.lead}
              </Text>

              {/* Digital Alumni Credential Card (Mirroring Web Hero Graphic) */}
              <View style={styles.digitalCardWrap}>
                <LinearGradient
                  colors={['#06152D', '#0B2447']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.digitalCard}
                >
                  <View style={styles.digitalCardHeader}>
                    <View style={styles.digitalCardLogoRow}>
                      <Ionicons name="shield-checkmark" size={14} color="#F7D58B" style={{ marginRight: 6 }} />
                      <Text style={styles.digitalCardUniName}>
                        {MEMBERSHIP_PAGE_DATA.digitalCard.university}
                      </Text>
                    </View>
                    <View style={styles.digitalOfficialBadge}>
                      <Text style={styles.digitalOfficialBadgeText}>
                        {MEMBERSHIP_PAGE_DATA.digitalCard.badge}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.digitalCardMidRow}>
                    {/* Golden Chip Graphic */}
                    <View style={styles.chipGraphic}>
                      <View style={styles.chipInnerLine} />
                    </View>
                    <Ionicons name="school" size={26} color="#F7D58B" />
                  </View>

                  <View style={styles.digitalCardBody}>
                    <Text style={styles.digitalCardTitle}>
                      {MEMBERSHIP_PAGE_DATA.digitalCard.title}
                    </Text>
                    <Text style={styles.digitalCardSub}>
                      {MEMBERSHIP_PAGE_DATA.digitalCard.subtitle}
                    </Text>
                  </View>

                  <View style={styles.digitalCardFooter}>
                    <Text style={styles.digitalCardStatus}>
                      {MEMBERSHIP_PAGE_DATA.digitalCard.status}
                    </Text>
                    <Text style={styles.digitalCardCampuses}>
                      {MEMBERSHIP_PAGE_DATA.digitalCard.campusNote}
                    </Text>
                  </View>
                </LinearGradient>
              </View>
            </LinearGradient>

            {/* MEMBERSHIP TIERS SECTION */}
            <View style={styles.sectionContainer}>
              <View style={styles.centerHeaderBlock}>
                <View style={styles.tiersPill}>
                  <Text style={styles.tiersPillText}>
                    {MEMBERSHIP_PAGE_DATA.tierSection.pillBadge}
                  </Text>
                </View>

                <Text style={styles.tiersHeading}>
                  {MEMBERSHIP_PAGE_DATA.tierSection.title}
                </Text>

                <Text style={styles.tiersSubtitle}>
                  {MEMBERSHIP_PAGE_DATA.tierSection.subtitle}
                </Text>
              </View>

              {/* MAIN ₹5000.00 LIFE MEMBERSHIP CARD */}
              <View style={styles.lifeMembershipCard}>
                {/* Circular Gold Seal */}
                <View style={styles.sealCircleOuter}>
                  <View style={styles.sealCircleInner}>
                    <Ionicons name="trophy-outline" size={16} color="#B45309" />
                    <Text style={styles.sealCircleText}>
                      {MEMBERSHIP_PAGE_DATA.membershipTier.sealText}
                    </Text>
                  </View>
                </View>

                <Text style={styles.lifeCardTitle}>
                  {MEMBERSHIP_PAGE_DATA.membershipTier.title}
                </Text>

                <Text style={styles.lifeCardPrice}>
                  {MEMBERSHIP_PAGE_DATA.membershipTier.price}
                </Text>

                <Text style={styles.lifeCardPriceNote}>
                  {MEMBERSHIP_PAGE_DATA.membershipTier.priceNote}
                </Text>

                {/* Features List with Green Circular Checkmarks */}
                <View style={styles.lifeFeaturesList}>
                  {MEMBERSHIP_PAGE_DATA.membershipTier.features.map((feat, fIdx) => (
                    <View key={fIdx} style={styles.featureRow}>
                      <View style={styles.greenCheckCircle}>
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      </View>
                      <Text style={styles.featureText}>{feat}</Text>
                    </View>
                  ))}
                </View>

                {/* Solid Blue Button */}
                <TouchableOpacity
                  style={styles.lifeActionBtn}
                  activeOpacity={0.85}
                  onPress={handleApplyMembership}
                >
                  <Text style={styles.lifeActionBtnText}>
                    {MEMBERSHIP_PAGE_DATA.membershipTier.buttonText}
                  </Text>
                  <Ionicons name="arrow-forward" size={15} color="#FFFFFF" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </View>

              {/* 3 VALUE CARDS (01, 02, 03) */}
              <View style={styles.valueCardsGrid}>
                {MEMBERSHIP_PAGE_DATA.valueCards.map((vCard) => (
                  <View key={vCard.num} style={styles.valueCard}>
                    <Text style={styles.valueCardNum}>{vCard.num}</Text>
                    <Text style={styles.valueCardTitle}>{vCard.title}</Text>
                    <Text style={styles.valueCardDesc}>{vCard.desc}</Text>
                  </View>
                ))}
              </View>

              {/* BOTTOM CTA BANNER CARD */}
              <LinearGradient
                colors={['#071D3F', '#0B2447']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.ctaBannerCard}
              >
                <Text style={styles.ctaBannerTitle}>
                  {MEMBERSHIP_PAGE_DATA.ctaBanner.title}
                </Text>
                <Text style={styles.ctaBannerLead}>
                  {MEMBERSHIP_PAGE_DATA.ctaBanner.lead}
                </Text>

                <TouchableOpacity
                  style={styles.ctaBannerGoldBtn}
                  activeOpacity={0.85}
                  onPress={handleApplyMembership}
                >
                  <Text style={styles.ctaBannerGoldBtnText}>
                    {MEMBERSHIP_PAGE_DATA.ctaBanner.buttonText}
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color="#071D3F" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </>
        )}

        {/* ================================================================
            SUB-PAGE 2: JOIN ALUMNI GROUPS (1:1 Web Portal Screenshot Match)
            ================================================================ */}
        {activePageId === 'alumni-groups' && (
          <>
            {/* HERO BANNER WITH CONSTELLATION NETWORK */}
            <LinearGradient
              colors={['#071D3F', '#0B3B82', '#1558B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroSection}
            >
              <View style={styles.heroTopMeta}>
                <View style={styles.breadcrumbRow}>
                  <Ionicons name="home" size={11} color="rgba(255, 255, 255, 0.75)" />
                  <Text style={styles.breadcrumbText}>
                    {ALUMNI_GROUPS_DATA.hero.breadcrumb}
                  </Text>
                </View>

                <View style={styles.heroBadgePill}>
                  <Ionicons name="git-network" size={11} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.heroBadgePillText}>
                    {ALUMNI_GROUPS_DATA.hero.badge}
                  </Text>
                </View>
              </View>

              <Text style={styles.heroHeading}>
                {ALUMNI_GROUPS_DATA.hero.title}
              </Text>

              <Text style={styles.heroLead}>
                {ALUMNI_GROUPS_DATA.hero.lead}
              </Text>

              {/* Constellation / Orbit Network Graphic (Matching Web Screenshot) */}
              <View style={styles.orbitContainer}>
                {/* Center Hub */}
                <View style={styles.orbitCenterHub}>
                  <View style={styles.orbitCenterInner}>
                    <Ionicons name="school" size={20} color="#F7D58B" />
                    <Text style={styles.orbitCenterText}>VCSG</Text>
                  </View>
                </View>

                {/* 4 Orbit Node Pills */}
                <View style={styles.orbitNodesRow}>
                  {ALUMNI_GROUPS_DATA.hero.networkNodes.map((node) => (
                    <View key={node.id} style={styles.orbitNodePill}>
                      <Ionicons
                        name={node.icon}
                        size={12}
                        color={node.color}
                        style={{ marginRight: 5 }}
                      />
                      <Text style={styles.orbitNodeText}>{node.label}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </LinearGradient>

            <View style={styles.sectionContainer}>
              {/* SECTION HEADER BLOCK */}
              <View style={styles.centerHeaderBlock}>
                <View style={styles.tiersPill}>
                  <Text style={styles.tiersPillText}>
                    {ALUMNI_GROUPS_DATA.section.pillBadge}
                  </Text>
                </View>

                <Text style={styles.tiersHeading}>
                  {ALUMNI_GROUPS_DATA.section.title}
                </Text>

                <Text style={styles.tiersSubtitle}>
                  {ALUMNI_GROUPS_DATA.section.subtitle}
                </Text>
              </View>

              {/* OFFICIAL WHATSAPP GROUP CARD (1:1 Web Portal Screenshot) */}
              <View style={styles.officialGroupCard}>
                <View style={styles.groupCardHeader}>
                  <View style={styles.whatsappIconBox}>
                    <Ionicons name="logo-whatsapp" size={32} color="#FFFFFF" />
                  </View>

                  <View style={styles.groupHeaderRight}>
                    <View style={styles.verifiedBadgePill}>
                      <Ionicons name="checkmark-circle" size={12} color="#059669" style={{ marginRight: 4 }} />
                      <Text style={styles.verifiedBadgeText}>
                        {ALUMNI_GROUPS_DATA.officialGroup.badge}
                      </Text>
                    </View>
                    <Text style={styles.officialGroupTitle}>
                      {ALUMNI_GROUPS_DATA.officialGroup.title}
                    </Text>
                  </View>
                </View>

                <Text style={styles.officialGroupDesc}>
                  {ALUMNI_GROUPS_DATA.officialGroup.description}
                </Text>

                <TouchableOpacity
                  style={styles.joinGroupBtn}
                  activeOpacity={0.85}
                  onPress={() => handleJoinGroup(ALUMNI_GROUPS_DATA.officialGroup)}
                >
                  <Text style={styles.joinGroupBtnText}>
                    {ALUMNI_GROUPS_DATA.officialGroup.buttonText}
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color="#059669" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </View>

              {/* 3 GUIDELINE CARDS (Verified Members, Career Opportunities, Mutual Respect) */}
              <View style={styles.guidelinesList}>
                {ALUMNI_GROUPS_DATA.guidelines.map((guide) => (
                  <View key={guide.id} style={styles.guidelineCard}>
                    <View style={[styles.guidelineIconBox, { backgroundColor: guide.iconBg }]}>
                      <Ionicons name={guide.icon} size={20} color={guide.iconColor} />
                    </View>

                    <Text style={styles.guidelineTitle}>{guide.title}</Text>
                    <Text style={styles.guidelineDesc}>{guide.desc}</Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        {/* ================================================================
            SUB-PAGE 3: BATCHMATES (1:1 Web Portal Screenshot Match)
            ================================================================ */}
        {activePageId === 'batchmates' && (
          <>
            <LinearGradient
              colors={['#071D3F', '#0B3B82', '#1558B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroSection}
            >
              <View style={styles.heroTopMeta}>
                <View style={styles.breadcrumbRow}>
                  <Ionicons name="home" size={11} color="rgba(255, 255, 255, 0.75)" />
                  <Text style={styles.breadcrumbText}>
                    {BATCHMATES_PAGE_DATA.hero.breadcrumb}
                  </Text>
                </View>

                <View style={styles.heroBadgePill}>
                  <Ionicons name="school" size={11} color="#F7D58B" style={{ marginRight: 4 }} />
                  <Text style={styles.heroBadgePillText}>
                    {BATCHMATES_PAGE_DATA.hero.badge}
                  </Text>
                </View>
              </View>

              <Text style={styles.heroHeading}>
                {BATCHMATES_PAGE_DATA.hero.title}
              </Text>

              <Text style={styles.heroLead}>
                {BATCHMATES_PAGE_DATA.hero.lead}
              </Text>

              {/* 4 Featured Badges from Web Screenshot */}
              <View style={styles.featuredBadgesRow}>
                {BATCHMATES_PAGE_DATA.hero.featuredBadges?.map((badgeText, idx) => (
                  <View key={idx} style={styles.featuredBadgePill}>
                    <Text style={styles.featuredBadgeText}>{badgeText}</Text>
                  </View>
                ))}
              </View>
            </LinearGradient>

            <View style={styles.sectionContainer}>
              {/* SECTION HEADER BLOCK */}
              <View style={styles.centerHeaderBlock}>
                <View style={styles.tiersPill}>
                  <Text style={styles.tiersPillText}>
                    {BATCHMATES_PAGE_DATA.section.pillBadge}
                  </Text>
                </View>

                <Text style={styles.tiersHeading}>
                  {BATCHMATES_PAGE_DATA.section.title}
                </Text>

                <Text style={styles.tiersSubtitle}>
                  {BATCHMATES_PAGE_DATA.section.subtitle}
                </Text>
              </View>

              {/* BATCH FILTER / SEARCH BAR */}
              <View style={styles.batchSearchBox}>
                <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.batchSearchInput}
                  placeholder={BATCHMATES_PAGE_DATA.section.placeholder}
                  placeholderTextColor="#94A3B8"
                  value={batchSearchQuery}
                  onChangeText={setBatchSearchQuery}
                  keyboardType="default"
                />
                {batchSearchQuery ? (
                  <TouchableOpacity onPress={() => setBatchSearchQuery('')}>
                    <Ionicons name="close-circle" size={16} color="#94A3B8" />
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* BATCHES GRID */}
              <View style={styles.batchesListContainer}>
                {BATCHMATES_PAGE_DATA.batches
                  .filter((b) => {
                    if (!batchSearchQuery.trim()) return true;
                    const q = batchSearchQuery.toLowerCase().trim();
                    return b.year.includes(q) || b.label.toLowerCase().includes(q);
                  })
                  .map((batch) => (
                    <View key={batch.year} style={styles.exactBatchCard}>
                      {/* Top Golden Dashed Ring with Blue Emblem */}
                      <View style={styles.emblemDashedOuterRing}>
                        <View style={styles.emblemBlueCircle}>
                          <Ionicons name="school" size={26} color="#FFFFFF" />
                        </View>
                      </View>

                      {/* Uppercase BATCH OF Label */}
                      <Text style={styles.exactBatchSubLabel}>BATCH OF</Text>

                      {/* Big Bold Year (e.g. 2022) */}
                      <Text style={styles.exactBatchYearText}>{batch.year}</Text>

                      {/* Light Blue Pill Badge with People Icon */}
                      <View style={styles.exactBatchPill}>
                        <Ionicons
                          name="people"
                          size={13}
                          color="#1D4ED8"
                          style={{ marginRight: 5 }}
                        />
                        <Text style={styles.exactBatchPillText}>{batch.count}</Text>
                      </View>

                      {/* Outlined "View Batch ➔" Button */}
                      <TouchableOpacity
                        style={styles.exactViewBatchBtn}
                        activeOpacity={0.8}
                        onPress={() => handleSelectBatch(batch.year)}
                      >
                        <Text style={styles.exactViewBatchBtnText}>View Batch</Text>
                        <Ionicons
                          name="arrow-forward"
                          size={14}
                          color="#0B3B82"
                          style={{ marginLeft: 6 }}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
              </View>
            </View>
          </>
        )}

        {/* ================================================================
            SUB-PAGES 4, 5, 6: COLLEGE MANAGEMENT (Horticulture, Agriculture, Forestry)
            ================================================================ */}
        {['horticulture', 'agriculture', 'forestry'].includes(activePageId) && (
          <>
            {(() => {
              const collegeData =
                MANAGEMENT_COLLEGES_DATA[activePageId] ||
                MANAGEMENT_COLLEGES_DATA.horticulture;
              const members =
                collegeData.membersByBody[selectedCouncilBody] || [];

              return (
                <>
                  {/* Hero Banner for Selected College (Matching Web Screenshot 1:1) */}
                  <LinearGradient
                    colors={['#071D3F', '#0B3B82', '#1558B0']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.heroSection}
                  >
                    <View style={styles.heroTopMeta}>
                      <View style={styles.breadcrumbRow}>
                        <Ionicons name="home" size={11} color="rgba(255, 255, 255, 0.75)" />
                        <Text style={styles.breadcrumbText}>
                          {collegeData.breadcrumb}
                        </Text>
                      </View>

                      {/* College Tag Pill (e.g. 🍃 Horticulture & Allied Sciences) */}
                      <View style={[styles.collegeCategoryTag, { backgroundColor: collegeData.tagBg }]}>
                        <Ionicons name={collegeData.tagIcon} size={11} color={collegeData.tagColor} style={{ marginRight: 4 }} />
                        <Text style={[styles.collegeCategoryTagText, { color: collegeData.tagColor }]}>
                          {collegeData.tagPill}
                        </Text>
                      </View>
                    </View>

                    {/* Yellow Admin Subtitle (⚠️ VCSG UUHF • UNIVERSITY ADMINISTRATION) */}
                    <View style={styles.adminSubtitleRow}>
                      <Ionicons name="shield-checkmark" size={11} color="#F7D58B" style={{ marginRight: 5 }} />
                      <Text style={styles.adminSubtitleText}>
                        {collegeData.adminSubtitle}
                      </Text>
                    </View>

                    <Text style={styles.heroHeading}>
                      {collegeData.hero.title}{'\n'}
                      <Text style={styles.heroHeadingHighlight}>
                        {collegeData.hero.titleHighlight}
                      </Text>
                    </Text>

                    <Text style={styles.heroLead}>
                      {collegeData.hero.lead}
                    </Text>

                    {/* Council Orbit Graphic (Matching Web Screenshot) */}
                    <View style={styles.councilOrbitContainer}>
                      <View style={styles.councilOrbitHub}>
                        <Ionicons name="business" size={18} color="#F7D58B" />
                        <Text style={styles.councilOrbitHubText}>COUNCIL</Text>
                      </View>

                      <View style={styles.councilOrbitPillsRow}>
                        <View style={styles.councilOrbitPill}>
                          <Ionicons name="business" size={10} color="#10B981" style={{ marginRight: 4 }} />
                          <Text style={styles.councilOrbitPillText}>Governing Body</Text>
                        </View>
                        <View style={styles.councilOrbitPill}>
                          <Ionicons name="person" size={10} color="#F59E0B" style={{ marginRight: 4 }} />
                          <Text style={styles.councilOrbitPillText}>Executive Council</Text>
                        </View>
                        <View style={styles.councilOrbitPill}>
                          <Ionicons name="card" size={10} color="#38BDF8" style={{ marginRight: 4 }} />
                          <Text style={styles.councilOrbitPillText}>Life Members</Text>
                        </View>
                        <View style={styles.councilOrbitPill}>
                          <Ionicons name="people" size={10} color="#60A5FA" style={{ marginRight: 4 }} />
                          <Text style={styles.councilOrbitPillText}>General Body</Text>
                        </View>
                      </View>
                    </View>
                  </LinearGradient>

                  <View style={styles.sectionContainer}>
                    {/* COUNCIL BODIES HORIZONTAL FILTER (MATCHING WEB SCREENSHOT 1:1) */}
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.councilScroll}
                      contentContainerStyle={styles.councilScrollContent}
                    >
                      {COUNCIL_BODIES.map((body) => {
                        const isBodyActive = selectedCouncilBody === body.id;
                        return (
                          <TouchableOpacity
                            key={body.id}
                            style={[
                              styles.councilBodyBtn,
                              isBodyActive && styles.councilBodyBtnActive,
                            ]}
                            onPress={() => setSelectedCouncilBody(body.id)}
                            activeOpacity={0.8}
                          >
                            <Ionicons
                              name={body.icon}
                              size={13}
                              color={isBodyActive ? '#F7D58B' : '#0B3B82'}
                              style={{ marginRight: 5 }}
                            />
                            <Text
                              style={[
                                styles.councilBodyBtnText,
                                isBodyActive && styles.councilBodyBtnTextActive,
                              ]}
                            >
                              {body.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>

                    {/* CONTENT: EMPTY STATE OR 1:1 MEMBER CARD FROM SCREENSHOT */}
                    {members.length === 0 ? (
                      <View style={styles.webEmptyStateCard}>
                        <View style={styles.emptyIconCircle}>
                          <Ionicons name="person" size={32} color="#94A3B8" />
                        </View>
                        <Text style={styles.webEmptyStateTitle}>
                          No {COUNCIL_BODIES.find((b) => b.id === selectedCouncilBody)?.label || 'Record'} Records Found
                        </Text>
                        <Text style={styles.webEmptyStateSubtitle}>
                          Directory records for this body are being updated by the university administration.
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.councilMembersGrid}>
                        {members.map((member) => (
                          <View key={member.id} style={styles.exactCouncilCard}>
                            <View style={styles.exactCouncilAvatarWrap}>
                              {member.image ? (
                                <Image
                                  source={member.image}
                                  style={styles.exactCouncilAvatar}
                                  resizeMode="cover"
                                />
                              ) : (
                                <View style={styles.exactCouncilInitialsAvatar}>
                                  <Text style={styles.exactCouncilInitialsText}>
                                    {member.name
                                      .split(' ')
                                      .map((n) => n[0])
                                      .slice(0, 2)
                                      .join('')}
                                  </Text>
                                </View>
                              )}
                            </View>

                            <Text style={styles.exactCouncilName}>{member.name}</Text>
                            <Text style={styles.exactCouncilDesignation}>{member.designation}</Text>

                            {member.batch ? (
                              <View style={styles.exactCouncilBatchPill}>
                                <Ionicons name="school" size={12} color="#1D4ED8" style={{ marginRight: 4 }} />
                                <Text style={styles.exactCouncilBatchText}>{member.batch}</Text>
                              </View>
                            ) : member.department ? (
                              <View style={styles.exactCouncilDeptPill}>
                                <Text style={styles.exactCouncilDeptText} numberOfLines={1}>{member.department}</Text>
                              </View>
                            ) : null}
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </>
              );
            })()}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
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
    flex: 1,
    paddingHorizontal: 8,
  },
  navBarCategoryBadge: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.8,
  },
  navBarTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.2,
  },
  homeShortcutButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* 6 Sub-pages horizontal selector bar */
  subPagesBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 59, 130, 0.1)',
    paddingVertical: 8,
  },
  subPagesScrollContent: {
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  subPagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  subPagePillActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  subPageDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2563EB',
    marginRight: 6,
  },
  subPageDotActive: {
    backgroundColor: '#F7D58B',
  },
  subPageDotManagement: {
    backgroundColor: '#D97706',
  },
  subPagePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  subPagePillTextActive: {
    color: '#FFFFFF',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  /* HERO BANNER */
  heroSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl + 4,
  },
  heroTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  breadcrumbText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  heroBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.4)',
  },
  heroBadgePillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.5,
  },
  heroHeading: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 28,
    marginBottom: 6,
  },
  heroHeadingHighlight: {
    color: '#F7D58B',
  },
  heroLead: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#DCE7F5',
    marginBottom: 14,
  },

  /* DIGITAL CARD IN HERO (1:1 Web Screenshot representation) */
  digitalCardWrap: {
    marginTop: 4,
  },
  digitalCard: {
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.4)',
    ...SHADOWS.medium,
  },
  digitalCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  digitalCardLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  digitalCardUniName: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },
  digitalOfficialBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#F7D58B',
  },
  digitalOfficialBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.5,
  },
  digitalCardMidRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  chipGraphic: {
    width: 32,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#F7D58B',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  chipInnerLine: {
    height: 1,
    backgroundColor: '#B45309',
  },
  digitalCardBody: {
    marginBottom: 12,
  },
  digitalCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  digitalCardSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  digitalCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 8,
  },
  digitalCardStatus: {
    fontSize: 10,
    fontWeight: '700',
    color: '#34D399',
  },
  digitalCardCampuses: {
    fontSize: 10,
    color: '#94A3B8',
  },

  /* SECTION CONTAINER */
  sectionContainer: {
    paddingHorizontal: SPACING.md,
    marginTop: -16,
  },

  /* TIERS HEADER BLOCK */
  centerHeaderBlock: {
    alignItems: 'center',
    marginBottom: 16,
    paddingTop: 10,
  },
  tiersPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    marginBottom: 8,
  },
  tiersPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.8,
  },
  tiersHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 6,
  },
  tiersSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 10,
  },

  /* MAIN LIFE MEMBERSHIP CARD (1:1 from Screenshot) */
  lifeMembershipCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#F7D58B',
    ...SHADOWS.medium,
    marginBottom: SPACING.lg,
  },
  sealCircleOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  sealCircleInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealCircleText: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#B45309',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  lifeCardTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 6,
  },
  lifeCardPrice: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0B3B82',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  lifeCardPriceNote: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 16,
  },
  lifeFeaturesList: {
    width: '100%',
    gap: 10,
    marginBottom: 18,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 14,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greenCheckCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  featureText: {
    flex: 1,
    fontSize: 12.5,
    color: '#1E293B',
    fontWeight: '500',
  },
  lifeActionBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    ...SHADOWS.small,
  },
  lifeActionBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* 3 VALUE CARDS */
  valueCardsGrid: {
    gap: 10,
    marginBottom: SPACING.lg,
  },
  valueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  valueCardNum: {
    fontSize: 22,
    fontWeight: '900',
    color: '#D97706',
    marginBottom: 4,
  },
  valueCardTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  valueCardDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: '#475569',
  },

  /* BOTTOM CTA BANNER */
  ctaBannerCard: {
    borderRadius: RADIUS.md,
    padding: 16,
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  ctaBannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  ctaBannerLead: {
    fontSize: 11.5,
    lineHeight: 16,
    color: '#DCE7F5',
    marginBottom: 12,
  },
  ctaBannerGoldBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7D58B',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
  },
  ctaBannerGoldBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#071D3F',
  },

  /* CONSTELLATION ORBIT NETWORK */
  orbitContainer: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 4,
    paddingVertical: 10,
  },
  orbitCenterHub: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(11, 36, 71, 0.9)',
    borderWidth: 2,
    borderColor: '#F7D58B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...SHADOWS.medium,
  },
  orbitCenterInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitCenterText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#F7D58B',
    marginTop: 2,
    letterSpacing: 0.8,
  },
  orbitNodesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  orbitNodePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 21, 45, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  orbitNodeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* OFFICIAL WHATSAPP COMMUNITY CARD */
  officialGroupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.lg,
    ...SHADOWS.medium,
  },
  groupCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  whatsappIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    ...SHADOWS.small,
  },
  groupHeaderRight: {
    flex: 1,
  },
  verifiedBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: 4,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  officialGroupTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
  },
  officialGroupDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#475569',
    marginBottom: 16,
  },
  joinGroupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  joinGroupBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#059669',
  },

  /* 3 GUIDELINE CARDS */
  guidelinesList: {
    gap: 12,
    marginBottom: SPACING.lg,
  },
  guidelineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  guidelineIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  guidelineTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  guidelineDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: '#64748B',
  },

  /* EXACT BATCH CARD (1:1 Screenshot Match - 2 Cards per Row) */
  batchesListContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    paddingTop: 8,
  },
  exactBatchCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  emblemDashedOuterRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: '#D97706',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emblemBlueCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  exactBatchSubLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  exactBatchYearText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#071D3F',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  exactBatchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 12,
  },
  exactBatchPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  exactViewBatchBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#0B3B82',
    paddingVertical: 8,
    borderRadius: 8,
  },
  exactViewBatchBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0B3B82',
  },

  /* BATCHMATES FEATURED BADGES & SEARCH */
  featuredBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  featuredBadgePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  featuredBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.5,
  },
  batchSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  batchSearchInput: {
    flex: 1,
    fontSize: 13,
    color: '#071D3F',
    padding: 0,
  },

  /* COUNCIL HORIZONTAL SCROLLER */
  councilScroll: {
    marginBottom: 14,
    paddingTop: 8,
  },
  councilScrollContent: {
    gap: 6,
  },
  councilBodyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  councilBodyBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  councilBodyBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  councilBodyBtnTextActive: {
    color: '#FFFFFF',
  },

  /* COLLEGE HEADER TAGS & ORBIT */
  collegeCategoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  collegeCategoryTagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  adminSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  adminSubtitleText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.8,
  },
  councilOrbitContainer: {
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 8,
  },
  councilOrbitHub: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(11, 36, 71, 0.95)',
    borderWidth: 2,
    borderColor: '#F7D58B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    ...SHADOWS.small,
  },
  councilOrbitHubText: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#F7D58B',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  councilOrbitPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  councilOrbitPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 21, 45, 0.75)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  councilOrbitPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* EMPTY STATE MATCHING WEB SCREENSHOT 1:1 */
  webEmptyStateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  webEmptyStateTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 6,
  },
  webEmptyStateSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: '#64748B',
    textAlign: 'center',
    maxWidth: 290,
  },

  /* COUNCIL MEMBERS 1:1 CARD (Matching Screenshot - 2 Cards per Row) */
  councilMembersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    paddingTop: 8,
  },
  exactCouncilCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  exactCouncilAvatarWrap: {
    width: 62,
    height: 62,
    borderRadius: 31,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exactCouncilAvatar: {
    width: '100%',
    height: '100%',
  },
  exactCouncilInitialsAvatar: {
    width: '100%',
    height: '100%',
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exactCouncilInitialsText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  exactCouncilName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 2,
  },
  exactCouncilDesignation: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 8,
  },
  exactCouncilBatchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  exactCouncilBatchText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  exactCouncilDeptPill: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  exactCouncilDeptText: {
    fontSize: 9.5,
    color: '#475569',
    textAlign: 'center',
  },
});
