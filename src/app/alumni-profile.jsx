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
  Share,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { ALUMNI_DIRECTORY_DATA } from '../constants/directoryData';
import ContactCardModal from '../components/common/ContactCardModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AlumniProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // Find alumni by id or fallback to first alumni (Abhishek - id: 'alm-1')
  const alumni =
    ALUMNI_DIRECTORY_DATA.find((item) => item.id === params.id || item.id === `alm-${params.id}`) ||
    ALUMNI_DIRECTORY_DATA[0];

  // Contact Card Modal (Screenshots 1 & 2)
  const [contactCard, setContactCard] = useState({
    visible: false,
    type: 'call',
    name: '',
    value: '',
  });

  const handleCall = () => {
    setContactCard({
      visible: true,
      type: 'call',
      name: alumni.name,
      value: alumni.mobile,
    });
  };

  const handleEmail = () => {
    setContactCard({
      visible: true,
      type: 'mail',
      name: alumni.name,
      value: alumni.email,
    });
  };

  const handleChat = () => {
    router.push({
      pathname: '/chat',
      params: {
        receiverId: alumni.id || '86',
        name: alumni.name,
        avatar: alumni.avatar,
      },
    });
  };

  const handleShare = () => {
    Share.share({
      message: `${alumni.name} | Batch ${alumni.batch} (${alumni.college}) - VCSG UUHF Alumni Network.\nContact: ${alumni.email} | ${alumni.mobile}`,
    });
  };

  return (
    <View style={styles.screen}>
      {/* ========================================================
          1. TOP APP BAR
          ======================================================== */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Alumni Profile View</Text>
          <Text style={styles.topBarSub}>alumni/profile/{params.id || '86'}</Text>
        </View>

        <TouchableOpacity
          style={styles.shareHeaderBtn}
          onPress={handleShare}
          activeOpacity={0.7}
        >
          <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================
            2. TOP ALUMNI HEADER CARD (1:1 with Screenshot Header)
            ======================================================== */}
        <View style={styles.profileHeaderCard}>
          <View style={styles.profileHeaderMainRow}>
            {/* Left: Avatar with Verified Checkmark */}
            <View style={styles.avatarWrap}>
              <Image source={{ uri: alumni.avatar }} style={styles.avatarImg} />
              {alumni.verified && (
                <View style={styles.verifiedDot}>
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                </View>
              )}
            </View>

            {/* Name & Academic Tag */}
            <View style={styles.headerInfoCol}>
              <Text style={styles.alumniNameHeading}>{alumni.name}</Text>
              <Text style={styles.alumniCollegeSub}>{alumni.college}</Text>
              <View style={styles.batchTagPill}>
                <Ionicons name="school" size={11} color="#0B3B82" style={{ marginRight: 4 }} />
                <Text style={styles.batchTagText}>
                  Batch {alumni.batch} • Class of {alumni.passingYear}
                </Text>
              </View>
            </View>
          </View>

          {/* Right/Bottom Contact Strip from Screenshot */}
          <View style={styles.contactHeaderStrip}>
            <TouchableOpacity
              style={styles.contactItemChip}
              onPress={handleCall}
              activeOpacity={0.7}
            >
              <View style={[styles.contactIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="call" size={14} color="#16A34A" />
              </View>
              <Text style={styles.contactItemText}>{alumni.mobile}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactItemChip}
              onPress={handleEmail}
              activeOpacity={0.7}
            >
              <View style={[styles.contactIconCircle, { backgroundColor: '#E0F2FE' }]}>
                <Ionicons name="mail" size={14} color="#0284C7" />
              </View>
              <Text style={styles.contactItemText}>{alumni.email}</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Action Buttons */}
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity
              style={[styles.primaryActionBtn, { backgroundColor: '#16A34A' }]}
              onPress={handleCall}
              activeOpacity={0.85}
            >
              <Ionicons name="call" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.primaryActionBtnText}>Call</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryActionBtn, { backgroundColor: '#0B3B82' }]}
              onPress={handleEmail}
              activeOpacity={0.85}
            >
              <Ionicons name="mail" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.primaryActionBtnText}>Email</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryActionBtn, { backgroundColor: '#D97706' }]}
              onPress={handleChat}
              activeOpacity={0.85}
            >
              <Ionicons name="chatbubbles" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.primaryActionBtnText}>Chat</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ========================================================
            3. PROFILE BIO CARD (1:1 with Screenshot Left Table)
            ======================================================== */}
        <View style={styles.contentSectionCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="person-circle-outline" size={20} color="#0B3B82" style={{ marginRight: 8 }} />
            <Text style={styles.sectionTitleText}>Profile Bio</Text>
          </View>

          <View style={styles.tableList}>
            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Full Name :</Text>
              <Text style={styles.tableValue}>{alumni.name}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Nick Name :</Text>
              <Text style={styles.tableValue}>{alumni.nickName || '-'}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Email :</Text>
              <Text style={[styles.tableValue, { color: '#0B3B82', fontWeight: '600' }]}>
                {alumni.email}
              </Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Phone :</Text>
              <Text style={styles.tableValue}>{alumni.mobile}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Batch :</Text>
              <Text style={styles.tableValue}>{alumni.batch}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Course/Degree :</Text>
              <Text style={styles.tableValue}>
                {alumni.course || 'Bachelors of Science (B.Sc.)/ B.Sc. (Hons.)'}
              </Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Discipline :</Text>
              <Text style={styles.tableValue}>{alumni.discipline || 'Horticulture'}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Passing Year :</Text>
              <Text style={styles.tableValue}>{alumni.passingYear}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>College Name :</Text>
              <Text style={styles.tableValue}>{alumni.college}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>ID Number :</Text>
              <Text style={styles.tableValue}>{alumni.idNumber || '-'}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Date of Birth :</Text>
              <Text style={styles.tableValue}>{alumni.dob || '-'}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Gender :</Text>
              <Text style={styles.tableValue}>{alumni.gender || '-'}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>City :</Text>
              <Text style={styles.tableValue}>{alumni.city || '-'}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>State :</Text>
              <Text style={styles.tableValue}>{alumni.state || '-'}</Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Country :</Text>
              <Text style={styles.tableValue}>{alumni.country || 'India'}</Text>
            </View>

            <View style={[styles.tableRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.tableLabel}>Pin Code :</Text>
              <Text style={styles.tableValue}>{alumni.pinCode || '-'}</Text>
            </View>
          </View>
        </View>

        {/* ========================================================
            4. EDUCATIONAL INFO CARD (1:1 with Screenshot Right Widget 1)
            ======================================================== */}
        <View style={styles.contentSectionCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="school-outline" size={20} color="#0B3B82" style={{ marginRight: 8 }} />
            <Text style={styles.sectionTitleText}>Educational Info</Text>
          </View>

          {alumni.educationalInfo && alumni.educationalInfo.length > 0 ? (
            alumni.educationalInfo.map((edu, idx) => (
              <View key={idx} style={styles.eduItemBox}>
                <View style={styles.eduIconCircle}>
                  <Ionicons name="ribbon" size={16} color="#0B3B82" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.eduDegreeText}>{edu.degree}</Text>
                  <Text style={styles.eduInstitutionText}>{edu.institution}</Text>
                  <Text style={styles.eduYearText}>{edu.year}</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyInfoContainer}>
              <Ionicons name="school-outline" size={28} color="#CBD5E1" />
              <Text style={styles.emptyInfoText}>No Educational Info Found</Text>
            </View>
          )}
        </View>

        {/* ========================================================
            5. PROFESSIONAL INFO CARD (1:1 with Screenshot Right Widget 2)
            ======================================================== */}
        <View style={styles.contentSectionCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="briefcase-outline" size={20} color="#0B3B82" style={{ marginRight: 8 }} />
            <Text style={styles.sectionTitleText}>Professional Info</Text>
          </View>

          <View style={styles.tableList}>
            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Company Name :</Text>
              <Text style={styles.tableValue}>
                {alumni.professionalInfo?.companyName || alumni.organization || '-'}
              </Text>
            </View>

            <View style={styles.tableRow}>
              <Text style={styles.tableLabel}>Designation :</Text>
              <Text style={styles.tableValue}>
                {alumni.professionalInfo?.designation || alumni.designation || '-'}
              </Text>
            </View>

            <View style={[styles.tableRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.tableLabel}>Office Address :</Text>
              <Text style={styles.tableValue}>
                {alumni.professionalInfo?.officeAddress || alumni.address || '-'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* CALL / MAIL MODAL POPUP (Matching Screenshots 1 & 2) */}
      <ContactCardModal
        visible={contactCard.visible}
        type={contactCard.type}
        name={contactCard.name}
        value={contactCard.value}
        onClose={() => setContactCard((prev) => ({ ...prev, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // 1. TOP APP BAR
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
  shareHeaderBtn: {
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

  // 2. PROFILE HEADER CARD
  profileHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  profileHeaderMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    position: 'relative',
    marginRight: 14,
  },
  avatarImg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E2E8F0',
    borderWidth: 2,
    borderColor: '#0B3B82',
  },
  verifiedDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  headerInfoCol: {
    flex: 1,
  },
  alumniNameHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#071D3F',
  },
  alumniCollegeSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  batchTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  batchTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },

  // Contact Strip
  contactHeaderStrip: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 8,
  },
  contactItemChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  contactIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  contactItemText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },

  // Action Buttons
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 12,
  },
  primaryActionBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 3. CONTENT SECTION CARDS
  contentSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionTitleText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#071D3F',
  },

  // Table rows
  tableList: {
    gap: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    alignItems: 'flex-start',
  },
  tableLabel: {
    width: 120,
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tableValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 18,
  },

  // Educational Items
  eduItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  eduIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  eduDegreeText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  eduInstitutionText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  eduYearText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
    marginTop: 2,
  },
  emptyInfoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  emptyInfoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
  },
});
