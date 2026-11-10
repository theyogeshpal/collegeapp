import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Alert,
  Image,
  Linking,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 4 Verticals matching Web Screenshot 2 (media_1794223233822_2331c26a.png)
const VERTICALS = [
  {
    id: 'infra',
    title: 'Infrastructure',
    image: require('../../assets/images/campus_ranichauri.jpg'),
    desc: 'Campus buildings, climate stations, research laboratories, and modern polyhouses across Bharsar & Ranichauri.',
  },
  {
    id: 'rd',
    title: 'R&D',
    image: require('../../assets/images/news/news1_niftem.jpg'),
    desc: 'Himalayan agriculture biotechnology, high-altitude pomology, and indigenous seed bank preservation.',
  },
  {
    id: 'green',
    title: 'Green Initiatives',
    image: require('../../assets/images/campus_orchards.jpg'),
    desc: 'Garhwal watershed rejuvenation, massive afforestation drives, and organic hill farming standardizations.',
  },
  {
    id: 'grants',
    title: 'Students Grants',
    isBadge: true,
    desc: 'Merit-cum-means financial aid, rural youth endowments, and girls higher education research fellowships.',
  },
];

export default function CSRScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleDial = (tel = '01348-297808') => {
    Linking.openURL(`tel:${tel}`).catch(() => {
      Alert.alert('Phone Helpline', `Please dial: ${tel}`);
    });
  };

  const handleEmail = (email = 'alumniuuhf@gmail.com') => {
    Linking.openURL(`mailto:${email}?subject=CSR%20Partnership%20Enquiry%20-%20VCSG%20UUHF`).catch(() => {
      Alert.alert('Official Email', `Please email: ${email}`);
    });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: 'VCSG UUHF Corporate Social Responsibility (CSR)',
        message:
          'Partner with Veer Chandra Singh Garhwali Uttarakhand University of Horticulture & Forestry (UUHF) under CSR (Schedule VII / 80G tax benefit).\n\nHelpline: 01348-297808 | Email: csr.df@uuhf.ac.in',
      });
    } catch {
      // Ignored
    }
  };

  return (
    <View style={styles.root}>
      {/* Top Navbar */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Corporate Social Responsibility</Text>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.7}>
          <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================
            1. HERO SECTION (1:1 Web Screenshot 2)
            ======================================================== */}
        <LinearGradient
          colors={['#071D3F', '#0B3B82', '#144B9B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          {/* Breadcrumbs & Badge */}
          <View style={styles.heroTopMeta}>
            <View style={styles.breadcrumbChip}>
              <Ionicons name="home-outline" size={11} color="#94A3B8" />
              <Text style={styles.breadcrumbChipText}>Home / More / CSR</Text>
            </View>

            <View style={styles.badgePill}>
              <Ionicons name="leaf" size={11} color="#34D399" />
              <Text style={styles.badgePillText}>VCSG UUHF • SUSTAINABLE DEVELOPMENT</Text>
            </View>
          </View>

          {/* Main Headline */}
          <Text style={styles.heroMainTitle}>Community.</Text>
          <Text style={styles.heroSubTitle}>Responsibility. Impact.</Text>

          <Text style={styles.heroDesc}>
            Fostering high-altitude agricultural innovation, rural hill community upliftment,
            environmental sustainability, and educational excellence across Uttarakhand.
          </Text>

          {/* Planetary Orbital Graphic Mockup */}
          <View style={styles.orbitContainer}>
            <View style={styles.orbitCircleOuter}>
              <View style={styles.orbitNode1}>
                <Text style={styles.nodeText}>Education</Text>
              </View>
              <View style={styles.orbitNode2}>
                <Text style={styles.nodeText}>Environment</Text>
              </View>
              <View style={styles.orbitNode3}>
                <Text style={styles.nodeText}>Hill Ecology</Text>
              </View>
              <View style={styles.orbitNode4}>
                <Text style={styles.nodeText}>Sustainability</Text>
              </View>
              <View style={styles.orbitNode5}>
                <Text style={styles.nodeText}>Rural Uplift</Text>
              </View>

              {/* Center Green Core */}
              <View style={styles.orbitCenterCore}>
                <Ionicons name="earth" size={20} color="#FFFFFF" />
                <Text style={styles.centerCoreText}>CSR & PARTNERS</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* ========================================================
            2. MAIN CSR PANORAMA & INTRODUCTION CARD
            ======================================================== */}
        <View style={styles.mainIntroCard}>
          {/* Mountain Panoramic Image */}
          <View style={styles.panoramaWrap}>
            <Image
              source={require('../../assets/images/campus_ranichauri.jpg')}
              style={styles.panoramaImg}
              resizeMode="cover"
            />
          </View>

          <View style={styles.introContent}>
            <Text style={styles.introHeading}>CORPORATE SOCIAL RESPONSIBILITY (CSR)</Text>
            <Text style={styles.introBody}>
              VCSG UUHF Himalayan Education Center/Alumni Association invites partnerships with
              organizations and individuals interested in investing in the Institute's mission.
              Your generous contributions would go a long way towards supporting our mission to
              foster innovative research and education initiatives that benefit society. We invite
              you to get in touch with us to identify and explore causes and projects that would
              benefit most from your support.
            </Text>
            <Text style={[styles.introBody, { marginTop: 10 }]}>
              All contributions will be acknowledged appropriately and the necessary receipts and
              documents for tax purposes will be sent to the contributors within the deadlines for
              tax purposes as required. Periodic reports will also be sent to the contributors as
              required.
            </Text>
          </View>
        </View>

        {/* ========================================================
            3. TWO SUB-CARDS (Projects & CSR Funding)
            ======================================================== */}
        <View style={styles.subCardsRow}>
          {/* Card 1: Projects */}
          <View style={styles.subCard}>
            <View style={styles.subCardHeader}>
              <View style={[styles.subCardIconWrap, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="leaf" size={18} color="#059669" />
              </View>
              <Text style={styles.subCardTitle}>Projects</Text>
            </View>
            <Text style={styles.subCardText}>
              The Institute has identified several areas and projects that could benefit greatly
              from corporate, alumni and philanthropic support. Many of these projects fall under
              the Corporate Social Responsibility categories listed in the CSR Rules 2014 (Schedule
              VII).
            </Text>
          </View>

          {/* Card 2: CSR Funding */}
          <View style={styles.subCard}>
            <View style={styles.subCardHeader}>
              <View style={[styles.subCardIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="people" size={18} color="#0B3B82" />
              </View>
              <Text style={styles.subCardTitle}>CSR Funding</Text>
            </View>
            <Text style={styles.subCardText}>
              We invite corporates to support projects under Corporate Social Responsibility (CSR
              Rules, 2014). We would be happy to discuss and explore these projects and
              partnerships in detail. VCSG UUHF Himalayan Education Center/Alumni Association will
              take responsibility for preparation and submission of necessary documents required by
              your organization's CSR Committees. Get in touch with us at csr.df@uuhf.ac.in or
              01348-297808.
            </Text>
          </View>
        </View>

        {/* ========================================================
            4. FUND RAISING VERTICALS (AREAS OF SUPPORT)
            ======================================================== */}
        <View style={styles.verticalsSection}>
          <View style={styles.badgeCenterRow}>
            <View style={styles.sectionPillBadge}>
              <Text style={styles.sectionPillBadgeText}>AREAS OF SUPPORT</Text>
            </View>
          </View>

          <Text style={styles.verticalsMainHeading}>Fund Raising Verticals</Text>
          <Text style={styles.verticalsSubHeading}>
            Strategic pillars where CSR contributions create tangible, transformative results for
            education, research, and infrastructure.
          </Text>

          {/* 4 Circular cards */}
          <View style={styles.verticalsGrid}>
            {VERTICALS.map((vert) => (
              <View key={vert.id} style={styles.vertCard}>
                <View style={styles.vertCircleWrap}>
                  {vert.isBadge ? (
                    <View style={styles.grantsCircle}>
                      <Ionicons name="school" size={24} color="#FFFFFF" />
                      <Text style={styles.grantsCircleText}>Students Grants</Text>
                    </View>
                  ) : (
                    <Image source={vert.image} style={styles.vertCircleImg} resizeMode="cover" />
                  )}
                </View>
                <Text style={styles.vertTitle}>{vert.title}</Text>
                <Text style={styles.vertDesc}>{vert.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ========================================================
            5. HOW TO CONTRIBUTE (Cheque/DD & Bank Transfer)
            ======================================================== */}
        <View style={styles.contributeSection}>
          <View style={styles.badgeCenterRow}>
            <View style={styles.sectionPillBadge}>
              <Text style={styles.sectionPillBadgeText}>HOW TO CONTRIBUTE</Text>
            </View>
          </View>

          <Text style={styles.contributeMainHeading}>
            Corporates can contribute in general to VCSG UUHF in one of two ways
          </Text>
          <Text style={styles.contributeSubHeading}>
            Official bank accounts and payment instruments authorized for alumni and CSR contributions.
          </Text>

          {/* Card 1: By Cheque/DD */}
          <View style={styles.channelCard}>
            <View style={styles.channelHeader}>
              <View style={[styles.channelIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="card" size={20} color="#D97706" />
              </View>
              <Text style={styles.channelCardTitle}>By Cheque/DD</Text>
            </View>

            <Text style={styles.channelCardBody}>
              Contributions can be made via cheque/DD with a covering letter/email stating the name
              and details of the project. Cheque/DD can be drawn in the name of "VCSG UUHF Himalayan
              Education Center/Alumni Association" and sent to: CEO, VCSG UUHF Himalayan Education
              Center/Alumni Association, Bharsar - 246123, Pauri, Uttrakhand, India.
            </Text>

            <View style={styles.channelContactRow}>
              <TouchableOpacity
                style={styles.contactItemChip}
                onPress={() => handleDial('01348-297808')}
                activeOpacity={0.7}
              >
                <Ionicons name="call" size={14} color="#0B3B82" />
                <Text style={styles.contactItemChipText}>01348-297808</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.contactItemChip}
                onPress={() => handleEmail('alumniuuhf@gmail.com')}
                activeOpacity={0.7}
              >
                <Ionicons name="mail" size={14} color="#0B3B82" />
                <Text style={styles.contactItemChipText}>alumniuuhf@gmail.com</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Card 2: By Bank transfer */}
          <View style={[styles.channelCard, { marginTop: 14 }]}>
            <View style={styles.channelHeader}>
              <View style={[styles.channelIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="business" size={20} color="#0B3B82" />
              </View>
              <Text style={styles.channelCardTitle}>By Bank transfer</Text>
            </View>

            <Text style={styles.channelCardBody}>
              Please get in touch with us at alumniuuhf@gmail.com for details of VCSG UUHF account
              for Bank transfers as and when appropriate. In the case of Bank transfer, a follow-up
              email stating the purpose, contact details, transaction reference number and any
              other necessary details in order would be required for administrative purposes.
            </Text>

            <View style={styles.channelContactRow}>
              <TouchableOpacity
                style={styles.contactItemChip}
                onPress={() => handleDial('01348-297808')}
                activeOpacity={0.7}
              >
                <Ionicons name="call" size={14} color="#0B3B82" />
                <Text style={styles.contactItemChipText}>01348-297808</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.contactItemChip}
                onPress={() => handleEmail('alumniuuhf@gmail.com')}
                activeOpacity={0.7}
              >
                <Ionicons name="mail" size={14} color="#0B3B82" />
                <Text style={styles.contactItemChipText}>alumniuuhf@gmail.com</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#071D3F',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  shareBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Hero
  heroBanner: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  heroTopMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
    marginBottom: 14,
  },
  breadcrumbChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  breadcrumbChipText: {
    fontSize: 10.5,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    borderWidth: 1,
    borderColor: '#34D399',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#34D399',
    letterSpacing: 0.6,
  },
  heroMainTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 30,
  },
  heroSubTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#F7D58B',
    lineHeight: 28,
    marginBottom: 10,
  },
  heroDesc: {
    fontSize: 12.5,
    color: '#E2E8F0',
    lineHeight: 19,
    marginBottom: 18,
  },

  // Orbit Mockup Graphic
  orbitContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  orbitCircleOuter: {
    width: 260,
    height: 180,
    borderRadius: 90,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  orbitCenterCore: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    borderWidth: 2,
    borderColor: '#34D399',
  },
  centerCoreText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 2,
  },
  orbitNode1: {
    position: 'absolute',
    top: 6,
    backgroundColor: 'rgba(247, 213, 139, 0.25)',
    borderWidth: 1,
    borderColor: '#F7D58B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  orbitNode2: {
    position: 'absolute',
    top: 30,
    left: 8,
    backgroundColor: 'rgba(52, 211, 153, 0.25)',
    borderWidth: 1,
    borderColor: '#34D399',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  orbitNode3: {
    position: 'absolute',
    top: 30,
    right: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    borderWidth: 1,
    borderColor: '#60A5FA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  orbitNode4: {
    position: 'absolute',
    bottom: 12,
    left: 20,
    backgroundColor: 'rgba(168, 85, 247, 0.25)',
    borderWidth: 1,
    borderColor: '#C084FC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  orbitNode5: {
    position: 'absolute',
    bottom: 12,
    right: 20,
    backgroundColor: 'rgba(244, 63, 94, 0.25)',
    borderWidth: 1,
    borderColor: '#FB7185',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  nodeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 2. Panorama Card
  mainIntroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginHorizontal: SPACING.md,
    marginTop: -16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.md,
  },
  panoramaWrap: {
    height: 190,
    width: '100%',
    backgroundColor: '#CBD5E1',
  },
  panoramaImg: {
    width: '100%',
    height: '100%',
  },
  introContent: {
    padding: SPACING.lg,
  },
  introHeading: {
    fontSize: 16,
    fontWeight: '900',
    color: '#071D3F',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  introBody: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 19,
  },

  // 3. Two Sub Cards
  subCardsRow: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    gap: 12,
  },
  subCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.sm,
  },
  subCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  subCardIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
  },
  subCardText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
  },

  // 4. Verticals Section
  verticalsSection: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  badgeCenterRow: {
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionPillBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  sectionPillBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
  },
  verticalsMainHeading: {
    fontSize: 19,
    fontWeight: '900',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 6,
  },
  verticalsSubHeading: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.md,
    maxWidth: '92%',
    alignSelf: 'center',
  },
  verticalsGrid: {
    gap: 12,
  },
  vertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    textAlign: 'center',
    ...SHADOWS.xs,
  },
  vertCircleWrap: {
    width: 74,
    height: 74,
    borderRadius: 37,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  vertCircleImg: {
    width: '100%',
    height: '100%',
  },
  grantsCircle: {
    width: '100%',
    height: '100%',
    backgroundColor: '#65A30D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  grantsCircleText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 2,
  },
  vertTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  vertDesc: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 16,
  },

  // 5. Contribute Section
  contributeSection: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  contributeMainHeading: {
    fontSize: 18,
    fontWeight: '900',
    color: '#071D3F',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 6,
  },
  contributeSubHeading: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: SPACING.md,
  },
  channelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.sm,
  },
  channelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  channelIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
  },
  channelCardBody: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  channelContactRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  contactItemChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  contactItemChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
});
