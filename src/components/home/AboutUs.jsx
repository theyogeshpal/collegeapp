import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { ABOUT_ALUMNI_DATA, UNIVERSITY_INFO } from '../../constants/mockData';
import SectionHeader from '../common/SectionHeader';

export default function AboutUs() {
  const router = useRouter();

  const handleExploreDirectory = () => {
    router.navigate('/(tabs)/alumni');
  };

  const handleContact = async () => {
    const url = 'mailto:alumniuuhf@gmail.com';
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      Linking.openURL(url);
    } else {
      Alert.alert(
        'Campus Contact',
        `Official Email: ${UNIVERSITY_INFO.email}\nHelpline: ${UNIVERSITY_INFO.helpline}\nCampus: ${UNIVERSITY_INFO.campusHeadquarters}`
      );
    }
  };

  return (
    <View style={styles.container}>
      <SectionHeader
        badge={ABOUT_ALUMNI_DATA.badge}
        icon="school-outline"
        title={ABOUT_ALUMNI_DATA.title}
      />

      <View style={styles.card}>
        {/* University Crest & Name Header */}
        <View style={styles.brandingHeaderRow}>
          <Image
            source={UNIVERSITY_INFO.logoImage}
            style={styles.sealLogo}
            resizeMode="contain"
          />
          <View style={styles.brandingTextCol}>
            <Text style={styles.universityOfficialName}>
              {UNIVERSITY_INFO.formalName}
            </Text>
            <Text style={styles.estdText}>Estd. 2011 • State University of Uttarakhand</Text>
          </View>
        </View>

        {/* Website Narrative Text */}
        <Text style={styles.descriptionText}>{ABOUT_ALUMNI_DATA.description}</Text>

        {/* Heritage Floating Seal Pill */}
        <View style={styles.heritagePill}>
          <View style={styles.heritageIconWrap}>
            <Ionicons name="ribbon" size={16} color="#C89933" />
          </View>
          <View>
            <Text style={styles.heritageTitle}>Uttarakhand Heritage</Text>
            <Text style={styles.heritageSubtitle}>VCSG UUHF Alumni Network</Text>
          </View>
        </View>

        {/* 3 Stat Counters */}
        <View style={styles.statsContainer}>
          {ABOUT_ALUMNI_DATA.stats.map((stat, index) => (
            <View key={stat.label} style={[styles.statBox, index > 0 && styles.statDivider]}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Action Buttons matching Website */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleExploreDirectory}
            activeOpacity={0.85}
          >
            <Ionicons name="people" size={15} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Explore Alumni Directory</Text>
            {/* <Ionicons name="arrow-forward" size={13} color="#FFFFFF" /> */}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={handleContact}
            activeOpacity={0.8}
          >
            <Ionicons name="mail-outline" size={15} color={COLORS.primary} />
            <Text style={styles.secondaryBtnText}>Contact University</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  brandingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sealLogo: {
    width: 46,
    height: 46,
    marginRight: SPACING.md,
  },
  brandingTextCol: {
    flex: 1,
  },
  universityOfficialName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.primaryDeep,
    lineHeight: 16,
  },
  estdText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  descriptionText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  heritagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBF9F1',
    borderWidth: 1,
    borderColor: '#EFE7D5',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: SPACING.md,
    gap: 10,
  },
  heritageIconWrap: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heritageTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#071B13',
  },
  heritageSubtitle: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.lg,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: COLORS.borderLight,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDeep,
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  primaryBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.2)',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  secondaryBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
