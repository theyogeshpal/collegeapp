import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { newsNoticeApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function NewsDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        if (params?.id) {
          const res = await newsNoticeApi.getNewsDetail(params.id);
          const data = res?.data || res;
          if (data && data.title) {
            setArticle({
              id: data.id,
              title: data.title,
              category: data.category?.name || data.category || 'Gazette Dispatch',
              date: data.created_at || 'Recent',
              author: data.author?.name || data.author || 'University Administration',
              readTime: '3 min read',
              image: (typeof data.image === 'string' && data.image.startsWith('http'))
                ? { uri: data.image }
                : require('../../assets/icon.png'),
              body: data.details ? data.details.replace(/<[^>]*>/g, '') : '',
              lead: data.details ? data.details.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : '',
            });
            return;
          }
        }
      } catch (err) {
        console.warn('Failed to load news detail from API:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [params?.id]);

  const handleShare = async () => {
    if (!article) return;
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}\n\nRead official VCSG UUHF dispatch:\nhttps://alumni.nccfdemo.com/news`,
      });
    } catch (e) {
      // Ignore share cancellation
    }
  };

  const handleBackToNews = () => {
    router.back();
  };

  const handleViewNoticeBoard = () => {
    router.navigate('/(tabs)/hub');
  };

  if (loading) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0B3B82" />
        <Text style={{ marginTop: 14, color: '#64748B', fontSize: 14, fontWeight: '500' }}>
          Loading news article...
        </Text>
      </View>
    );
  }

  if (!article) {
    return (
      <View style={styles.screen}>
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackToNews}>
            <Ionicons name="arrow-back" size={20} color="#0B3B82" />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Gazette Dispatch</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Ionicons name="newspaper-outline" size={54} color="#94A3B8" />
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 12 }}>
            Article Not Found
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 6, lineHeight: 18 }}>
            The requested news article could not be found or has been removed from the portal.
          </Text>
          <TouchableOpacity
            style={{ marginTop: 20, backgroundColor: '#0B3B82', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 }}
            onPress={handleBackToNews}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>

        <Text style={styles.navBarTitle} numberOfLines={1}>
          News Detail
        </Text>

        <TouchableOpacity
          style={styles.shareButton}
          onPress={handleShare}
          activeOpacity={0.8}
        >
          <Ionicons name="share-social-outline" size={20} color="#071D3F" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <LinearGradient
          colors={['#071D3F', '#0B3B82', '#1558B0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          
          <View style={styles.heroBadgeRow}>
            <View style={styles.goldBadge}>
              <Ionicons name="rocket-outline" size={11} color="#F7D58B" style={{ marginRight: 5 }} />
              <Text style={styles.goldBadgeText}>
                {article.category?.toUpperCase() || 'RESEARCH AND INNOVATION'}
              </Text>
            </View>
          </View>

          
          <Text style={styles.heroTitle}>{article.title}</Text>

          
          <View style={styles.heroMetaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar" size={13} color="#F7D58B" style={{ marginRight: 5 }} />
              <Text style={styles.metaText}>{article.date || 'April 26, 2025'}</Text>
            </View>

            <Text style={styles.metaDot}>•</Text>

            <View style={styles.metaItem}>
              <Ionicons name="business" size={13} color="#F7D58B" style={{ marginRight: 5 }} />
              <Text style={styles.metaText}>
                {article.authority || 'VCSG UUHF Institutional Release'}
              </Text>
            </View>
          </View>
        </LinearGradient>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.bannerImageWrap}>
            <Image
              source={article.image}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          </View>

          
          <View style={styles.bodyContentWrap}>
            {(article.content || [article.description]).map((para, idx) => (
              <Text key={idx} style={styles.paragraphText}>
                {para}
              </Text>
            ))}

            
            {article.highlights && article.highlights.length > 0 && (
              <View style={styles.highlightsBox}>
                <Text style={styles.highlightsHeader}>Key Partnership Highlights</Text>
                {article.highlights.map((item, idx) => (
                  <View key={idx} style={styles.highlightBulletRow}>
                    <Ionicons name="checkmark-circle" size={14} color="#10B981" style={{ marginRight: 7, marginTop: 1 }} />
                    <Text style={styles.highlightText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          
          <View style={styles.bottomActionsRow}>
            <TouchableOpacity
              style={styles.backToNewsBtn}
              activeOpacity={0.85}
              onPress={handleBackToNews}
            >
              <Ionicons name="arrow-back" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
              <Text style={styles.backToNewsBtnText}>Back to All News</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.viewNoticeBoardBtn}
              activeOpacity={0.85}
              onPress={handleViewNoticeBoard}
            >
              <Ionicons name="document-text-outline" size={14} color="#475569" style={{ marginRight: 6 }} />
              <Text style={styles.viewNoticeBoardBtnText}>View Notice Board</Text>
            </TouchableOpacity>
          </View>
        </View>

        
        <View style={styles.footerSection}>
          <Image
            source={UNIVERSITY_INFO.logoImage}
            style={styles.footerLogo}
            resizeMode="contain"
          />
          <Text style={styles.footerBrand}>VCSG UUHF ALUMNI ASSOCIATION</Text>
          <Text style={styles.footerCampus}>Bharsar, Pauri Garhwal, Uttarakhand</Text>
          <Text style={styles.footerCopyright}>
            © {new Date().getFullYear()} Uttarakhand University of Horticulture & Forestry
          </Text>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 59, 130, 0.08)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.3,
  },
  shareButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl + 10,
  },
  heroBadgeRow: {
    marginBottom: 10,
  },
  goldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.5)',
  },
  goldBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 30,
    marginBottom: 12,
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#F7D58B',
    fontWeight: '600',
  },
  metaDot: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  breadcrumbItem: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  breadcrumbSlash: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.4)',
  },
  breadcrumbActive: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F7D58B',
    maxWidth: 160,
  },

  /* MAIN CARD CONTAINER */
  cardContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: SPACING.md,
    marginTop: -22,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  bannerImageWrap: {
    height: 210,
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    marginBottom: 16,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },

  /* Description Body */
  bodyContentWrap: {
    marginBottom: 16,
  },
  paragraphText: {
    fontSize: 13.5,
    lineHeight: 21,
    color: '#334155',
    marginBottom: 12,
  },
  highlightsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 6,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  highlightsHeader: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  highlightBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 5,
  },
  highlightText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#475569',
  },

  /* Dual Actions */
  bottomActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  backToNewsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#0B3B82',
    borderRadius: 8,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  backToNewsBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  viewNoticeBoardBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  viewNoticeBoardBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },

  /* Footer */
  footerSection: {
    backgroundColor: '#071D3F',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.xxl,
  },
  footerLogo: {
    width: 38,
    height: 38,
    marginBottom: 8,
  },
  footerBrand: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  footerCampus: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginBottom: 8,
  },
  footerCopyright: {
    fontSize: 9.5,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
  },
});
