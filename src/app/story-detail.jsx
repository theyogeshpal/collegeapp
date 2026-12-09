import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Dimensions,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { feedApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

export default function StoryDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        if (params.id) {
          const res = await feedApi.getStoryDetail(params.id);
          const data = res?.data || res;
          if (data && data.title) {
            setStory({
              id: data.id,
              title: data.title,
              author: data.author?.name || data.user?.name || 'Alumni Member',
              batch: data.author?.batch_year ? `Batch ${data.author.batch_year}` : 'Alumni',
              category: 'Alumni Reflections',
              date: getTimeAgo(data.created_at),
              readTime: '3 min read',
              image: (typeof data.thumbnail === 'string' && data.thumbnail.startsWith('http'))
                ? { uri: data.thumbnail }
                : require('../../assets/icon.png'),
              body: data.body ? data.body.replace(/<[^>]*>/g, '') : '',
              url: `https://alumni.nccfdemo.com/stories/${data.slug || data.id}`,
            });
            return;
          }
        }
      } catch (err) {
        console.warn('Failed to load story detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [params.id]);

  const handleShare = async () => {
    if (!story) return;
    try {
      await Share.share({
        message: `${story.title} by ${story.author || 'VCSG UUHF Alumni'}. Read full story: ${story.url}`,
        url: story.url,
        title: story.title,
      });
    } catch (e) {
      // ignore
    }
  };

  const handleOpenWeb = () => {
    if (story?.url) {
      Linking.openURL(story.url);
    }
  };

  if (loading) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0B3B82" />
        <Text style={{ marginTop: 14, color: '#64748B', fontSize: 14, fontWeight: '500' }}>
          Loading story details...
        </Text>
      </View>
    );
  }

  if (!story) {
    return (
      <View style={styles.screen}>
        <View style={[styles.topNav, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
          <TouchableOpacity style={styles.navBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.navTitle}>Story Details</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Ionicons name="book-outline" size={54} color="#94A3B8" />
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 12 }}>
            Story Not Found
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 6, lineHeight: 18 }}>
            The requested story could not be found or has been removed from the portal.
          </Text>
          <TouchableOpacity
            style={{ marginTop: 20, backgroundColor: '#0B3B82', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 }}
            onPress={() => router.back()}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      
      <View style={[styles.topNav, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.navBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.navTitle} numberOfLines={1}>
          Alumni Story
        </Text>

        <View style={styles.navActions}>
          <TouchableOpacity style={styles.navBtn} onPress={handleShare} activeOpacity={0.8}>
            <Ionicons name="share-social-outline" size={19} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={handleOpenWeb} activeOpacity={0.8}>
            <Ionicons name="globe-outline" size={19} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.heroWrap}>
          <LinearGradient
            colors={['#071D3F', '#0B3B82', '#1558B0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />

          <View style={styles.heroInner}>
            
            <View style={styles.eyebrowBadgePill}>
              <Ionicons name="brush-outline" size={12} color="#F7D58B" style={{ marginRight: 6 }} />
              <Text style={styles.eyebrowBadgeText}>
                {story.tag || 'ALUMNI STORY & CHRONICLE'}
              </Text>
            </View>

            
            <Text style={styles.heroArticleTitle}>{story.title}</Text>

            
            <View style={styles.metaRow}>
              {story.author && (
                <View style={styles.authorBadge}>
                  <View style={styles.authorAvatarCircle}>
                    <Ionicons name="school" size={12} color="#0B3B82" />
                  </View>
                  <Text style={styles.authorNameText}>{story.author}</Text>
                  {story.batch && (
                    <View style={styles.batchPill}>
                      <Text style={styles.batchPillText}>{story.batch}</Text>
                    </View>
                  )}
                </View>
              )}

              <View style={styles.dateMetaItem}>
                <Text style={styles.dotSeparator}>•</Text>
                <Ionicons name="calendar-outline" size={12} color="rgba(255, 255, 255, 0.7)" style={{ marginRight: 4 }} />
                <Text style={styles.dateMetaText}>{story.date}</Text>
              </View>
            </View>
          </View>

          <View style={styles.heroBottomArch} />
        </View>

        
        <View style={styles.mainContent}>
          
          <View style={styles.featureImageCard}>
            <Image source={story.image} style={styles.featureImage} resizeMode="cover" />
          </View>

          
          <View style={styles.proseCard}>
            
            {story.paragraphs && story.paragraphs[0] && (
              <Text style={styles.proseParagraph}>{story.paragraphs[0]}</Text>
            )}

            
            {story.paragraphs && story.paragraphs[1] && (
              <Text style={styles.proseParagraph}>{story.paragraphs[1]}</Text>
            )}

            
            {story.quote && (
              <View style={styles.pullQuoteBox}>
                <Text style={styles.pullQuoteText}>{story.quote}</Text>
              </View>
            )}

            
            {story.ending && (
              <Text style={styles.proseParagraph}>{story.ending}</Text>
            )}

            
            <View style={styles.divider} />
            <View style={styles.bottomNavRow}>
              <TouchableOpacity
                style={styles.backBtnOutline}
                onPress={() => router.back()}
                activeOpacity={0.8}
              >
                <Ionicons name="arrow-back" size={15} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.backBtnText}>Back to All Stories</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.homeBtnPill}
                onPress={() => router.navigate('/(tabs)')}
                activeOpacity={0.8}
              >
                <Ionicons name="home-outline" size={14} color="#64748B" style={{ marginRight: 5 }} />
                <Text style={styles.homeBtnText}>Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  /* TOP NAV */
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#071D3F',
    paddingHorizontal: SPACING.md,
    paddingBottom: 10,
    zIndex: 10,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    marginHorizontal: 10,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  
  heroWrap: {
    position: 'relative',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: 36,
    overflow: 'hidden',
    backgroundColor: '#071D3F',
  },
  heroInner: {
    zIndex: 3,
    alignItems: 'center',
    textAlign: 'center',
  },
  eyebrowBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 4.5,
    borderRadius: RADIUS.full,
    marginBottom: 12,
  },
  eyebrowBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  heroArticleTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 33,
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  authorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  authorAvatarCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  authorNameText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  batchPill: {
    backgroundColor: 'rgba(11, 59, 130, 0.7)',
    borderRadius: RADIUS.full,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    marginLeft: 6,
  },
  batchPillText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#BFDBFE',
  },
  dateMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dotSeparator: {
    color: 'rgba(255, 255, 255, 0.5)',
    marginRight: 6,
    fontSize: 12,
  },
  dateMetaText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    maxWidth: '96%',
  },
  breadcrumbSlash: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 11,
  },
  breadcrumbLink: {
    fontSize: 11,
    color: '#BFDBFE',
    fontWeight: '600',
  },
  breadcrumbActive: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
    maxWidth: 140,
  },
  heroBottomArch: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 18,
    backgroundColor: '#F6F9FD',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    zIndex: 2,
  },

  /* MAIN CONTENT */
  mainContent: {
    paddingHorizontal: SPACING.md,
    marginTop: -8,
    gap: 16,
  },
  featureImageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    elevation: 3,
  },
  featureImage: {
    width: '100%',
    height: 220,
  },
  proseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    elevation: 2,
  },
  proseParagraph: {
    fontSize: 14.5,
    lineHeight: 24,
    color: '#334155',
    marginBottom: 16,
  },
  pullQuoteBox: {
    backgroundColor: '#F8FAFC',
    borderLeftWidth: 4,
    borderLeftColor: '#0B3B82',
    padding: 16,
    borderRadius: 12,
    marginVertical: 14,
  },
  pullQuoteText: {
    fontSize: 15,
    fontStyle: 'italic',
    color: '#0B1930',
    lineHeight: 22,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginTop: 10,
    marginBottom: 16,
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  backBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  homeBtnPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  homeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
});
