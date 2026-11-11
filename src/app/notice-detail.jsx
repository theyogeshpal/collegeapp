import React from 'react';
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
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { NEWS_PAGE_DATA } from '../constants/newsData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function NoticeDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const noticeId = params?.id || 'notice-1';
  const notice =
    NEWS_PAGE_DATA.noticesList.find((item) => item.id === noticeId) ||
    NEWS_PAGE_DATA.noticesList[0];

  const handleShare = async () => {
    try {
      await Share.share({
        title: notice.title,
        message: `VCSG UUHF Official Gazette: ${notice.title}\nDate: ${notice.fullDate || notice.date}\nAuthority: ${notice.authority}\n\nRead original circular at:\nhttps://alumni.vcsguuhf.ac.in/our-notice`,
      });
    } catch (e) {
      // Ignore share cancellation
    }
  };

  const handleViewAttachment = async () => {
    const pdfUrl = notice.pdfUrl || 'https://alumni.vcsguuhf.ac.in/storage/uploads/notice/7011743433691.pdf';
    try {
      const canOpen = await Linking.canOpenURL(pdfUrl);
      if (canOpen) {
        await Linking.openURL(pdfUrl);
        return;
      }
    } catch (e) {
      // Fallback
    }
    Alert.alert(
      'Official Attachment',
      `Opening signed circular: ${notice.refNo}.pdf\nFile Size: ${notice.fileSize || '1.2 MB'}\nIssuing Authority: ${notice.authority}`
    );
  };

  const handleBrowseNewsroom = () => {
    router.navigate('/(tabs)/hub');
  };

  return (
    <View style={styles.screen}>
      {/* 1. TOP NAVBAR */}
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
        {/* 2. HERO BANNER - 1:1 MATCH OF WEB PORTAL */}
        <LinearGradient
          colors={['#071D3F', '#0B3B82', '#1558B0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          {/* Centered Gold Badge */}
          <View style={styles.heroBadgeRow}>
            <View style={styles.goldBadge}>
              <Ionicons name="megaphone" size={11} color="#F7D58B" style={{ marginRight: 5 }} />
              <Text style={styles.goldBadgeText}>{notice.category || 'INFORMATION'}</Text>
            </View>
          </View>

          {/* Centered Bold Title */}
          <Text style={styles.heroTitle}>{notice.title}</Text>

          {/* Centered Meta Row with Calendar & Landmark Icons */}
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

          {/* Breadcrumb Navigation */}
          <View style={styles.breadcrumbRow}>
            <Ionicons name="home-outline" size={12} color="rgba(255, 255, 255, 0.7)" />
            <Text style={styles.breadcrumbItem}>Home</Text>
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbItem}>Notice Board</Text>
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbActive}>{notice.title}</Text>
          </View>
        </LinearGradient>

        {/* 3. MAIN WHITE FLOATING CARD */}
        <View style={styles.cardContainer}>
          {/* Feature Banner Image matching Web Graphic */}
          <View style={styles.bannerImageWrap}>
            <Image
              source={notice.bannerImage || require('../../assets/images/news/notice_networking_banner.png')}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          </View>

          {/* Meta Strip: Official Institutional Communication & Date */}
          <View style={styles.metaStripBox}>
            <View style={styles.metaStripLeft}>
              <Ionicons name="checkmark-circle" size={15} color="#0B3B82" style={{ marginRight: 6 }} />
              <Text style={styles.metaStripText}>Official Institutional Communication</Text>
            </View>
            <Text style={styles.metaStripDate}>{notice.date || '31 Mar 2025'}</Text>
          </View>

          {/* Body Content Description */}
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

          {/* Attachment Box with Blue Dashed Border (1:1 Web Screenshot Match) */}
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

          {/* Bottom Dual Action Buttons: Back to Notice Board & Browse Newsroom */}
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

        {/* 4. FOOTER */}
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

  /* HERO BANNER */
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
