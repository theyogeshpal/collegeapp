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
  KeyboardAvoidingView,
  Platform,
  Linking,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SOCIAL_CHANNELS = [
  {
    id: 'instagram',
    title: 'Instagram',
    subtitle: 'Photos, reels & campus life',
    icon: 'logo-instagram',
    color: '#E1306C',
    bg: '#FDF2F8',
    url: 'https://instagram.com/uuhf_official',
  },
  {
    id: 'linkedin',
    title: 'LinkedIn',
    subtitle: 'Alumni & career network',
    icon: 'logo-linkedin',
    color: '#0A66C2',
    bg: '#EFF6FF',
    url: 'https://linkedin.com/school/uuhf',
  },
  {
    id: 'youtube',
    title: 'YouTube',
    subtitle: 'Convocations & webinars',
    icon: 'logo-youtube',
    color: '#FF0000',
    bg: '#FEF2F2',
    url: 'https://youtube.com/@uuhfofficial',
  },
  {
    id: 'twitter',
    title: 'X / Twitter',
    subtitle: 'Official news & notices',
    icon: 'logo-twitter',
    color: '#0F172A',
    bg: '#F1F5F9',
    url: 'https://twitter.com/vcsguuhf',
  },
  {
    id: 'facebook',
    title: 'Facebook',
    subtitle: 'Reunions & campus memories',
    icon: 'logo-facebook',
    color: '#1877F2',
    bg: '#EFF6FF',
    url: 'https://facebook.com/uuhf.official',
  },
  {
    id: 'website',
    title: 'University Website',
    subtitle: 'vcsguuhf.ac.in',
    icon: 'globe-outline',
    color: '#059669',
    bg: '#ECFDF5',
    url: 'https://vcsguuhf.ac.in',
  },
];

