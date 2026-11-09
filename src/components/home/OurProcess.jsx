import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { OUR_PROCESS_STEPS } from '../../constants/mockData';
import SectionHeader from '../common/SectionHeader';

export default function OurProcess() {
  return (
    <View style={styles.container}>
      <SectionHeader
        badge="OUR PROCESS"
        icon="school"
        title="How We Work"
        subtitle="A clear, transparent journey from connection to contribution."
      />

      {/* Connected 5-Step Vertical Timeline matching original mobile design */}
      <View style={styles.stepsCard}>
        {(OUR_PROCESS_STEPS || []).map((item, index) => (
          <View key={item.step} style={styles.stepRow}>
            {/* Left Timeline Indicator */}
            <View style={styles.timelineCol}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{item.step}</Text>
              </View>
              {index < OUR_PROCESS_STEPS.length - 1 && <View style={styles.verticalLine} />}
            </View>

            {/* Right Content */}
            <View style={styles.stepContent}>
              <View style={styles.titleRow}>
                <Ionicons
                  name={item.icon}
                  size={16}
                  color={COLORS.primary}
                  style={styles.stepIcon}
                />
                <Text style={styles.stepTitle}>{item.title}</Text>
              </View>
              <Text style={styles.stepDesc}>{item.desc}</Text>
            </View>
          </View>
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
  stepsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  stepRow: {
    flexDirection: 'row',
  },
  timelineCol: {
    alignItems: 'center',
    width: 32,
    marginRight: SPACING.md,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.blueSoft,
    marginVertical: 4,
  },
  stepContent: {
    flex: 1,
    paddingBottom: SPACING.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepIcon: {
    marginRight: 6,
  },
  stepTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  stepDesc: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
});
