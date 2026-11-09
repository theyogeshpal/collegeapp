import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function AlumniCard({ alumnus }) {
  const handleViewProfile = () => {
    Alert.alert(
      alumnus.name,
      `${alumnus.name}\n${alumnus.batch}\n${alumnus.tag}\n${alumnus.description}`
    );
  };

  const handleCitationPress = () => {
    Alert.alert(
      'Official Citation',
      `Honoring ${alumnus.name} (${alumnus.batch})\n${alumnus.tag} • ${alumnus.description}\n\nConferred under the official university seal of VCSG UUHF.`
    );
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={handleViewProfile}
    >
      {/* Top Image Box */}
      <View style={styles.imageBox}>
        {alumnus.image ? (
          <Image source={alumnus.image} style={styles.alumnusPhoto} resizeMode="cover" />
        ) : (
          <View style={styles.initialAvatarBox}>
            <Text style={styles.initialAvatarText}>
              {alumnus.initials || alumnus.name.slice(0, 2).toUpperCase()}
            </Text>
            <Ionicons name="school" size={20} color="#F59E0B" style={{ marginTop: 6 }} />
          </View>
        )}

        {/* Top-Right Honoree Badge for Awards */}
        {alumnus.isHonoree && (
          <View style={styles.honoreeBadge}>
            <Ionicons name="ribbon" size={11} color="#854D0E" />
            <Text style={styles.honoreeText}>Honoree</Text>
          </View>
        )}

        {/* Batch Badge at Bottom-Left of Photo */}
        <View style={styles.batchBadge}>
          <Ionicons name="calendar" size={11} color="#F59E0B" />
          <Text style={styles.batchText}>{alumnus.batch}</Text>
        </View>
      </View>

      {/* Bottom Content Area */}
      <View style={styles.contentArea}>
        {/* Category Pill Tag (if available) */}
        {alumnus.tag ? (
          <View style={styles.tagPill}>
            {alumnus.tagIcon ? (
              <Ionicons name={alumnus.tagIcon} size={11} color="#D97706" style={{ marginRight: 5 }} />
            ) : (
              <View style={styles.tagDot} />
            )}
            <Text style={styles.tagText}>{alumnus.tag}</Text>
          </View>
        ) : null}

        {/* Alumnus Name */}
        <Text style={styles.nameText}>{alumnus.name}</Text>

        {/* Professional Description (if available) */}
        {alumnus.description ? (
          <Text style={styles.descText}>{alumnus.description}</Text>
        ) : null}

        {/* Official Citation Action Link */}
        {alumnus.citationUrl ? (
          <TouchableOpacity
            style={styles.citationRow}
            onPress={handleCitationPress}
            activeOpacity={0.7}
          >
            <Text style={styles.citationText}>View Official Citation</Text>
            <Ionicons name="arrow-forward" size={13} color={COLORS.primary} />
          </TouchableOpacity>
        ) : alumnus.college ? (
          <View style={styles.collegeRow}>
            <Ionicons name="business-outline" size={12} color={COLORS.primary} />
            <Text style={styles.collegeText}>{alumnus.college}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  imageBox: {
    width: '100%',
    height: 195,
    position: 'relative',
    backgroundColor: '#061838',
  },
  alumnusPhoto: {
    width: '100%',
    height: '100%',
  },
  initialAvatarBox: {
    width: '100%',
    height: '100%',
    backgroundColor: '#0E3672',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialAvatarText: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },
  honoreeBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF08A',
    borderWidth: 1,
    borderColor: '#FDE047',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  honoreeText: {
    color: '#854D0E',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  batchBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(8, 37, 82, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  batchText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  contentArea: {
    padding: SPACING.lg,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.pill,
    marginBottom: 8,
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F59E0B',
    marginRight: 5,
  },
  tagText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1E3A8A',
    letterSpacing: 0.2,
  },
  nameText: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 5,
  },
  descText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },
  collegeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  collegeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  citationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  citationText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
