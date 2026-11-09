import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';

export default function SectionHeader({
  badge,
  icon,
  title,
  subtitle,
  variant = 'blue', // 'blue' | 'gold'
  align = 'center', // 'center' | 'left'
}) {
  const isGold = variant === 'gold';
  const isLeft = align === 'left';

  return (
    <View style={[styles.container, isLeft && styles.alignLeft]}>
      {badge ? (
        <View style={[styles.badge, isGold ? styles.badgeGold : styles.badgeBlue]}>
          {icon ? (
            <Ionicons
              name={icon}
              size={12}
              color={isGold ? COLORS.goldBadgeText : COLORS.primary}
              style={styles.badgeIcon}
            />
          ) : null}
          <Text style={[styles.badgeText, isGold ? styles.badgeTextGold : styles.badgeTextBlue]}>
            {badge}
          </Text>
        </View>
      ) : null}

      <Text style={[styles.title, isLeft && styles.textLeft]}>{title}</Text>

      {subtitle ? (
        <Text style={[styles.subtitle, isLeft && styles.textLeft]}>{subtitle}</Text>
      ) : null}

      <View style={[styles.accentLine, isLeft && styles.accentLineLeft]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  alignLeft: {
    alignItems: 'flex-start',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    marginBottom: 8,
  },
  badgeBlue: {
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.2)',
  },
  badgeGold: {
    backgroundColor: COLORS.goldBadgeBg,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
  },
  badgeIcon: {
    marginRight: 5,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  badgeTextBlue: {
    color: COLORS.primary,
  },
  badgeTextGold: {
    color: COLORS.goldBadgeText,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: SPACING.md,
    lineHeight: 17,
  },
  textLeft: {
    textAlign: 'left',
    paddingHorizontal: 0,
  },
  accentLine: {
    width: 42,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    marginTop: 10,
  },
  accentLineLeft: {
    alignSelf: 'flex-start',
  },
});
