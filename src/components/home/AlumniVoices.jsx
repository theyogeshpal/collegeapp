import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { INSPIRING_STORIES } from '../../constants/mockData';
import SectionHeader from '../common/SectionHeader';

export default function AlumniVoices() {
  const router = useRouter();

  const handleReadStory = (story) => {
    // Navigate to story detail with id (mapped from INSPIRING_STORIES id to story-N)
    router.push({
      pathname: '/story-detail',
      params: {
        id: `story-${story.id}`,
      },
    });
  };

  return (
    <View style={styles.container}>
      {/* Section Header with Scholar Hat Icon */}
      <SectionHeader
        badge="ALUMNI VOICES"
        icon="school"
        title="Inspiring Stories & Journeys"
        subtitle="Discover the impactful journeys, leadership milestones, and life stories of UUHF graduates making a difference worldwide."
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {(INSPIRING_STORIES || []).map((story) => (
          <TouchableOpacity
            key={story.id}
            style={styles.storyCard}
            activeOpacity={0.88}
            onPress={() => handleReadStory(story)}
          >
            {/* 1. Top Story Image matching live website */}
            <View style={styles.thumbnailWrapper}>
              <Image source={story.image} style={styles.thumbnailImage} resizeMode="cover" />
            </View>

            {/* 2. Content Box: Date with Calendar icon + Title + Read Full Story CTA (No description as per web) */}
            <View style={styles.contentWrap}>
              {/* Date & Author Row */}
              <View style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={12} color="#1558B0" style={styles.calendarIcon} />
                <Text style={styles.dateText}>
                  {story.date}
                  {story.author ? (
                    <Text style={styles.authorText}> • {story.author}</Text>
                  ) : null}
                </Text>
              </View>

              {/* Title */}
              <Text style={styles.storyTitle} numberOfLines={2}>
                {story.title}
              </Text>

              {/* CTA Link matching website */}
              <View style={styles.readMoreRow}>
                <Text style={styles.readMoreText}>Read Full Story</Text>
                <Ionicons name="arrow-forward" size={12} color="#1558B0" />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xxl,
  },
  scrollList: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: 6,
  },
  storyCard: {
    width: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  thumbnailWrapper: {
    width: '100%',
    height: 145,
    backgroundColor: '#0F2856',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  contentWrap: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    flex: 1,
    justifyContent: 'space-between',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  calendarIcon: {
    marginRight: 5,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1558B0',
  },
  authorText: {
    color: '#64748B',
    fontWeight: '600',
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 19,
    marginBottom: 12,
    minHeight: 38,
  },
  readMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 'auto',
  },
  readMoreText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1558B0',
  },
});
