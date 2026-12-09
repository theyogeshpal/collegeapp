import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import SectionHeader from '../common/SectionHeader';
import { feedApi } from '../../services/api';

const getTimeAgo = (dateStr) => {
  if (!dateStr) return '1 year ago';
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.max(0, Math.floor((now - date) / 1000));
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDays = Math.floor(diffHr / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    const diffWeeks = Math.floor(diffDays / 7);
    if (diffDays < 30) return `${diffWeeks} ${diffWeeks === 1 ? 'week' : 'weeks'} ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffDays < 365) return `${diffMonths} ${diffMonths === 1 ? 'month' : 'months'} ago`;
    const diffYears = Math.floor(diffDays / 365);
    return `${diffYears} ${diffYears === 1 ? 'year' : 'years'} ago`;
  } catch (e) {
    return '1 year ago';
  }
};

const DEFAULT_STORY_IMAGES = [
  require('../../../assets/images/stories/story1_lane_of_memories.jpg'),
  require('../../../assets/images/stories/story2_hori_night.jpg'),
  require('../../../assets/images/stories/story3_forests_and_food.jpg'),
];

export default function AlumniVoices() {
  const router = useRouter();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchStories = async () => {
      try {
        const res = await feedApi.getStories();
        const raw = res?.data || res || [];
        const list = Array.isArray(raw) ? raw : (raw.data || []);
        if (isMounted && list.length > 0) {
          const mapped = list.map((s, idx) => ({
            id: s.id,
            title: s.title || 'Alumni Story',
            author: s.author?.name || s.user?.name || 'Alumni Member',
            date: getTimeAgo(s.created_at),
            image: (typeof s.thumbnail === 'string' && s.thumbnail.startsWith('http'))
              ? { uri: s.thumbnail }
              : DEFAULT_STORY_IMAGES[idx % DEFAULT_STORY_IMAGES.length],
          }));
          setStories(mapped);
          return;
        }
      } catch (err) {
        console.warn('Failed to load live stories:', err);
      }

      if (isMounted) {
        setStories([]);
      }
    };

    fetchStories().finally(() => {
      if (isMounted) setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleReadStory = (story) => {
    router.push({
      pathname: '/story-detail',
      params: {
        id: String(story.id),
      },
    });
  };

  if (!loading && stories.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <SectionHeader
        badge="ALUMNI VOICES"
        icon="school"
        title="Inspiring Stories & Journeys"
        subtitle="Discover the impactful journeys, leadership milestones, and life stories of UUHF graduates making a difference worldwide."
      />

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color="#0B3B82" />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollList}
        >
          {stories.map((story) => (
            <TouchableOpacity
              key={story.id}
              style={styles.storyCard}
              activeOpacity={0.88}
              onPress={() => handleReadStory(story)}
            >
              <View style={styles.thumbnailWrapper}>
                <Image source={story.image} style={styles.thumbnailImage} resizeMode="cover" />
              </View>

              <View style={styles.contentWrap}>
                <View style={styles.dateRow}>
                  <Ionicons name="time-outline" size={12} color="#1558B0" style={styles.calendarIcon} />
                  <Text style={styles.dateText}>
                    {story.date}
                    {story.author ? (
                      <Text style={styles.authorText}> • {story.author}</Text>
                    ) : null}
                  </Text>
                </View>

                <Text style={styles.storyTitle} numberOfLines={2}>
                  {story.title}
                </Text>

                <View style={styles.readMoreRow}>
                  <Text style={styles.readMoreText}>Read Full Story</Text>
                  <Ionicons name="arrow-forward" size={12} color="#1558B0" />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xxl,
  },
  loadingWrap: {
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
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
