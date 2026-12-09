import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  Share,
  Alert,
  Linking,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';
import { NEWS_PAGE_DATA } from '../../constants/newsData';
import NewsTabsBar from '../../components/news/NewsTabsBar';
import AppHeaderBar from '../../components/common/AppHeaderBar';
import { newsNoticeApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function NewsHubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);

  const [activeTab, setActiveTab] = useState('news'); // 'news' | 'notices'
  const [searchQuery, setSearchQuery] = useState('');
  const [liveNews, setLiveNews] = useState([]);
  const [liveNotices, setLiveNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { hero, noticeHero } = NEWS_PAGE_DATA;

  const fetchNewsAndNotices = async () => {
    try {
      const [newsRes, noticeRes] = await Promise.all([
        newsNoticeApi.getNews().catch(() => null),
        newsNoticeApi.getNotices().catch(() => null),
      ]);

      if (newsRes?.data) {
        const raw = Array.isArray(newsRes.data) ? newsRes.data : (newsRes.data.data || []);
        const mapped = raw.map((item) => {
          const d = item.created_at ? new Date(item.created_at) : new Date();
          return {
            id: item.id,
            title: item.title || 'University News',
            summary: item.details ? item.details.replace(/<[^>]*>/g, '').substring(0, 160) + '...' : '',
            description: item.details ? item.details.replace(/<[^>]*>/g, '').substring(0, 120) + '...' : '',
            category: item.category?.name || item.category || 'Gazette',
            day: String(d.getDate()).padStart(2, '0'),
            month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
            date: d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
            image: (typeof item.image === 'string' && item.image.startsWith('http'))
              ? { uri: item.image }
              : require('../../../assets/icon.png'),
            actionText: 'Read Full Story',
          };
        });
        setLiveNews(mapped);
      } else {
        setLiveNews([]);
      }

      if (noticeRes?.data) {
        const raw = Array.isArray(noticeRes.data) ? noticeRes.data : (noticeRes.data.data || []);
        const mapped = raw.map((n) => {
          const d = n.created_at ? new Date(n.created_at) : new Date();
          return {
            id: n.id,
            title: n.title || 'Administrative Notice',
            refNo: `VCSG/REG/${n.id}/2026`,
            category: n.category?.name || n.category || 'General Administration',
            date: d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
            urgent: n.status === 1,
            details: n.details ? n.details.replace(/<[^>]*>/g, '') : '',
            description: n.details ? n.details.replace(/<[^>]*>/g, '') : '',
            tagType: n.image ? 'attachment' : 'official',
            tagText: n.image ? 'Attachment Available' : 'Official Circular',
          };
        });
        setLiveNotices(mapped);
      } else {
        setLiveNotices([]);
      }
    } catch (err) {
      console.warn('Failed to load news & notices:', err);
      setLiveNews([]);
      setLiveNotices([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNewsAndNotices();
  }, []);

  const newsSource = liveNews;
  const noticesSource = liveNotices;

  // Filter news based on search query
  const filteredNews = useMemo(() => {
    if (!searchQuery.trim()) return newsSource;
    const q = searchQuery.toLowerCase();
    return newsSource.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [searchQuery, newsSource]);

  // Filter notices based on search query
  const filteredNotices = useMemo(() => {
    if (!searchQuery.trim()) return noticesSource;
    const q = searchQuery.toLowerCase();
    return noticesSource.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.refNo && item.refNo.toLowerCase().includes(q))
    );
  }, [searchQuery, noticesSource]);

  const handleOpenNewsDetail = (item) => {
    router.push({
      pathname: '/news-detail',
      params: { id: item.id },
    });
  };

  const handleOpenNoticeDetail = (notice) => {
    router.push({
      pathname: '/notice-detail',
      params: { id: notice.id },
    });
  };

  const handleNoticeDownload = async (notice) => {
    const pdfUrl = notice.pdfUrl || 'https://alumni.nccfdemo.com/storage/uploads/notice/7011743433691.pdf';
    try {
      const canOpen = await Linking.canOpenURL(pdfUrl);
      if (canOpen) {
        await Linking.openURL(pdfUrl);
        return;
      }
    } catch (e) {
    }
    Alert.alert(
      notice.title,
      `Official Circular: ${notice.refNo}\nDate: ${notice.date}\nFile: ${notice.fileType} (${notice.fileSize})\n\nInitiating secure download...`,
      [{ text: 'OK' }]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      
      <AppHeaderBar />

      
      <NewsTabsBar activeTab={activeTab} onSelectTab={setActiveTab} />

      
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchNewsAndNotices();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        {activeTab === 'news' ? (
          <>
            
            <LinearGradient
              colors={['#071D3F', '#0B3B82', '#1558B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroSection}
            >
              
              <View style={styles.heroBadge}>
                <Ionicons name="newspaper" size={11} color="#C89933" style={{ marginRight: 5 }} />
                <Text style={styles.heroBadgeText}>{hero.badge}</Text>
              </View>

              
              <Text style={styles.heroHeading}>
                {hero.title}{' '}
                <Text style={styles.heroHeadingHighlight}>{hero.titleHighlight}</Text>
              </Text>

              
              <Text style={styles.heroLead}>{hero.lead}</Text>

              
              {hero.latestDispatch && (
                <TouchableOpacity
                  style={styles.latestDispatchCard}
                  activeOpacity={0.9}
                  onPress={() => handleOpenNewsDetail({ id: hero.latestDispatch.id })}
                >
                  <View style={styles.dispatchHeaderRow}>
                    <View style={styles.dispatchTagBadge}>
                      <Text style={styles.dispatchTagText}>{hero.latestDispatch.tag}</Text>
                    </View>
                    <Text style={styles.dispatchDate}>{hero.latestDispatch.date}</Text>
                  </View>

                  <Text style={styles.dispatchTitle} numberOfLines={2}>
                    {hero.latestDispatch.title}
                  </Text>

                  <View style={styles.dispatchActionRow}>
                    <Text style={styles.dispatchActionText}>{hero.latestDispatch.linkText}</Text>
                    <Ionicons name="arrow-forward" size={12} color="#0B3B82" />
                  </View>
                </TouchableOpacity>
              )}
            </LinearGradient>

            
            <View style={styles.searchSection}>
              <View style={styles.searchBar}>
                <Ionicons name="search" size={17} color="#64748B" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search articles, research, MoUs..."
                  placeholderTextColor="#94A3B8"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            
            {!searchQuery.trim() && filteredNews.length > 0 && (
              <View style={styles.featuredSection}>
                <TouchableOpacity
                  style={styles.featuredCard}
                  activeOpacity={0.92}
                  onPress={() => handleOpenNewsDetail(filteredNews[0])}
                >
                  
                  <View style={styles.featuredImageWrap}>
                    <Image
                      source={filteredNews[0].image}
                      style={styles.featuredImage}
                      resizeMode="cover"
                    />

                    
                    <View style={styles.dateOverlayBadge}>
                      <Text style={styles.dateOverlayDay}>{filteredNews[0].day}</Text>
                      <Text style={styles.dateOverlayMonth}>{filteredNews[0].month}</Text>
                    </View>
                  </View>

                  
                  <View style={styles.featuredBody}>
                    <View style={styles.featuredMetaRow}>
                      <View style={styles.categoryPill}>
                        <Text style={styles.categoryPillText}>{filteredNews[0].category}</Text>
                      </View>
                      <View style={styles.metaDateRow}>
                        <Ionicons name="calendar-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                        <Text style={styles.metaDateText}>{filteredNews[0].date}</Text>
                      </View>
                    </View>

                    <Text style={styles.featuredTitle}>{filteredNews[0].title}</Text>
                    <Text style={styles.featuredSummary} numberOfLines={3}>
                      {filteredNews[0].summary}
                    </Text>

                    <TouchableOpacity
                      style={styles.readFullBtn}
                      activeOpacity={0.85}
                      onPress={() => handleOpenNewsDetail(filteredNews[0])}
                    >
                      <Text style={styles.readFullBtnText}>Read Full Story</Text>
                      <Ionicons name="arrow-forward" size={14} color="#FFFFFF" style={{ marginLeft: 6 }} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </View>
            )}

            
            <View style={styles.newsListSection}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>
                  {searchQuery ? `Search Results (${filteredNews.length})` : 'Recent Dispatches & Articles'}
                </Text>
              </View>

              {filteredNews.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="newspaper-outline" size={44} color="#94A3B8" />
                  <Text style={styles.emptyTitle}>No Articles Found</Text>
                  <Text style={styles.emptySub}>No news articles have been published yet.</Text>
                </View>
              ) : (
                (searchQuery.trim() ? filteredNews : filteredNews.slice(1)).map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.newsCard}
                    activeOpacity={0.9}
                    onPress={() => handleOpenNewsDetail(item)}
                  >
                    <View style={styles.newsCardImageWrap}>
                      <Image source={item.image} style={styles.newsCardImage} resizeMode="cover" />
                      
                      <View style={styles.dateOverlayBadgeSmall}>
                        <Text style={styles.dateOverlayDaySmall}>{item.day}</Text>
                        <Text style={styles.dateOverlayMonthSmall}>{item.month}</Text>
                      </View>
                    </View>

                    <View style={styles.newsCardBody}>
                      <View style={styles.newsCardMeta}>
                        <View style={styles.smallCategoryPill}>
                          <Text style={styles.smallCategoryPillText}>{item.category}</Text>
                        </View>
                        <Text style={styles.newsCardDate}>{item.date}</Text>
                      </View>

                      <Text style={styles.newsCardTitle} numberOfLines={2}>
                        {item.title}
                      </Text>

                      <Text style={styles.newsCardDesc} numberOfLines={2}>
                        {item.description}
                      </Text>

                      <View style={styles.newsCardFooter}>
                        <TouchableOpacity
                          style={styles.readMoreLink}
                          onPress={() => handleOpenNewsDetail(item)}
                        >
                          <Text style={styles.readMoreText}>{item.actionText || 'Read More'}</Text>
                          <Ionicons name="arrow-forward" size={13} color="#0B3B82" style={{ marginLeft: 4 }} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </>
        ) : (
          
          <>
            
            <LinearGradient
              colors={['#071D3F', '#0B3B82', '#1558B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroSection}
            >
              
              <View style={styles.heroBadge}>
                <Ionicons name="megaphone" size={11} color="#C89933" style={{ marginRight: 5 }} />
                <Text style={styles.heroBadgeText}>{noticeHero?.badge || 'OFFICIAL GAZETTE & NOTICES'}</Text>
              </View>

              
              <Text style={styles.heroHeading}>
                {noticeHero?.title || 'Notice'}{' '}
                <Text style={styles.heroHeadingHighlight}>{noticeHero?.titleHighlight || 'Board'}</Text>
              </Text>

              
              <Text style={styles.heroLead}>
                {noticeHero?.lead ||
                  'Authoritative notifications, institutional circulars, academic schedules, and administrative communiqués from Veer Chandra Singh Garhwali UUHF.'}
              </Text>

              
              {noticeHero?.floatingCard && (
                <TouchableOpacity
                  style={styles.noticeFloatingCard}
                  activeOpacity={0.9}
                  onPress={() => handleOpenNoticeDetail({ id: noticeHero.floatingCard.id })}
                >
                  <View style={styles.noticeFloatingHeaderRow}>
                    <View style={styles.officialCircularPill}>
                      <Ionicons name="pin" size={11} color="#FFFFFF" style={{ marginRight: 4 }} />
                      <Text style={styles.officialCircularPillText}>
                        {noticeHero.floatingCard.badge}
                      </Text>
                    </View>
                    <Text style={styles.noticeFloatingDate}>
                      {noticeHero.floatingCard.date}
                    </Text>
                  </View>

                  <Text style={styles.noticeFloatingTitle} numberOfLines={1}>
                    {noticeHero.floatingCard.title}
                  </Text>

                  <View style={styles.noticeFloatingBottomRow}>
                    <View style={styles.noticeAuthorityRow}>
                      <Ionicons name="business" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.noticeAuthorityText}>
                        {noticeHero.floatingCard.authority}
                      </Text>
                    </View>

                    <View style={styles.noticeDeskAction}>
                      <Text style={styles.noticeDeskActionText}>
                        {noticeHero.floatingCard.linkText || 'Notice Desk'}
                      </Text>
                      <Ionicons name="arrow-forward" size={12} color="#0B3B82" style={{ marginLeft: 3 }} />
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            </LinearGradient>

            
            <View style={styles.searchSection}>
              <View style={styles.searchBar}>
                <Ionicons name="search" size={17} color="#64748B" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search notices, circulars, ref no..."
                  placeholderTextColor="#94A3B8"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            
            <View style={styles.noticesGridContainer}>
              {filteredNotices.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="document-text-outline" size={44} color="#94A3B8" />
                  <Text style={styles.emptyTitle}>No Circulars Found</Text>
                  <Text style={styles.emptySub}>No notice matches your search criteria.</Text>
                </View>
              ) : (
                filteredNotices.map((notice) => (
                  <TouchableOpacity
                    key={notice.id}
                    style={styles.webNoticeCard}
                    activeOpacity={0.88}
                    onPress={() => handleOpenNoticeDetail(notice)}
                  >
                    
                    <View style={styles.webNoticeTopRow}>
                      
                      <View style={styles.informationBadge}>
                        <Ionicons name="information-circle" size={11} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.informationBadgeText}>{notice.category}</Text>
                      </View>

                      
                      <View style={styles.webNoticeDateRow}>
                        <Ionicons name="calendar" size={12} color="#F59E0B" style={{ marginRight: 4 }} />
                        <Text style={styles.webNoticeDateText}>{notice.date}</Text>
                      </View>
                    </View>

                    
                    <Text style={styles.webNoticeTitle}>{notice.title}</Text>

                    
                    <Text style={styles.webNoticeSubtitle} numberOfLines={2}>
                      {notice.subtitle || notice.description}
                    </Text>

                    
                    <View style={styles.webNoticeBottomRow}>
                      
                      {notice.tagType === 'attachment' ? (
                        <View style={styles.attachmentPill}>
                          <Ionicons name="attach" size={12} color="#2563EB" style={{ marginRight: 3 }} />
                          <Text style={styles.attachmentPillText}>{notice.tagText || 'Attachment Available'}</Text>
                        </View>
                      ) : (
                        <View style={styles.authorityPill}>
                          <Ionicons name="business-outline" size={12} color="#475569" style={{ marginRight: 4 }} />
                          <Text style={styles.authorityPillText}>{notice.tagText || notice.authority}</Text>
                        </View>
                      )}

                      
                      <TouchableOpacity
                        style={styles.viewCircularLink}
                        onPress={() => handleOpenNoticeDetail(notice)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.viewCircularText}>View Circular</Text>
                        <Ionicons name="arrow-forward" size={13} color="#0B3B82" style={{ marginLeft: 4 }} />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </>
        )}
        <View style={{ height: 36 }} />
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingBottom: 24,
  },

  /* 1. TOP NAVBAR */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 59, 130, 0.08)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F6F9FD',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.1)',
  },
  logoImage: {
    width: 26,
    height: 26,
  },
  brandInfo: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    fontSize: 10.5,
    color: '#64748B',
  },

  
  heroSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.4)',
    marginBottom: 12,
  },
  heroBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },
  heroHeading: {
    fontSize: 27,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 33,
    marginBottom: 8,
  },
  heroHeadingHighlight: {
    color: '#F7D58B',
  },
  heroLead: {
    fontSize: 13,
    lineHeight: 19,
    color: '#DCE7F5',
    marginBottom: 12,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  breadcrumbText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
  },

  /* Floating Top Card: Latest Dispatch */
  latestDispatchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    marginTop: 6,
    ...SHADOWS.medium,
    borderLeftWidth: 4,
    borderLeftColor: '#E11D48',
  },
  dispatchHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  dispatchTagBadge: {
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  dispatchTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#E11D48',
    letterSpacing: 0.5,
  },
  dispatchDate: {
    fontSize: 11,
    color: '#64748B',
  },
  dispatchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#071D3F',
    lineHeight: 18,
    marginBottom: 8,
  },
  dispatchActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dispatchActionText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* Search */
  searchSection: {
    paddingHorizontal: SPACING.lg,
    marginTop: -16,
    marginBottom: SPACING.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 44,
    ...SHADOWS.small,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#071D3F',
  },

  /* FEATURED CARD */
  featuredSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  featuredCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  featuredImageWrap: {
    height: 200,
    width: '100%',
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  dateOverlayBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 9,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  dateOverlayDay: {
    fontSize: 16,
    fontWeight: '900',
    color: '#071D3F',
  },
  dateOverlayMonth: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.5,
  },
  featuredBody: {
    padding: SPACING.lg,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.15)',
  },
  categoryPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.5,
  },
  metaDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaDateText: {
    fontSize: 11.5,
    color: '#64748B',
  },
  featuredTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#071D3F',
    lineHeight: 22,
    marginBottom: 8,
  },
  featuredSummary: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#475569',
    marginBottom: 14,
  },
  readFullBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    borderRadius: RADIUS.full,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
    ...SHADOWS.small,
  },
  readFullBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* NEWS LIST */
  newsListSection: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  sectionHeaderRow: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  newsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    marginBottom: 14,
    overflow: 'hidden',
    ...SHADOWS.small,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  newsCardImageWrap: {
    height: 140,
    width: '100%',
    position: 'relative',
  },
  newsCardImage: {
    width: '100%',
    height: '100%',
  },
  dateOverlayBadgeSmall: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 7,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  dateOverlayDaySmall: {
    fontSize: 13,
    fontWeight: '900',
    color: '#071D3F',
  },
  dateOverlayMonthSmall: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.5,
  },
  newsCardBody: {
    padding: 12,
  },
  newsCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  smallCategoryPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  smallCategoryPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B3B82',
  },
  newsCardDate: {
    fontSize: 11,
    color: '#94A3B8',
  },
  newsCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#071D3F',
    lineHeight: 19,
    marginBottom: 6,
  },
  newsCardDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 10,
  },
  newsCardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  readMoreLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMoreText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  
  noticesGridContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: 12,
  },
  webNoticeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#0B3B82',
    ...SHADOWS.small,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  webNoticeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  informationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  informationBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.5,
  },
  webNoticeDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  webNoticeDateText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  webNoticeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    lineHeight: 20,
    marginTop: 2,
    marginBottom: 4,
  },
  webNoticeSubtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16.5,
    marginBottom: 10,
  },
  webNoticeBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    paddingTop: 8,
  },
  attachmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.15)',
  },
  attachmentPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#2563EB',
  },
  authorityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  authorityPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  viewCircularLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewCircularText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* Floating Notice Card */
  noticeFloatingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    marginTop: 6,
    ...SHADOWS.medium,
    borderLeftWidth: 4,
    borderLeftColor: '#0B3B82',
  },
  noticeFloatingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  officialCircularPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071D3F',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  officialCircularPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  noticeFloatingDate: {
    fontSize: 11,
    color: '#64748B',
  },
  noticeFloatingTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#071D3F',
    lineHeight: 18,
    marginBottom: 6,
  },
  noticeFloatingBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  noticeAuthorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noticeAuthorityText: {
    fontSize: 11,
    color: '#64748B',
  },
  noticeDeskAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noticeDeskActionText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* Empty state */
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },

  /* Footer */
  footerSection: {
    backgroundColor: '#071D3F',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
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
