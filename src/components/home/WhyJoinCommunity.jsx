import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { WHY_JOIN_POINTS } from '../../constants/mockData';
import SectionHeader from '../common/SectionHeader';

export default function WhyJoinCommunity({ cmsData }) {
  const router = useRouter();

  const title = cmsData?.join_our_community_title || cmsData?.why_join_setting?.title || 'More Than an Alumni Network';
  const subtitle = cmsData?.why_join_setting?.subtitle || 'Stay connected, grow together, and continue your journey with the VCSG UUHF community.';

  const points = useMemo(() => {
    if (cmsData?.why_join_setting?.points && Array.isArray(cmsData.why_join_setting.points) && cmsData.why_join_setting.points.length > 0) {
      return cmsData.why_join_setting.points.map((p, idx) => ({
        id: String(idx + 1),
        number: `0${idx + 1}`,
        icon: p.icon || 'star-outline',
        title: p.title || `Advantage ${idx + 1}`,
        desc: p.description || p.desc || '',
        actionText: p.actionText || 'Learn More',
        route: '/(tabs)/events',
      }));
    }
    return WHY_JOIN_POINTS || [];
  }, [cmsData]);

  const handleCardPress = (item) => {
    if (item.route) {
      router.navigate(item.route);
    }
  };

  return (
    <View style={styles.container}>
      <SectionHeader
        badge="WHY JOIN THE COMMUNITY"
        icon="school"
        title={title}
        subtitle={subtitle}
      />

      
      <View style={styles.gridContainer}>
        {(points || []).map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => handleCardPress(item)}
          >
            <View style={styles.topRow}>
              <View style={styles.iconCircle}>
                <Ionicons name={item.icon} size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.numberBadge}>{item.number}</Text>
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDesc} numberOfLines={4}>
              {item.desc}
            </Text>

            <View style={styles.cardLinkRow}>
              <Text style={styles.cardLinkText}>{item.actionText}</Text>
              <Ionicons name="arrow-forward" size={12} color={COLORS.accent} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: SPACING.md,
  },
  card: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'space-between',
    minHeight: 185,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  numberBadge: {
    fontSize: 13,
    fontWeight: '900',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDeep,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 15,
    marginBottom: SPACING.sm,
    flex: 1,
  },
  cardLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 'auto',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.accent,
  },
});
