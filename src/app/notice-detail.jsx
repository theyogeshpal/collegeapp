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
  Alert,
  Linking,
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

export default function NoticeDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotice = async () => {
      try {
        if (params?.id) {
          const res = await newsNoticeApi.getNoticeDetail(params.id);
          const data = res?.data || res;
          if (data && data.title) {
            setNotice({
              id: data.id,
              title: data.title,
              refNo: `VCSG/REG/${data.id}/2026`,
              category: data.category?.name || data.category || 'General Administration',
              date: data.created_at || 'Recent',
              fullDate: data.created_at || 'Recent',
              authority: data.author?.name || data.author || 'Office of the Registrar',
              details: data.details ? data.details.replace(/<[^>]*>/g, '') : '',
              urgent: data.status === 1,
              pdfUrl: (typeof data.image === 'string' && data.image.startsWith('http')) ? data.image : null,
            });
            return;
          }
        }
      } catch (err) {
        console.warn('Failed to load notice detail from API:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotice();
  }, [params?.id]);

  const handleShare = async () => {
    if (!notice) return;
    try {
      await Share.share({
        title: notice.title,
        message: `VCSG UUHF Official Gazette: ${notice.title}\nDate: ${notice.fullDate || notice.date}\nAuthority: ${notice.authority}\n\nRead original circular at:\nhttps://alumni.nccfdemo.com/our-notice`,
      });
    } catch (e) {
      // Ignore share cancellation
    }
  };

  const handleViewAttachment = async () => {
    const pdfUrl = notice?.pdfUrl || 'https://alumni.nccfdemo.com/storage/uploads/notice/7011743433691.pdf';
    try {
      const canOpen = await Linking.canOpenURL(pdfUrl);
      if (canOpen) {
        await Linking.openURL(pdfUrl);
        return;
      }
    } catch (e) {
    }
    Alert.alert(
      'Official Attachment',
      `Opening signed circular: ${notice?.refNo || 'circular'}.pdf\nIssuing Authority: ${notice?.authority || 'University'}`
    );
  };

  const handleBrowseNewsroom = () => {
    router.navigate('/(tabs)/hub');
  };

  if (loading) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0B3B82" />
        <Text style={{ marginTop: 14, color: '#64748B', fontSize: 14, fontWeight: '500' }}>
          Loading official circular...
        </Text>
      </View>
    );
  }

  if (!notice) {
    return (
      <View style={styles.screen}>
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#071D3F" />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>University Gazette</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Ionicons name="document-text-outline" size={54} color="#94A3B8" />
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 12 }}>
            Circular Not Found
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 6, lineHeight: 18 }}>
            The requested university circular could not be found or has expired.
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
      
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>

        <Text style={styles.navBarTitle} numberOfLines={1}>
          Notice Detail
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
              <Ionicons name="megaphone" size={11} color="#F7D58B" style={{ marginRight: 5 }} />
              <Text style={styles.goldBadgeText}>{notice.category || 'INFORMATION'}</Text>
            </View>
          </View>

          
          <Text style={styles.heroTitle}>{notice.title}</Text>

          
          <View style={styles.heroMetaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar" size={13} color="#F7D58B" style={{ marginRight: 5 }} />
              <Text style={styles.metaText}>{notice.fullDate || notice.date}</Text>
            </View>

            <Text style={styles.metaDot}>•</Text>

            <View style={styles.metaItem}>
              <Ionicons name="business" size={13} color="#F7D58B" style={{ marginRight: 5 }} />
              <Text style={styles.metaText}>{notice.authority || 'VCSG UUHF Administrative Gazette'}</Text>
            </View>
          </View>
        </LinearGradient>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.bannerImageWrap}>
            <Image
              source={notice.bannerImage || require('../../assets/images/news/notice_networking_banner.png')}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          </View>

          
          <View style={styles.metaStripBox}>
            <View style={styles.metaStripLeft}>
              <Ionicons name="checkmark-circle" size={15} color="#0B3B82" style={{ marginRight: 6 }} />
              <Text style={styles.metaStripText}>Official Institutional Communication</Text>
            </View>
            <Text style={styles.metaStripDate}>{notice.date || '31 Mar 2025'}</Text>
          </View>

          
          <View style={styles.bodyContentWrap}>
            <Text style={styles.mainDescriptionText}>{notice.description}</Text>

            {notice.content && notice.content.length > 0 && (
              <View style={styles.extendedContent}>
                {notice.content.map((p, idx) => (
                  <Text key={idx} style={styles.paragraphText}>
                    {p}
                  </Text>
                ))}
              </View>
            )}
          </View>

          
          <View style={styles.attachmentDashedBox}>
            <View style={styles.attachmentLeftCol}>
              <View style={styles.pdfIconCircle}>
                <Ionicons name="document-text" size={18} color="#EF4444" />
              </View>

              <View style={styles.attachmentTextCol}>
                <Text style={styles.attachmentTitleText}>
                  Official Signed Attachment / Document
                </Text>
                <Text style={styles.attachmentSubText}>
                  Download or inspect original notification document.
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.viewAttachmentBtn}
              activeOpacity={0.85}
              onPress={handleViewAttachment}
            >
              <Ionicons name="download-outline" size={13} color="#FFFFFF" style={{ marginRight: 4 }} />
              <Text style={styles.viewAttachmentBtnText}>View Attachment</Text>
            </TouchableOpacity>
          </View>

          
          <View style={styles.bottomActionsRow}>
            <TouchableOpacity
              style={styles.backToBoardBtn}
              activeOpacity={0.85}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
              <Text style={styles.backToBoardBtnText}>Back to Notice Board</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.browseNewsroomBtn}
              activeOpacity={0.85}
              onPress={handleBrowseNewsroom}
            >
              <Ionicons name="newspaper-outline" size={14} color="#475569" style={{ marginRight: 6 }} />
              <Text style={styles.browseNewsroomBtnText}>Browse Newsroom</Text>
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
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 30,
    marginBottom: 10,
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
    height: 190,
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#0B3B82',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },

  /* Meta Strip */
  metaStripBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 14,
    marginBottom: 14,
  },
  metaStripLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metaStripText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  metaStripDate: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },

  /* Description Body */
  bodyContentWrap: {
    marginBottom: 16,
  },
  mainDescriptionText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#1E293B',
    lineHeight: 20,
    marginBottom: 10,
  },
  extendedContent: {
    marginTop: 4,
  },
  paragraphText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#475569',
    marginBottom: 10,
  },

  /* Attachment Dashed Box */
  attachmentDashedBox: {
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  attachmentLeftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pdfIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  attachmentTextCol: {
    flex: 1,
  },
  attachmentTitleText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#071D3F',
    lineHeight: 16,
    marginBottom: 2,
  },
  attachmentSubText: {
    fontSize: 10.5,
    color: '#64748B',
    lineHeight: 14,
  },
  viewAttachmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    ...SHADOWS.small,
  },
  viewAttachmentBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Dual Actions */
  bottomActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 6,
  },
  backToBoardBtn: {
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
  backToBoardBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  browseNewsroomBtn: {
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
  browseNewsroomBtnText: {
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
