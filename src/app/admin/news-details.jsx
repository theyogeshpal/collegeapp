import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  StatusBar,
  Share,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiClient } from '../../services/api/client';

export default function AdminNewsDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const articleId = params?.id;
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewsDetail = async () => {
      if (!articleId) {
        setLoading(false);
        return;
      }
      try {
        const res = await apiClient.get(`/news/${articleId}`);
        const data = res?.data || res;
        setArticle(data);
      } catch (err) {
        console.log('Error fetching news detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNewsDetail();
  }, [articleId]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin/manage-news');
    }
  };

  const handleShare = async () => {
    if (!article) return;
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}\n\nCategory: ${article.category || 'General'}\nDate: ${article.created_at || ''}\n\nOfficial Release - Veer Chandra Singh Garhwali Uttarakhand University of Horticulture & Forestry`,
      });
    } catch (e) {
      // Ignore share dismissal
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>News Details</Text>
            <Text style={styles.headerSub}>Official Institutional Release</Text>
          </View>
          <TouchableOpacity style={styles.shareHeaderBtn} onPress={handleShare} activeOpacity={0.8}>
            <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0B3B82" />
          </View>
        ) : !article ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <Ionicons name="newspaper-outline" size={48} color="#CBD5E1" />
            <Text style={{ marginTop: 12, fontSize: 16, color: '#64748B', fontWeight: '600' }}>
              News article not found
            </Text>
          </View>
        ) : (
          
          <View style={styles.articleCard}>
            
            <View style={styles.authorMetaRow}>
              <View style={styles.authorAvatarCircle}>
                <Ionicons name="person" size={16} color="#0B3B82" />
              </View>

              <Text style={styles.authorNameText}>{article.author || 'Admin'}</Text>

              {article.category && (
                <View style={styles.categoryPill}>
                  <Text style={styles.categoryPillText}>{article.category}</Text>
                </View>
              )}

              <Text style={styles.articleDateText}>{article.created_at || ''}</Text>
            </View>

            
            <Text style={styles.articleHeadline}>{article.title}</Text>

            
            {article.image && (
              <View style={styles.bannerImageContainer}>
                <Image
                  source={{ uri: article.image }}
                  style={styles.bannerImage}
                  resizeMode="cover"
                />
              </View>
            )}

            
            <View style={styles.bodyContentContainer}>
              <Text style={styles.paragraphBody}>
                {article.details || article.description || ''}
              </Text>
            </View>

            
            <View style={styles.articleFooterControls}>
              <TouchableOpacity
                style={styles.backToNewsBtn}
                onPress={handleBack}
                activeOpacity={0.8}
              >
                <Ionicons name="arrow-back" size={15} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.backToNewsBtnText}>Back to News</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shareArticleBtn}
                onPress={handleShare}
                activeOpacity={0.8}
              >
                <Ionicons name="share-social-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.shareArticleBtnText}>Share Release</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },

  // Academic Header
  header: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
  },
  shareHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Main Scroll
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  articleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  // Author & Meta Row
  authorMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  authorAvatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  authorNameText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  categoryPill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  articleDateText: {
    fontSize: 12,
    color: '#64748B',
  },

  // Headline
  articleHeadline: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 28,
    letterSpacing: -0.3,
    marginBottom: 16,
  },

  // Banner
  bannerImageContainer: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    marginBottom: 18,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },

  // Body content
  bodyContentContainer: {
    gap: 12,
  },
  paragraphLead: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 22,
  },
  paragraphBody: {
    fontSize: 13.5,
    color: '#334155',
    lineHeight: 22,
  },

  // Footer Controls
  articleFooterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  backToNewsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  backToNewsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  shareArticleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  shareArticleBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
