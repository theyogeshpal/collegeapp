import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  StatusBar,
  Dimensions,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { feedApi } from '../services/api';
import { COLORS } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORIES = [
  'All',
  'Campus Retrospective',
  'Campus Life',
  'Forest Ecology',
  'Agro-Tech Journey',
  'Heritage & Roots',
  'Philanthropy & Giving',
];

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

export default function AllStoriesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStories = async () => {
    try {
      const res = await feedApi.getStories();
      const raw = res?.data || res || [];
      const list = Array.isArray(raw) ? raw : (raw.data || []);
      const formatted = list.map((s) => ({
        id: s.id,
        title: s.title || 'Untitled Story',
        category: s.category || 'Campus Life',
        author: s.author?.name || s.user?.name || 'Alumni Member',
        batch: s.author?.batch_year || s.user?.batch_year ? `Batch ${s.author?.batch_year || s.user?.batch_year}` : 'Alumni',
        readTime: '3 min read',
        date: getTimeAgo(s.created_at),
        summary: s.body ? s.body.replace(/<[^>]*>/g, '').substring(0, 140) + '...' : '',
        image: (typeof s.thumbnail === 'string' && s.thumbnail.startsWith('http')) ? { uri: s.thumbnail } : null,
      }));
      setStories(formatted);
    } catch (err) {
      console.warn('Failed to load all stories:', err);
      setStories([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, []);

  const filteredStories = useMemo(() => {
    let list = stories;

    if (selectedCategory !== 'All') {
      list = list.filter((item) => item.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.author.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
      );
    }

    return list;
  }, [stories, selectedCategory, searchQuery]);

  const handleReadStory = (item) => {
    router.push({
      pathname: '/story-detail',
      params: { id: item.id, title: item.title },
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      
      <View style={[styles.topBar, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>CAMPUS STORIES & VOICES</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/create-story')}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchStories();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        
        <View style={styles.heroCard}>
          <View style={styles.badgePill}>
            <Ionicons name="sparkles" size={12} color="#C89933" style={{ marginRight: 4 }} />
            <Text style={styles.badgePillText}>ALUMNI STORIES & VOICES</Text>
          </View>
          <Text style={styles.heroTitle}>Inspiring Stories & Journeys</Text>
          <Text style={styles.heroSubtitle}>
            Discover authentic memoirs, research breakthroughs, and life stories of UUHF graduates making an impact worldwide.
          </Text>
        </View>

        
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#64748B" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search stories, authors, topics..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryPillBtn, isActive && styles.categoryPillBtnActive]}
                onPress={() => setSelectedCategory(cat)}
                activeOpacity={0.8}
              >
                <Text style={[styles.categoryPillText, isActive && styles.categoryPillTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        
        <View style={styles.resultsCountRow}>
          <Text style={styles.resultsCountText}>
            Showing <Text style={{ fontWeight: '700', color: '#0B3B82' }}>{filteredStories.length}</Text> Stories
          </Text>
          {selectedCategory !== 'All' && (
            <TouchableOpacity onPress={() => setSelectedCategory('All')}>
              <Text style={styles.clearFilterText}>Reset filter</Text>
            </TouchableOpacity>
          )}
        </View>

        
        {loading && !refreshing ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0B3B82" />
            <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>
              Loading inspirational stories...
            </Text>
          </View>
        ) : filteredStories.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Ionicons name="book-outline" size={48} color="#CBD5E1" style={{ marginBottom: 10 }} />
            <Text style={styles.emptyTitle}>No Stories Found</Text>
            <Text style={styles.emptySubtitle}>Try searching with different keywords or reset category filters.</Text>
          </View>
        ) : (
          <View style={styles.storiesGrid}>
            {filteredStories.map((story) => (
              <TouchableOpacity
                key={story.id}
                style={styles.storyCard}
                activeOpacity={0.88}
                onPress={() => handleReadStory(story)}
              >
                
                <View style={styles.imageWrapper}>
                  {story.image ? (
                    <Image source={story.image} style={styles.storyImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.storyImage, { backgroundColor: '#071D3F', alignItems: 'center', justifyContent: 'center' }]}>
                      <Ionicons name="book-outline" size={32} color="#C89933" />
                    </View>
                  )}
                  <View style={styles.imageOverlayBadge}>
                    <Text style={styles.categoryBadgeText}>{story.category}</Text>
                  </View>
                </View>

                
                <View style={styles.storyBody}>
                  
                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={13} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.metaText}>{story.date}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="eye-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                      <Text style={styles.metaText}>{story.viewsCount} views</Text>
                    </View>
                  </View>

                  
                  <Text style={styles.storyTitle} numberOfLines={2}>
                    {story.title}
                  </Text>

                  
                  <Text style={styles.storySummary} numberOfLines={3}>
                    {story.summary}
                  </Text>

                  
                  <View style={styles.storyFooter}>
                    <View style={styles.authorWrap}>
                      <View style={styles.authorAvatarCircle}>
                        <Ionicons name="person" size={12} color="#0B3B82" />
                      </View>
                      <View>
                        <Text style={styles.authorName} numberOfLines={1}>
                          {story.author}
                        </Text>
                        <Text style={styles.authorBatch}>{story.batch}</Text>
                      </View>
                    </View>

                    <View style={styles.readMoreBtn}>
                      <Text style={styles.readMoreText}>Read Story</Text>
                      <Ionicons name="arrow-forward" size={13} color="#0B3B82" style={{ marginLeft: 3 }} />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        
        <View style={styles.shareCtaBox}>
          <View style={styles.shareCtaIconCircle}>
            <Ionicons name="create" size={24} color="#C89933" />
          </View>
          <Text style={styles.shareCtaTitle}>Have an Inspiring Story to Share?</Text>
          <Text style={styles.shareCtaText}>
            Inspire future generations of UUHF students and reconnect with fellow alumni by publishing your journey.
          </Text>
          <TouchableOpacity
            style={styles.shareCtaBtn}
            onPress={() => router.push('/create-story')}
            activeOpacity={0.85}
          >
            <Ionicons name="add-circle-outline" size={17} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.shareCtaBtnText}>Add Your Story</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.25)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    marginLeft: 12,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C89933',
    letterSpacing: 0.8,
  },
  topBarHomeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(200, 153, 51, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 0,
  },
  categoryScroll: {
    gap: 8,
    paddingBottom: 12,
  },
  categoryPillBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  categoryPillBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  resultsCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
    paddingHorizontal: 2,
  },
  resultsCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  clearFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
  },
  emptyStateContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginVertical: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  storiesGrid: {
    gap: 16,
    marginTop: 6,
  },
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  imageWrapper: {
    width: '100%',
    height: 180,
    backgroundColor: '#E2E8F0',
    position: 'relative',
  },
  storyImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlayBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(7, 29, 63, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  storyBody: {
    padding: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11,
    color: '#64748B',
  },
  storyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
    lineHeight: 22,
  },
  storySummary: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
    marginBottom: 12,
  },
  storyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  authorWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorAvatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  authorName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  authorBatch: {
    fontSize: 10,
    color: '#64748B',
  },
  readMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
  },
  readMoreText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  shareCtaBox: {
    backgroundColor: '#071D3F',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.3)',
  },
  shareCtaIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  shareCtaTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    textAlign: 'center',
  },
  shareCtaText: {
    fontSize: 12,
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 14,
  },
  shareCtaBtn: {
    backgroundColor: '#0B3B82',
    borderWidth: 1,
    borderColor: '#C89933',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  shareCtaBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
