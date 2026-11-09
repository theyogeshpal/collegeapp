import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { GLOBAL_NETWORK_DATA } from '../../constants/mockData';
import SectionHeader from '../common/SectionHeader';

// Animated Number Counter Component (60 FPS Ease-Out)
function AnimatedCounter({ targetValue, duration = 1600 }) {
  const [displayNumber, setDisplayNumber] = useState(0);

  useEffect(() => {
    const target = parseInt(targetValue, 10) || 0;
    if (target === 0) return;

    let startTime = null;
    let animId = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic curve: 1 - (1 - progress)^3
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * target);

      setDisplayNumber(current);

      if (progress < 1) {
        animId = requestAnimationFrame(step);
      } else {
        setDisplayNumber(target);
      }
    };

    animId = requestAnimationFrame(step);

    return () => {
      if (animId) {
        cancelAnimationFrame(animId);
      }
    };
  }, [targetValue, duration]);

  const hasPlus = String(targetValue).includes('+');

  return (
    <Text style={styles.counterNumber}>
      {displayNumber}
      {hasPlus ? '+' : ''}
    </Text>
  );
}

export default function GlobalNetworkSection() {
  const router = useRouter();

  const handleJoin = () => {
    router.navigate('/(tabs)/alumni');
  };

  return (
    <View style={styles.container}>
      <SectionHeader
        badge={GLOBAL_NETWORK_DATA.badge}
        icon="globe-outline"
        variant="gold"
        title={GLOBAL_NETWORK_DATA.title}
        subtitle={GLOBAL_NETWORK_DATA.subtitle}
      />

      {/* Main Container Card */}
      <View style={styles.card}>
        {/* Animated Counter Grid */}
        <View style={styles.counterRow}>
          {GLOBAL_NETWORK_DATA.counters.map((item, index) => (
            <View key={index} style={[styles.counterBox, index > 0 && styles.counterBoxDivider]}>
              <View style={styles.counterIconWrapper}>
                <Ionicons name={item.icon} size={20} color={COLORS.primary} />
              </View>

              {/* Smooth Animated Count Up */}
              <AnimatedCounter targetValue={item.number} duration={1500 + index * 200} />

              <Text style={styles.counterLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          style={styles.joinButton}
          onPress={handleJoin}
          activeOpacity={0.85}
        >
          <Ionicons name="people" size={16} color="#FFFFFF" />
          <Text style={styles.joinButtonText}>Join Alumni Community</Text>
          <Ionicons name="arrow-forward" size={13} color="#FFFFFF" />
        </TouchableOpacity>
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
    borderColor: '#E2E8F0',
    ...SHADOWS.card,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
  },
  counterBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  counterBoxDivider: {
    borderLeftWidth: 1,
    borderLeftColor: '#F1F5F9',
  },
  counterIconWrapper: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  counterNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0B3B82',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  counterLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    marginTop: 3,
    letterSpacing: 0.5,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    ...SHADOWS.small,
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
