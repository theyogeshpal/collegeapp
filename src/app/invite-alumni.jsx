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
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AFFILIATION_OPTIONS = [
  { id: 'alumni', label: 'Alumni', icon: 'school', color: '#2563EB' },
  { id: 'student', label: 'Student', icon: 'school', color: '#06B6D4' },
  { id: 'faculty', label: 'Faculty', icon: 'person', color: '#EAB308' },
];

export default function InviteAlumniScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  // Invite Link
  const inviteCode = user?.alumniId ? user.alumniId.replace(/[^a-zA-Z0-9]/g, '') : 'VCSG2025';
  const inviteUrl = `https://alumni.vcsguuhf.ac.in/register?ref=${inviteCode}`;

  // Form states
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [affiliation, setAffiliation] = useState('Alumni');
  const [showAffiliationPicker, setShowAffiliationPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Social Share Handlers
  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `🎓 Join the Official VCSG UUHF Alumni Network!\n\nReconnect with batchmates, mentors, and stay updated on university events:\n${inviteUrl}`
    );
    Linking.openURL(`whatsapp://send?text=${text}`).catch(() => {
      handleNativeShare();
    });
  };

  const handleTelegram = () => {
    const text = encodeURIComponent(`Join VCSG UUHF Alumni Portal: ${inviteUrl}`);
    Linking.openURL(`tg://msg_url?url=${inviteUrl}&text=${text}`).catch(() => {
      handleNativeShare();
    });
  };

  const handleFacebook = () => {
    Linking.openURL(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteUrl)}`).catch(() => {
      handleNativeShare();
    });
  };

  const handleLinkedIn = () => {
    Linking.openURL(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(inviteUrl)}`
    ).catch(() => {
      handleNativeShare();
    });
  };

  const handleTwitter = () => {
    const text = encodeURIComponent(
      `Join me on the official VCSG UUHF Alumni network! ${inviteUrl}`
    );
    Linking.openURL(`https://twitter.com/intent/tweet?text=${text}`).catch(() => {
      handleNativeShare();
    });
  };

  const handleEmailShare = () => {
    Linking.openURL(
      `mailto:?subject=Invitation%20to%20VCSG%20UUHF%20Alumni%20Network&body=Hey!%20Join%20our%20official%20university%20alumni%20portal%20here:%20${inviteUrl}`
    ).catch(() => {
      handleNativeShare();
    });
  };

  const handleNativeShare = async () => {
    try {
      await Share.share({
        title: 'VCSG UUHF Alumni Network Invitation',
        message: `🎓 Join the Official VCSG UUHF Alumni Network! Reconnect with your batchmates, mentors, and faculty across Bharsar & Ranichauri campuses:\n${inviteUrl}`,
      });
    } catch {
      // Ignored
    }
  };

  const handleSendInvite = () => {
    if (!recipientName.trim()) {
      Alert.alert('Required Field', 'Please enter recipient full name.');
      return;
    }
    if (!recipientEmail.trim() || !recipientEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid recipient email address.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      Alert.alert(
        'Official Invitation Dispatched!',
        `An official VCSG UUHF invitation with university registration credentials has been dispatched to ${recipientEmail} for ${recipientName} (${affiliation}).`,
        [
          {
            text: 'OK',
            onPress: () => {
              setRecipientName('');
              setRecipientEmail('');
            },
          },
        ]
      );
    }, 600);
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
        <Text style={styles.topBarTitle}>Invite Alumni Connections</Text>
        <TouchableOpacity style={styles.shareBtn} onPress={handleNativeShare} activeOpacity={0.7}>
          <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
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
              1. HERO SECTION (1:1 Web Screenshot 3)
              ======================================================== */}
          <LinearGradient
            colors={['#071D3F', '#0B3B82', '#144B9B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBanner}
          >
            {/* Top Meta */}
            <View style={styles.heroTopMeta}>
              <View style={styles.breadcrumbChip}>
                <Ionicons name="home-outline" size={11} color="#94A3B8" />
                <Text style={styles.breadcrumbChipText}>Home / More / Invite Alumni</Text>
              </View>

              <View style={styles.badgePill}>
                <Ionicons name="school" size={11} color="#F7D58B" />
                <Text style={styles.badgePillText}>VCSG UUHF • ALUMNI NETWORK EXPANSION</Text>
              </View>
            </View>

            {/* Main Headline */}
            <Text style={styles.heroMainTitle}>Invite Your</Text>
            <Text style={styles.heroSubTitle}>Alumni Connections</Text>

            <Text style={styles.heroDesc}>
              Help grow our global university alumni network. Invite your classmates, batchmates,
              and faculty members to register and stay connected with the VCSG UUHF family.
            </Text>

            {/* Constellation Graphic Mockup */}
            <View style={styles.constellationWrap}>
              <View style={styles.constellationOuter}>
                <View style={styles.nodeGlobal}>
                  <Text style={styles.nodeText}>Global</Text>
                </View>
                <View style={styles.nodeCampus}>
                  <Text style={styles.nodeText}>Campus</Text>
                </View>
                <View style={styles.nodeCommunity}>
                  <Text style={styles.nodeText}>Community</Text>
                </View>
                <View style={styles.nodeAuthority}>
                  <Text style={styles.nodeText}>Authority</Text>
                </View>
                <View style={styles.nodeAlumni}>
                  <Text style={styles.nodeText}>Alumni</Text>
                </View>

                {/* Center Core */}
                <View style={styles.constellationCenter}>
                  <Ionicons name="school" size={20} color="#F7D58B" />
                  <Text style={styles.constellationCenterText}>VCSG UUHF</Text>
                </View>
              </View>
            </View>
          </LinearGradient>

          {/* ========================================================
              2. BLOCK 1: INVITE SOMEONE BACK (1:1 Web Screenshot 3)
              ======================================================== */}
          <View style={styles.journeyCard}>
            <View style={styles.journeyPillBadge}>
              <Ionicons name="leaf" size={12} color="#0B3B82" />
              <Text style={styles.journeyPillBadgeText}>ALUMNI CONNECTION JOURNEY</Text>
            </View>

            <Text style={styles.journeyTitle}>
              Invite Someone Back to the VCSG UUHF Community
            </Text>
            <Text style={styles.journeySubtitle}>
              Connect classmates, faculty, and fellow graduates back to our university alumni portal
              with a few quick steps.
            </Text>

            {/* Visual Node Diagram */}
            <View style={styles.journeyDiagramRow}>
              <View style={styles.diagramNode}>
                <Ionicons name="school" size={14} color="#D97706" />
                <Text style={styles.diagramNodeText}>Graduates</Text>
              </View>

              <View style={styles.diagramConnector}>
                <View style={styles.diagramLine} />
                <View style={styles.diagramCenterIcon}>
                  <Ionicons name="paper-plane" size={14} color="#FFFFFF" />
                </View>
                <View style={styles.diagramLine} />
              </View>

              <View style={styles.diagramNode}>
                <Ionicons name="people" size={14} color="#059669" />
                <Text style={styles.diagramNodeText}>Network</Text>
              </View>
            </View>

            {/* 3 Step List Items */}
            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <View style={[styles.featureIconWrap, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="people" size={18} color="#0B3B82" />
                </View>
                <View style={styles.featureMeta}>
                  <Text style={styles.featureItemTitle}>Reconnect</Text>
                  <Text style={styles.featureItemDesc}>
                    Rediscover friends and journey back into official university alumni registers and
                    directory.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View style={[styles.featureIconWrap, { backgroundColor: '#ECFDF5' }]}>
                  <Ionicons name="share-social" size={18} color="#059669" />
                </View>
                <View style={styles.featureMeta}>
                  <Text style={styles.featureItemTitle}>Share</Text>
                  <Text style={styles.featureItemDesc}>
                    Stay informed through exclusive events, career gateways, and mountain agricultural
                    news.
                  </Text>
                </View>
              </View>

              <View style={styles.featureItem}>
                <View style={[styles.featureIconWrap, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="trending-up" size={18} color="#D97706" />
                </View>
                <View style={styles.featureMeta}>
                  <Text style={styles.featureItemTitle}>Grow Together</Text>
                  <Text style={styles.featureItemDesc}>
                    Strengthen the university community and mentor upcoming students and batches.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* ========================================================
              3. BLOCK 2: SEND AN ALUMNI INVITATION FORM (1:1 Web Screenshot 3)
              ======================================================== */}
          <View style={styles.formCard}>
            <Text style={styles.formCardTitle}>Send an Alumni Invitation</Text>
            <Text style={styles.formCardSubtitle}>
              Share via social channels or enter recipient details below:
            </Text>

            {/* Fast 1-Tap Social Share Row (WhatsApp, FB, Telegram, LinkedIn, X, Mail) */}
            <View style={styles.socialShareRow}>
              <TouchableOpacity
                style={[styles.socialShareBtn, { backgroundColor: '#25D366' }]}
                onPress={handleWhatsApp}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialShareBtn, { backgroundColor: '#1877F2' }]}
                onPress={handleFacebook}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-facebook" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialShareBtn, { backgroundColor: '#0088CC' }]}
                onPress={handleTelegram}
                activeOpacity={0.8}
              >
                <Ionicons name="paper-plane" size={16} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialShareBtn, { backgroundColor: '#0A66C2' }]}
                onPress={handleLinkedIn}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-linkedin" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialShareBtn, { backgroundColor: '#0F172A' }]}
                onPress={handleTwitter}
                activeOpacity={0.8}
              >
                <Ionicons name="logo-twitter" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialShareBtn, { backgroundColor: '#DC2626' }]}
                onPress={handleEmailShare}
                activeOpacity={0.8}
              >
                <Ionicons name="mail" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Divider */}
            <View style={styles.formDividerRow}>
              <View style={styles.formDividerLine} />
              <Text style={styles.formDividerText}>OR DIRECT EMAIL INVITATION</Text>
              <View style={styles.formDividerLine} />
            </View>

            {/* Recipient Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Full Name <Text style={styles.reqStar}>*</Text>
              </Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter recipient full name"
                  placeholderTextColor="#94A3B8"
                  value={recipientName}
                  onChangeText={setRecipientName}
                />
              </View>
            </View>

            {/* Recipient Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                E-mail Address <Text style={styles.reqStar}>*</Text>
              </Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter recipient email address"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={recipientEmail}
                  onChangeText={setRecipientEmail}
                />
              </View>
            </View>

            {/* Affiliation / Role Dropdown */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                University Affiliation / Role <Text style={styles.reqStar}>*</Text>
              </Text>
              {(() => {
                const currentOpt =
                  AFFILIATION_OPTIONS.find((o) => o.label === affiliation) ||
                  AFFILIATION_OPTIONS[0];

                return (
                  <>
                    <TouchableOpacity
                      style={styles.pickerSelector}
                      onPress={() => setShowAffiliationPicker(!showAffiliationPicker)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.pickerSelectorLeft}>
                        <Ionicons
                          name={currentOpt.icon}
                          size={16}
                          color={currentOpt.color}
                          style={{ marginRight: 10 }}
                        />
                        <Text style={styles.pickerSelectorText}>{currentOpt.label}</Text>
                      </View>
                      <Ionicons
                        name={showAffiliationPicker ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color="#0B3B82"
                      />
                    </TouchableOpacity>

                    {showAffiliationPicker && (
                      <View style={styles.pickerDropdown}>
                        {AFFILIATION_OPTIONS.map((opt) => {
                          const isSelected = affiliation === opt.label;
                          return (
                            <TouchableOpacity
                              key={opt.id}
                              style={[
                                styles.pickerOption,
                                isSelected && styles.pickerOptionActive,
                              ]}
                              onPress={() => {
                                setAffiliation(opt.label);
                                setShowAffiliationPicker(false);
                              }}
                              activeOpacity={0.7}
                            >
                              <View style={styles.pickerOptionLeft}>
                                <Ionicons
                                  name={opt.icon}
                                  size={16}
                                  color={opt.color}
                                  style={{ marginRight: 10 }}
                                />
                                <Text
                                  style={[
                                    styles.pickerOptionText,
                                    isSelected && styles.pickerOptionTextActive,
                                  ]}
                                >
                                  {opt.label}
                                </Text>
                              </View>
                              {isSelected && (
                                <Ionicons name="checkmark" size={17} color="#1E40AF" />
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </>
                );
              })()}
            </View>

            {/* Send CTA Button */}
            <TouchableOpacity
              style={[styles.sendOfficialBtn, submitting && styles.sendOfficialBtnDisabled]}
              onPress={handleSendInvite}
              activeOpacity={0.8}
              disabled={submitting}
            >
              <Ionicons name="paper-plane" size={16} color="#FFFFFF" />
              <Text style={styles.sendOfficialBtnText}>
                {submitting ? 'DISPATCHING INVITATION...' : 'SEND OFFICIAL INVITATION'}
              </Text>
            </TouchableOpacity>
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

  // 1. Hero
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
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    borderWidth: 1,
    borderColor: '#F7D58B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F7D58B',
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

  // Constellation Graphic
  constellationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  constellationOuter: {
    width: 260,
    height: 180,
    borderRadius: 90,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(247, 213, 139, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  constellationCenter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0F2C59',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F7D58B',
  },
  constellationCenterText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#F7D58B',
    marginTop: 2,
  },
  nodeGlobal: {
    position: 'absolute',
    top: 6,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    borderWidth: 1,
    borderColor: '#60A5FA',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  nodeCampus: {
    position: 'absolute',
    top: 36,
    left: 10,
    backgroundColor: 'rgba(247, 213, 139, 0.3)',
    borderWidth: 1,
    borderColor: '#F7D58B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  nodeCommunity: {
    position: 'absolute',
    top: 36,
    right: 10,
    backgroundColor: 'rgba(52, 211, 153, 0.3)',
    borderWidth: 1,
    borderColor: '#34D399',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  nodeAuthority: {
    position: 'absolute',
    bottom: 12,
    left: 20,
    backgroundColor: 'rgba(168, 85, 247, 0.3)',
    borderWidth: 1,
    borderColor: '#C084FC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  nodeAlumni: {
    position: 'absolute',
    bottom: 12,
    right: 20,
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
    borderWidth: 1,
    borderColor: '#F87171',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  nodeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 2. Journey Card
  journeyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.md,
    marginTop: -16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.md,
  },
  journeyPillBadge: {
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
  journeyPillBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
  },
  journeyTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#071D3F',
    lineHeight: 23,
    marginBottom: 6,
  },
  journeySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  journeyDiagramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.md,
  },
  diagramNode: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  diagramNodeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  diagramConnector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  diagramLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: '#CBD5E1',
  },
  diagramCenterIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  featureIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureMeta: {
    flex: 1,
  },
  featureItemTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 2,
  },
  featureItemDesc: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
  },

  // 3. Form Card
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
  formCardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#071D3F',
    marginBottom: 4,
  },
  formCardSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginBottom: 14,
  },
  socialShareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  socialShareBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.xs,
  },
  formDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
    gap: 8,
  },
  formDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  formDividerText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.7,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 5,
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
  textInput: {
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
  },
  pickerSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pickerSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerSelectorText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  pickerDropdown: {
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  pickerOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerOptionActive: {
    backgroundColor: '#F8FAFC',
  },
  pickerOptionText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
  },
  pickerOptionTextActive: {
    color: '#1E40AF',
    fontWeight: '700',
  },
  sendOfficialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    gap: 8,
    marginTop: 8,
    ...SHADOWS.sm,
  },
  sendOfficialBtnDisabled: {
    opacity: 0.6,
  },
  sendOfficialBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
