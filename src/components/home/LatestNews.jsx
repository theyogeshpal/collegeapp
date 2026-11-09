import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { COMMUNITY_NEWS } from '../../constants/mockData';
import SectionHeader from '../common/SectionHeader';

export default function LatestNews() {
  const router = useRouter();

  const handleNewsPress = (item) => {
    router.push({
      pathname: '/news-detail',
      params: { id: item.id || 'news-1' },
    });
  };

  const handleExploreAll = () => {
    router.navigate('/(tabs)/hub');
  };

  return (
    <View style={styles.container}>
      {/* 1. Header with Scholar Icon and Explore All Action */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <SectionHeader
            badge="JOURNALISM & UPDATES"
            icon="school"
            align="left"
            title="News & Views from Our Community"
            subtitle="Explore insights, achievements, and perspectives from UUHF campus."
          />
        </View>

        <TouchableOpacity
          style={styles.exploreAllBtn}
          onPress={handleExploreAll}
          activeOpacity={0.8}
        >
          <Text style={styles.exploreAllText}>Explore All News</Text>
          <Ionicons name="arrow-forward" size={12} color="#1558B0" />
        </TouchableOpacity>
      </View>

      {/* 2. Horizontal Scrollable Cards matching Website Screenshot */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {(COMMUNITY_NEWS || []).map((news) => (
          <TouchableOpacity
            key={news.id}
            style={styles.newsCard}
            activeOpacity={0.88}
            onPress={() => handleNewsPress(news)}
          >
            {/* Top Thumbnail with Floating Date Pill on Bottom-Right */}
            <View style={styles.thumbWrapper}>
              <Image source={news.image} style={styles.thumbnail} resizeMode="cover" />
              <View style={styles.datePill}>
                <Ionicons name="calendar-outline" size={10.5} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.dateText}>{news.date}</Text>
              </View>
            </View>

            {/* Bottom Content Area: Category + Title + Action Link (NO description as per web) */}
            <View style={styles.detailsColumn}>
              {/* Category Pill Tag */}
              <View style={styles.categoryBadgeWrap}>
                <Text style={styles.categoryBadge}>{news.category}</Text>
              </View>

              {/* News Title */}
              <Text style={styles.newsTitle} numberOfLines={2}>
                {news.title}
              </Text>

              {/* Action Link matching web */}
              <View style={styles.readArticleRow}>
                <Text style={styles.readArticleText}>{news.actionText || 'Read Full Article'}</Text>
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
  headerRow: {
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xs,
  },
  headerLeft: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  exploreAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: '#1558B0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginTop: 2,
    backgroundColor: '#FFFFFF',
  },
  exploreAllText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#1558B0',
  },
  scrollList: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: 6,
    paddingTop: 4,
  },
  newsCard: {
    width: 255,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
    ...SHADOWS.card,
  },
  thumbWrapper: {
    width: '100%',
    height: 145,
    position: 'relative',
    backgroundColor: '#0F2856',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  datePill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  dateText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  detailsColumn: {
    padding: 14,
    flex: 1,
    justifyContent: 'space-between',
  },
  categoryBadgeWrap: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.xs,
    marginBottom: 8,
  },
  categoryBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1558B0',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  newsTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 19,
    marginBottom: 12,
    minHeight: 38,
  },
  readArticleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 'auto',
  },
  readArticleText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1558B0',
  },
});
