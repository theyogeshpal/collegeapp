import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import { MARQUEE_ITEMS } from '../../constants/mockData';

export default function AlumniMarquee() {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {MARQUEE_ITEMS.map((item, index) => (
          <View key={index} style={styles.itemWrapper}>
            <View style={styles.dot} />
            <Text style={styles.itemText}>{item}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#EEF4FF',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#DBEAFE',
    paddingVertical: 6,
    marginBottom: SPACING.md,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  itemWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: RADIUS.full,
    backgroundColor: '#C89933',
  },
  itemText: {
    color: '#0B3B82',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