export default function ContactUsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [authorized, setAuthorized] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Phone and Email dialers
  const handleDial = (telNumber = '01348-297808') => {
    Linking.openURL(`tel:${telNumber}`).catch(() => {
      Alert.alert('Helpline', `Please call directly: ${telNumber}`);
    });
  };

  const handleEmail = (emailAddr = 'alumniuuhf@gmail.com') => {
    Linking.openURL(`mailto:${emailAddr}?subject=Alumni%20Portal%20Enquiry%20-%20VCSG%20UUHF`).catch(() => {
      Alert.alert('Email', `Please email directly: ${emailAddr}`);
    });
  };

  const handleOpenMap = () => {
    const mapUrl = Platform.select({
      ios: 'maps:0,0?q=Veer+Chandra+Singh+Garhwali+Uttarakhand+University+of+Horticulture+and+Forestry+Bharsar',
      android: 'geo:0,0?q=Veer+Chandra+Singh+Garhwali+Uttarakhand+University+of+Horticulture+and+Forestry+Bharsar',
      default: 'https://maps.google.com/?q=Veer+Chandra+Singh+Garhwali+Uttarakhand+University+of+Horticulture+and+Forestry+Bharsar',
    });

    Linking.openURL(mapUrl).catch(() => {
      Linking.openURL(
        'https://www.google.com/maps/search/?api=1&query=Veer+Chandra+Singh+Garhwali+Uttarakhand+University+of+Horticulture+and+Forestry+Bharsar'
      );
    });
  };

  const handleOpenLink = (url) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Web Link', `Opening: ${url}`);
    });
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please provide a valid email address.');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Required Field', 'Please write your message or enquiry.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      Alert.alert(
        'Message Dispatched Successfully!',
        `Thank you ${name}.\n\nYour message has been delivered to the VCSG UUHF Alumni Administrative Cell. Our team will get back to you at ${email} promptly.`,
        [
          {
            text: 'OK',
            onPress: () => {
              setMessage('');
            },
          },
        ]
      );
    }, 600);
  };

  return (
    <View style={styles.root}>
      {/* Top Bar with Back Button */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Contact Us</Text>
        <TouchableOpacity
          style={styles.topBarActionBtn}
          onPress={handleOpenMap}
          activeOpacity={0.7}
        >
          <Ionicons name="map-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 40 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ========================================================
              1. HERO BANNER (1:1 Web Portal Screenshot)
              ======================================================== */}
          <LinearGradient
            colors={['#071D3F', '#0B3B82', '#144B9B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBanner}
          >
            {/* GET IN TOUCH BADGE */}
            <View style={styles.heroPillBadge}>
              <Ionicons name="location-outline" size={13} color="#F7D58B" />
              <Text style={styles.heroPillText}>GET IN TOUCH</Text>
            </View>

            <Text style={styles.heroTitle}>Contact VCSG UUHF Alumni</Text>
            <Text style={styles.heroSubtitle}>
              We're here to connect, support, and strengthen the lifelong relationship between our
              university and alumni community.
            </Text>

            {/* Breadcrumb */}
            <View style={styles.breadcrumbRow}>
              <TouchableOpacity onPress={() => router.push('/(tabs)')}>
                <Text style={styles.breadcrumbLink}>Home</Text>
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={12} color="#94A3B8" />
              <Text style={styles.breadcrumbActive}>Contact Us</Text>
            </View>
          </LinearGradient>

          {/* ========================================================
              2. TOP 4 QUICK INFO CARDS (1:1 Web Portal Screenshot)
              ======================================================== */}
          <View style={styles.infoCardsGrid}>
            {/* Card 1: Visit Us */}
            <View style={styles.infoCard}>
              <View style={[styles.infoIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="business-outline" size={20} color="#0B3B82" />
              </View>
              <Text style={styles.infoCardTitle}>Visit Us</Text>
              <Text style={styles.infoCardDesc}>
                Bharsar, Pauri Garhwal (Uttarakhand), India
              </Text>
              <TouchableOpacity
                style={styles.infoCardActionRow}
                onPress={handleOpenMap}
                activeOpacity={0.7}
              >
                <Text style={styles.infoCardActionText}>View on Map</Text>
                <Ionicons name="open-outline" size={13} color="#0B3B82" />
              </TouchableOpacity>
            </View>

            {/* Card 2: Call Us */}
            <View style={styles.infoCard}>
              <View style={[styles.infoIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="call-outline" size={20} color="#0B3B82" />
              </View>
              <Text style={styles.infoCardTitle}>Call Us</Text>
              <Text style={styles.infoCardDesc}>
                Administrative Office & Helpline assistance for alumni and students.
              </Text>
              <TouchableOpacity
                style={styles.infoCardActionRow}
                onPress={() => handleDial('01348-297808')}
                activeOpacity={0.7}
              >
                <Text style={styles.infoCardActionText}>01348-297808</Text>
                <Ionicons name="call" size={12} color="#0B3B82" />
              </TouchableOpacity>
            </View>

            {/* Card 3: Email Us */}
            <View style={styles.infoCard}>
              <View style={[styles.infoIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="mail-outline" size={20} color="#0B3B82" />
              </View>
              <Text style={styles.infoCardTitle}>Email Us</Text>
              <Text style={styles.infoCardDesc}>
                Send your enquiries, transcripts requests, and collaboration ideas.
              </Text>
              <TouchableOpacity
                style={styles.infoCardActionRow}
                onPress={() => handleEmail('alumniuuhf@gmail.com')}
                activeOpacity={0.7}
              >
                <Text style={styles.infoCardActionText} numberOfLines={1}>
                  alumniuuhf@gmail.com
                </Text>
                <Ionicons name="mail" size={12} color="#0B3B82" />
              </TouchableOpacity>
            </View>

            {/* Card 4: Office Hours */}
            <View style={styles.infoCard}>
              <View style={[styles.infoIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="time-outline" size={20} color="#0B3B82" />
              </View>
              <Text style={styles.infoCardTitle}>Office Hours</Text>
              <Text style={styles.infoCardDesc}>
                Monday – Saturday: 10:00 AM – 05:00 PM (IST)
                {'\n'}Closed on Sundays & University Holidays
              </Text>
              <View style={styles.infoCardBadge}>
                <Text style={styles.infoCardBadgeText}>Official Working Days 🗓️</Text>
              </View>
            </View>
          </View>

          {/* ========================================================
              3. DIRECT MESSAGE FORM CARD (1:1 Web Portal Screenshot)
              ======================================================== */}
          <View style={styles.formCard}>
            <View style={styles.formPillBadge}>
              <Ionicons name="mail-unread-outline" size={13} color="#0B3B82" />
              <Text style={styles.formPillText}>DIRECT MESSAGE</Text>
            </View>

            <Text style={styles.formTitle}>Send Us a Message</Text>
            <Text style={styles.formSubtitle}>
              Have a question, suggestion, or alumni-related enquiry? Send us a message and our team
              will get back to you promptly.
            </Text>

            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                YOUR FULL NAME <Text style={styles.reqStar}>*</Text>
              </Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g., Dr. Rajesh Kumar"
                  placeholderTextColor="#94A3B8"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            {/* Email Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                YOUR EMAIL ADDRESS <Text style={styles.reqStar}>*</Text>
              </Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g., rajesh.alumni@example.com"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            {/* Message */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                YOUR MESSAGE <Text style={styles.reqStar}>*</Text>
              </Text>
              <View style={[styles.inputWrap, styles.textAreaWrap]}>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Write your message, feedback, or enquiry here..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={message}
                  onChangeText={setMessage}
                />
              </View>
            </View>

            {/* Consent / Authorization Checkbox */}
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setAuthorized(!authorized)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkboxBox, authorized && styles.checkboxBoxActive]}>
                {authorized && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
              </View>
              <Text style={styles.checkboxText}>
                I authorize Veer Chandra Singh Garhwali Uttarakhand University of Horticulture &
                Forestry to contact me with updates and notifications via Email, SMS, WhatsApp and
                Call. This will override the registry on DND / NDNC.
              </Text>
            </TouchableOpacity>

            {/* Send Message CTA */}
            <TouchableOpacity
              style={[styles.sendBtn, submitting && styles.sendBtnDisabled]}
              onPress={handleSubmit}
              activeOpacity={0.8}
              disabled={submitting}
            >
              <Text style={styles.sendBtnText}>
                {submitting ? 'Transmitting Message...' : 'Send Message'}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* ========================================================
              4. "LET'S STAY CONNECTED" CARD (1:1 Web Portal Screenshot)
              ======================================================== */}
          <View style={styles.navyConnectCard}>
            <View style={styles.navyPillBadge}>
              <Ionicons name="leaf" size={13} color="#F7D58B" />
              <Text style={styles.navyPillText}>ALUMNI NETWORK</Text>
            </View>

            <Text style={styles.navyTitle}>Let's Stay Connected</Text>
            <Text style={styles.navySubtitle}>
              Whether you're an alumnus, student, faculty member, partner, or visitor, we'd love to
              hear from you.
            </Text>

            {/* Bordered Contact Boxes */}
            <View style={styles.navyBoxList}>
              {/* Headquarters */}
              <View style={styles.navyInfoBox}>
                <View style={styles.navyIconCircle}>
                  <Ionicons name="location" size={16} color="#F7D58B" />
                </View>
                <View style={styles.navyInfoCol}>
                  <Text style={styles.navyBoxLabel}>MAIN CAMPUS HEADQUARTERS</Text>
                  <Text style={styles.navyBoxVal}>
                    Bharsar, Pauri Garhwal (Uttarakhand), India
                  </Text>
                </View>
              </View>

              {/* Helpline */}
              <TouchableOpacity
                style={styles.navyInfoBox}
                onPress={() => handleDial('01348-297808')}
                activeOpacity={0.8}
              >
                <View style={styles.navyIconCircle}>
                  <Ionicons name="call" size={16} color="#F7D58B" />
                </View>
                <View style={styles.navyInfoCol}>
                  <Text style={styles.navyBoxLabel}>UNIVERSITY HELPLINE</Text>
                  <Text style={styles.navyBoxVal}>01348-297808</Text>
                </View>
                <Ionicons name="open-outline" size={14} color="#94A3B8" />
              </TouchableOpacity>

              {/* Email */}
              <TouchableOpacity
                style={styles.navyInfoBox}
                onPress={() => handleEmail('alumniuuhf@gmail.com')}
                activeOpacity={0.8}
              >
                <View style={styles.navyIconCircle}>
                  <Ionicons name="mail" size={16} color="#F7D58B" />
                </View>
                <View style={styles.navyInfoCol}>
                  <Text style={styles.navyBoxLabel}>ALUMNI RELATIONS EMAIL</Text>
                  <Text style={styles.navyBoxVal}>alumniuuhf@gmail.com</Text>
                </View>
                <Ionicons name="open-outline" size={14} color="#94A3B8" />
              </TouchableOpacity>

              {/* Special Directory Highlight Card */}
              <View style={styles.navyHighlightBox}>
                <View style={styles.navyGradCircle}>
                  <Ionicons name="school" size={20} color="#071D3F" />
                </View>
                <View style={styles.navyHighlightCol}>
                  <Text style={styles.navyHighlightLabel}>UNIVERSITY ALUMNI DIRECTORY</Text>
                  <Text style={styles.navyHighlightTitle}>Headlines in 50 Agricultural Faculty</Text>
                  <Text style={styles.navyHighlightSub}>
                    Connecting graduates across Uttarakhand, India & worldwide.
                  </Text>
                </View>
              </View>
            </View>

            {/* Social Channels Label & Circular Buttons */}
            <Text style={styles.socialHeaderLabel}>CONNECT ON SOCIAL CHANNELS</Text>
            <View style={styles.socialCircularRow}>
              {SOCIAL_CHANNELS.slice(0, 5).map((soc) => (
                <TouchableOpacity
                  key={soc.id}
                  style={styles.socialCircleBtn}
                  onPress={() => handleOpenLink(soc.url)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={soc.icon} size={18} color="#FFFFFF" />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ========================================================
              5. "FIND US ON THE MAP" SECTION (1:1 Web Portal Screenshot)
              ======================================================== */}
          <View style={styles.mapSection}>
            <View style={styles.centerBadgeRow}>
              <View style={styles.mapPillBadge}>
                <Ionicons name="compass-outline" size={13} color="#0B3B82" />
                <Text style={styles.mapPillText}>CAMPUS GEOGRAPHY</Text>
              </View>
            </View>

            <Text style={styles.mapSectionTitle}>Find Us on the Map</Text>
            <Text style={styles.mapSectionSubtitle}>
              Visit the university campus and stay connected with the VCSG UUHF community in the scenic
              hills of Bharsar.
            </Text>

            {/* Map Visual Card */}
            <View style={styles.mapCard}>
              {/* Map stylized background */}
              <LinearGradient
                colors={['#DCFCE7', '#E0F2FE', '#F1F5F9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.mapPlaceholderCanvas}
              >
                {/* Visual contour lines & hill roads */}
                <View style={styles.mapPinGraphic}>
                  <View style={styles.mapPinPulse} />
                  <Ionicons name="location" size={32} color="#DC2626" />
                  <View style={styles.mapPinCallout}>
                    <Text style={styles.mapPinCalloutText}>VCSG UUHF Bharsar</Text>
                  </View>
                </View>
              </LinearGradient>

              {/* Map Floating Card 1: Google Map info overlay */}
              <View style={styles.mapOverlayCardTop}>
                <Text style={styles.mapOverlayTitle}>
                  Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry
                </Text>
                <Text style={styles.mapOverlayAddr}>
                  District, Bharsar, Pauri, Uttarakhand 246123, India
                </Text>
                <View style={styles.ratingRow}>
                  <Text style={styles.ratingScore}>4.1</Text>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4].map((s) => (
                      <Ionicons key={s} name="star" size={12} color="#F59E0B" />
                    ))}
                    <Ionicons name="star-outline" size={12} color="#F59E0B" />
                  </View>
                  <Text style={styles.reviewCount}>(110 reviews)</Text>
                </View>
                <TouchableOpacity
                  style={styles.openInMapsBtn}
                  onPress={handleOpenMap}
                  activeOpacity={0.8}
                >
                  <Ionicons name="open" size={13} color="#0B3B82" />
                  <Text style={styles.openInMapsBtnText}>Open in Maps</Text>
                </TouchableOpacity>
              </View>

              {/* Map Floating Card 2: Main Campus Directions */}
              <View style={styles.mapOverlayCardBottom}>
                <View style={styles.badgeMiniRow}>
                  <Ionicons name="pin" size={11} color="#DC2626" />
                  <Text style={styles.badgeMiniText}>MAIN CAMPUS</Text>
                </View>
                <Text style={styles.mapCampusTitle}>VCSG UUHF, Bharsar</Text>
                <Text style={styles.mapCampusSub}>Pauri Garhwal, Uttarakhand 246123, India</Text>

                <TouchableOpacity
                  style={styles.directionsBtn}
                  onPress={handleOpenMap}
                  activeOpacity={0.8}
                >
                  <Text style={styles.directionsBtnText}>Get Directions</Text>
                  <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* ========================================================
              6. "STAY CONNECTED BEYOND EMAIL" SECTION
              ======================================================== */}
          <View style={styles.channelsSection}>
            <View style={styles.centerBadgeRow}>
              <View style={styles.communityPillBadge}>
                <Ionicons name="share-social-outline" size={13} color="#0B3B82" />
                <Text style={styles.communityPillText}>OFFICIAL COMMUNITY NETWORK</Text>
              </View>
            </View>

            <Text style={styles.channelsSectionTitle}>Stay Connected Beyond Email</Text>
            <Text style={styles.channelsSectionSubtitle}>
              Follow VCSG UUHF across our official digital channels and stay updated with
              university news, alumni stories, events and community activities.
            </Text>

            {/* 6 Grid items */}
            <View style={styles.socialGrid}>
              {SOCIAL_CHANNELS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.socialCard}
                  onPress={() => handleOpenLink(item.url)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.socialCardIconWrap, { backgroundColor: item.bg }]}>
                    <Ionicons name={item.icon} size={20} color={item.color} />
                  </View>
                  <View style={styles.socialCardMeta}>
                    <Text style={styles.socialCardTitle}>{item.title}</Text>
                    <Text style={styles.socialCardSubtitle} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  </View>
                  <Ionicons name="open-outline" size={14} color="#94A3B8" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  flexOne: {
    flex: 1,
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
  topBarActionBtn: {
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

  // 1. Hero Banner
  heroBanner: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
    textAlign: 'center',
  },
  heroPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    borderWidth: 1,
    borderColor: '#F7D58B',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    gap: 6,
    marginBottom: 12,
  },
  heroPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#E2E8F0',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: '92%',
    marginBottom: 14,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  breadcrumbLink: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
  breadcrumbActive: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // 2. Info Cards
  infoCardsGrid: {
    paddingHorizontal: SPACING.md,
    marginTop: -16,
    gap: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.sm,
  },
  infoIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  infoCardDesc: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 10,
  },
  infoCardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  infoCardActionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  infoCardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoCardBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },

  // 3. Direct Message Form Card
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.md,
  },
  formPillBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
    marginBottom: 8,
  },
  formPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#071D3F',
    marginBottom: 6,
  },
  formSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 19,
    marginBottom: SPACING.md,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#334155',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  reqStar: {
    color: '#DC2626',
    fontWeight: '800',
  },
  inputWrap: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
  },
  textAreaWrap: {
    paddingVertical: 8,
  },
  textInput: {
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
  },
  textArea: {
    minHeight: 80,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 10,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxBoxActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  checkboxText: {
    flex: 1,
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#071D3F',
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    gap: 8,
    ...SHADOWS.sm,
  },
  sendBtnDisabled: {
    opacity: 0.6,
  },
  sendBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  // 4. Navy Connect Card
  navyConnectCard: {
    backgroundColor: '#071D3F',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    ...SHADOWS.md,
  },
  navyPillBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    borderWidth: 1,
    borderColor: '#F7D58B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
    marginBottom: 8,
  },
  navyPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },
  navyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  navySubtitle: {
    fontSize: 12.5,
    color: '#94A3B8',
    lineHeight: 19,
    marginBottom: SPACING.md,
  },
  navyBoxList: {
    gap: 10,
  },
  navyInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 4,
    gap: 10,
  },
  navyIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navyInfoCol: {
    flex: 1,
  },
  navyBoxLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  navyBoxVal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  navyHighlightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F2C59',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#F7D58B',
    padding: SPACING.sm + 4,
    gap: 12,
    marginTop: 4,
  },
  navyGradCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F7D58B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navyHighlightCol: {
    flex: 1,
  },
  navyHighlightLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },
  navyHighlightTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  navyHighlightSub: {
    fontSize: 11,
    color: '#CBD5E1',
    marginTop: 2,
  },
  socialHeaderLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.7,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  socialCircularRow: {
    flexDirection: 'row',
    gap: 10,
  },
  socialCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 5. Map Section
  mapSection: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  centerBadgeRow: {
    alignItems: 'center',
    marginBottom: 6,
  },
  mapPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  mapPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
  },
  mapSectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 6,
  },
  mapSectionSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.md,
    maxWidth: '90%',
    alignSelf: 'center',
  },
  mapCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  mapPlaceholderCanvas: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  mapPinGraphic: {
    alignItems: 'center',
  },
  mapPinPulse: {
    position: 'absolute',
    top: 14,
    width: 32,
    height: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(220, 38, 38, 0.25)',
  },
  mapPinCallout: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 2,
  },
  mapPinCalloutText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  mapOverlayCardTop: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  mapOverlayTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 19,
  },
  mapOverlayAddr: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  ratingScore: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewCount: {
    fontSize: 11,
    color: '#94A3B8',
  },
  openInMapsBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    gap: 5,
    marginTop: 10,
  },
  openInMapsBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0B3B82',
  },
  mapOverlayCardBottom: {
    padding: SPACING.md,
    backgroundColor: '#F8FAFC',
  },
  badgeMiniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  badgeMiniText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#DC2626',
    letterSpacing: 0.5,
  },
  mapCampusTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  mapCampusSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 10,
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    gap: 6,
  },
  directionsBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // 6. Channels Section
  channelsSection: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },
  communityPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  communityPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
  },
  channelsSectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 6,
  },
  channelsSectionSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.md,
    maxWidth: '92%',
    alignSelf: 'center',
  },
  socialGrid: {
    gap: 10,
  },
  socialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.xs,
  },
  socialCardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  socialCardMeta: {
    flex: 1,
  },
  socialCardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  socialCardSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
});
