import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { NEW_ALUMNI } from '../../constants/mockData';

export default function NewAlumni() {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerContainer}>
        {/* Top Badge */}
        <View style={styles.badgePill}>
          <Ionicons name="star" size={11} color={COLORS.primary} style={styles.starIcon} />
          <Text style={styles.badgePillText}>NEW ALUMNI</Text>
        </View>

        <Text style={styles.sectionTitle}>Recently Joined Alumni</Text>
        <Text style={styles.sectionSubtitle}>
          Welcome the newest members joining our distinguished worldwide alumni fraternity.
        </Text>
        <View style={styles.accentDivider} />
      </View>

      {/* Horizontal Carousel of Alumni Cards without connect button */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {(NEW_ALUMNI || []).map((alumnus) => (
          <View key={alumnus.id} style={styles.alumniCard}>
            {/* Top Image or Initials Box with Year Badge */}
            <View style={styles.imageWrapper}>
              {alumnus.avatar ? (
                <Image
                  source={alumnus.avatar}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.initialsBox}>
                  <Text style={styles.initialsText}>
                    {alumnus.initials || alumnus.name?.slice(0, 2).toUpperCase()}
                  </Text>
                  <Ionicons name="school" size={12} color="#C89933" style={{ marginTop: 3 }} />
                </View>
              )}
              {/* Year Badge at Top Right */}
              <View style={styles.yearBadge}>
                <Ionicons name="calendar" size={10} color="#F59E0B" />
                <Text style={styles.yearText}>Batch {alumnus.year}</Text>
              </View>
            </View>

            {/* Bottom Info: Name & Department */}
            <View style={styles.infoWrapper}>
              <Text style={styles.alumniName} numberOfLines={1}>
                {alumnus.name}
              </Text>
              {alumnus.department ? (
                <Text style={styles.alumniDept} numberOfLines={1}>
                  {alumnus.department}
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xxl,
  },
  headerContainer: {
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  starIcon: {
    marginRight: 2,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: SPACING.md,
    lineHeight: 16,
  },
  accentDivider: {
    width: 32,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    marginTop: 8,
  },
  scrollList: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 4,
    paddingBottom: 8,
    gap: SPACING.md,
  },
  alumniCard: {
    width: 144,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...SHADOWS.card,
  },
  imageWrapper: {
    width: '100%',
    height: 135,
    position: 'relative',
    backgroundColor: '#0F2856',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  initialsBox: {
    width: '100%',
    height: '100%',
    backgroundColor: '#0F2856',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  yearBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: RADIUS.full,
  },
  yearText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  infoWrapper: {
    paddingHorizontal: 8,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    backgroundColor: '#FFFFFF',
  },
  alumniName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  alumniDept: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
});
