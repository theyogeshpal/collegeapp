import React from 'react';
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
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { EVENTS_PAGE_DATA } from '../constants/eventsData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function StoryDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // Find story by ID, default to story-4 (From Campus Dreams to Professional Impact)
  const storyId = params.id || 'story-4';
  const story =
    EVENTS_PAGE_DATA.stories.find((s) => s.id === storyId) ||
    EVENTS_PAGE_DATA.stories[3]; // fallback to story-4

  const handleShare = async () => {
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
    if (story.url) {
      Linking.openURL(story.url);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Top Nav Bar */}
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
        {/* ========================================================
            1. MAGAZINE ARTICLE HERO (Centered Editorial)
           ======================================================== */}
        <View style={styles.heroWrap}>
          <LinearGradient
            colors={['#071D3F', '#0B3B82', '#1558B0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />

          <View style={styles.heroInner}>
            {/* Eyebrow Badge: ALUMNI STORY & CHRONICLE */}
            <View style={styles.eyebrowBadgePill}>
              <Ionicons name="brush-outline" size={12} color="#F7D58B" style={{ marginRight: 6 }} />
              <Text style={styles.eyebrowBadgeText}>
                {story.tag || 'ALUMNI STORY & CHRONICLE'}
              </Text>
            </View>

            {/* Main Article Title */}
            <Text style={styles.heroArticleTitle}>{story.title}</Text>

            {/* Author, Batch & Date Meta Row */}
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

            {/* Breadcrumb Row */}
            <View style={styles.breadcrumbRow}>
              <TouchableOpacity onPress={() => router.navigate('/(tabs)')}>
                <Ionicons name="home" size={12} color="#94A3B8" />
              </TouchableOpacity>
              <Text style={styles.breadcrumbSlash}>/</Text>
              <TouchableOpacity onPress={() => router.navigate('/(tabs)/events')}>
                <Text style={styles.breadcrumbLink}>Stories</Text>
              </TouchableOpacity>
              <Text style={styles.breadcrumbSlash}>/</Text>
              <Text style={styles.breadcrumbActive} numberOfLines={1}>
                {story.title}
              </Text>
            </View>
          </View>

          <View style={styles.heroBottomArch} />
        </View>

        {/* ========================================================
            2. MAIN ARTICLE PROSE & CONTENT
           ======================================================== */}
        <View style={styles.mainContent}>
          {/* Main Feature Image Banner */}
          <View style={styles.featureImageCard}>
            <Image source={story.image} style={styles.featureImage} resizeMode="cover" />
          </View>

          {/* Editorial Prose Body */}
          <View style={styles.proseCard}>
            {/* Paragraph 1 */}
            {story.paragraphs && story.paragraphs[0] && (
              <Text style={styles.proseParagraph}>{story.paragraphs[0]}</Text>
            )}

            {/* Paragraph 2 */}
            {story.paragraphs && story.paragraphs[1] && (
              <Text style={styles.proseParagraph}>{story.paragraphs[1]}</Text>
            )}

            {/* Pull Quote Block */}
            {story.quote && (
              <View style={styles.pullQuoteBox}>
                <Text style={styles.pullQuoteText}>{story.quote}</Text>
              </View>
            )}

            {/* Paragraph 3 / Conclusion */}
            {story.ending && (
              <Text style={styles.proseParagraph}>{story.ending}</Text>
            )}

            {/* Bottom Actions Row */}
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

  /* HERO */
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
