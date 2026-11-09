import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function AlumniHeaderHero({
  badge1 = 'ALUMNI COMMUNITY',
  badge2 = 'DISTINGUISHED HONORS',
  badge2Bg,
  title = 'Notable Alumni',
  subtitle = 'Honoring our distinguished graduates and pioneering alumni whose leadership bring pride to VCSG UUHF.',
  breadcrumb = 'Home / Alumni / Notable Alumni',
  rightIcon = 'ribbon',
  rightTag = 'DISTINCTION',
}) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#061838', '#082552', '#0B3B82', '#1558B0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBg}
      />

      {/* Decorative concentric radar circles representing global eminence */}
      <View style={styles.decorativeCircleOuter}>
        <View style={styles.decorativeCircleMid}>
          <View style={styles.centerBadge}>
            <Ionicons name={rightIcon} size={22} color="#FFFFFF" />
            <Text style={styles.centerBadgeText}>{rightTag}</Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Dual Badges */}
        <View style={styles.badgeRow}>
          <View style={styles.badgePill}>
            <Ionicons name="school" size={10} color={COLORS.goldLight} style={{ marginRight: 4 }} />
            <Text style={styles.badgePillText}>{badge1}</Text>
          </View>

          <View style={[styles.badgePillGold, badge2Bg && { backgroundColor: badge2Bg, borderColor: badge2Bg }]}>
            <Ionicons name="school" size={10} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.badgePillGoldText}>{badge2}</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.heroTitle}>{title}</Text>

        {/* Subtitle */}
        <Text style={styles.heroSubtitle}>{subtitle}</Text>

        {/* Breadcrumb Row */}
        <View style={styles.breadcrumbRow}>
          <Ionicons name="home-outline" size={12} color="#94A3B8" />
          <Text style={styles.breadcrumbText}>{breadcrumb}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#082552',
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xl,
    borderBottomRightRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    zIndex: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  badgePillText: {
    color: '#E0EDFF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  badgePillGold: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(229, 184, 86, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  badgePillGoldText: {
    color: '#FFEAA7',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#D0E3FF',
    lineHeight: 17,
    maxWidth: '85%',
    marginBottom: SPACING.md,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
  },
  breadcrumbText: {
    fontSize: 11,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  decorativeCircleOuter: {
    position: 'absolute',
    right: -30,
    top: 20,
    width: 140,
    height: 140,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(47, 128, 237, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  decorativeCircleMid: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(47, 128, 237, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBadge: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(11, 59, 130, 0.75)',
    borderWidth: 2,
    borderColor: 'rgba(200, 153, 51, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBadgeText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 2,
  },
});
