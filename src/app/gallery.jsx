import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Linking,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// 5 Real Albums matching Web Screenshot 1 (media_1794223194273_787c20f1.png)
const ALBUMS = [
  {
    id: 'alb-1',
    title: 'Workshop at Bharsar',
    subtitle: 'Click to view album collection',
    photoCount: 2,
    cover: require('../../assets/images/news/news1_niftem.jpg'),
    photos: [
      { id: 'p1-1', title: 'Interactive Faculty Workshop', image: require('../../assets/images/news/news1_niftem.jpg') },
      { id: 'p1-2', title: 'Roundtable Discussion with Scientists', image: require('../../assets/images/campus_orchards.jpg') },
    ],
  },
  {
    id: 'alb-2',
    title: 'Alumni Talk',
    subtitle: 'Click to view album collection',
    photoCount: 2,
    cover: require('../../assets/images/events/event2_career.jpg'),
    photos: [
      { id: 'p2-1', title: 'Career Guidance Keynote in Auditorium', image: require('../../assets/images/events/event2_career.jpg') },
      { id: 'p2-2', title: 'Student Interaction and Q&A Session', image: require('../../assets/images/stories/story5_memories_connect.png') },
    ],
  },
  {
    id: 'alb-3',
    title: 'Success Stories of Alumni',
    subtitle: 'Click to view album collection',
    photoCount: 2,
    cover: require('../../assets/images/events/hero_card3_campuslife.png'),
    photos: [
      { id: 'p3-1', title: 'Graduates Hat Toss at Sunset', image: require('../../assets/images/events/hero_card3_campuslife.png') },
      { id: 'p3-2', title: 'Alumni Entrepreneurship Recognition', image: require('../../assets/images/stories/story6_alumni_giving_back.png') },
    ],
  },
  {
    id: 'alb-4',
    title: 'Second Convocation of Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry, Bharsar',
    subtitle: 'Click to view album collection',
    photoCount: 120,
    cover: require('../../assets/images/gallery/gallery1.jpg'),
    photos: [
      { id: 'p4-1', title: 'Dignitaries Presenting University Bouquet', image: require('../../assets/images/gallery/gallery1.jpg') },
      { id: 'p4-2', title: 'Convocation Procession & Gold Medals', image: require('../../assets/images/gallery/gallery2.jpg') },
      { id: 'p4-3', title: 'Degree Conferment Ceremony', image: require('../../assets/images/gallery/gallery3.jpg') },
      { id: 'p4-4', title: 'Faculty & Chancellor Address', image: require('../../assets/images/gallery/gallery4.jpg') },
    ],
  },
  {
    id: 'alb-5',
    title: 'Honorable Agriculture Minister Visits 2025',
    subtitle: 'Click to view album collection',
    photoCount: 8,
    cover: require('../../assets/images/campus_ranichauri.jpg'),
    photos: [
      { id: 'p5-1', title: 'Terraced Hillsides Inspection in Garhwal', image: require('../../assets/images/campus_ranichauri.jpg') },
      { id: 'p5-2', title: 'Demonstration Farms & Polyhouses', image: require('../../assets/images/campus_orchards.jpg') },
      { id: 'p5-3', title: 'Interaction with Hill Farmers & Scientists', image: require('../../assets/images/news/news6_facilities.png') },
    ],
  },
];

// YouTube Videos Tab items
const YOUTUBE_VIDEOS = [
  {
    id: 'yt-1',
    title: 'VCSG UUHF 2nd Convocation Grand Ceremony',
    views: '12K views',
    duration: '42:15',
    url: 'https://youtube.com/@uuhfofficial',
    cover: require('../../assets/images/gallery/gallery1.jpg'),
  },
  {
    id: 'yt-2',
    title: 'Campus Life in the Scenic Hills of Bharsar & Ranichauri',
    views: '8.4K views',
    duration: '14:20',
    url: 'https://youtube.com/@uuhfofficial',
    cover: require('../../assets/images/campus_hero.jpg'),
  },
  {
    id: 'yt-3',
    title: 'High-Altitude Horticulture & Medicinal Plant Research',
    views: '5.1K views',
    duration: '18:50',
    url: 'https://youtube.com/@uuhfofficial',
    cover: require('../../assets/images/campus_orchards.jpg'),
  },
];

export default function GalleryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState('photos'); // 'photos' | 'youtube' | 'social'
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const handleOpenVideo = (url) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Video Stream', `Opening video: ${url}`);
    });
  };

  return (
    <View style={styles.root}>
      {/* Top Navbar */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Photo & Video Gallery</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================
            1. HERO SECTION (1:1 Web Screenshot 1)
            ======================================================== */}
        <LinearGradient
          colors={['#071D3F', '#0B3B82', '#144B9B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          {/* Badge */}
          <View style={styles.heroPillBadge}>
            <Ionicons name="camera-outline" size={13} color="#F7D58B" />
            <Text style={styles.heroPillText}>VISUAL MEMORIES & ARCHIVE</Text>
          </View>

          <Text style={styles.heroTitle}>Moments That Connect Us</Text>
          <Text style={styles.heroSubtitle}>
            Explore photographs from university life, alumni gatherings, convocation celebrations,
            academic research, and mountain-campus memories.
          </Text>

          {/* Action Row */}
          <View style={styles.heroActionRow}>
            <View style={styles.browsePill}>
              <Text style={styles.browsePillText}>Browse Albums</Text>
              <Ionicons name="arrow-down" size={13} color="#071D3F" />
            </View>

            <View style={styles.breadcrumbChip}>
              <Ionicons name="home-outline" size={12} color="#94A3B8" />
              <Text style={styles.breadcrumbChipText}>Home / Photo & Video Gallery</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ========================================================
            2. TABS BAR (1:1 Web Screenshot 1)
            ======================================================== */}
        <View style={styles.tabBarWrap}>
          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'photos' && styles.tabPillActive]}
            onPress={() => setActiveTab('photos')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="images"
              size={15}
              color={activeTab === 'photos' ? '#FFFFFF' : '#64748B'}
            />
            <Text
              style={[
                styles.tabPillText,
                activeTab === 'photos' && styles.tabPillTextActive,
              ]}
            >
              Photo Albums
            </Text>
            <View
              style={[
                styles.tabCountBadge,
                activeTab === 'photos' && styles.tabCountBadgeActive,
              ]}
            >
              <Text
                style={[
                  styles.tabCountText,
                  activeTab === 'photos' && styles.tabCountTextActive,
                ]}
              >
                5
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'youtube' && styles.tabPillActive]}
            onPress={() => setActiveTab('youtube')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="logo-youtube"
              size={15}
              color={activeTab === 'youtube' ? '#FFFFFF' : '#EF4444'}
            />
            <Text
              style={[
                styles.tabPillText,
                activeTab === 'youtube' && styles.tabPillTextActive,
              ]}
            >
              YouTube Videos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabPill, activeTab === 'social' && styles.tabPillActive]}
            onPress={() => setActiveTab('social')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="videocam"
              size={15}
              color={activeTab === 'social' ? '#FFFFFF' : '#0284C7'}
            />
            <Text
              style={[
                styles.tabPillText,
                activeTab === 'social' && styles.tabPillTextActive,
              ]}
            >
              Social Media
            </Text>
          </TouchableOpacity>
        </View>

        {/* ========================================================
            3. TAB CONTENT
            ======================================================== */}
        {activeTab === 'photos' && (
          <View style={styles.albumsGrid}>
            {ALBUMS.map((alb) => (
              <TouchableOpacity
                key={alb.id}
                style={styles.albumCard}
                onPress={() => setSelectedAlbum(alb)}
                activeOpacity={0.9}
              >
                {/* Cover Image */}
                <View style={styles.albumCoverWrap}>
                  <Image source={alb.cover} style={styles.albumCoverImg} resizeMode="cover" />
                  {/* Floating Photo Count Badge */}
                  <View style={styles.photoCountBadge}>
                    <Ionicons name="camera" size={12} color="#FFFFFF" />
                    <Text style={styles.photoCountText}>{alb.photoCount} Photos</Text>
                  </View>
                </View>

                {/* Meta details */}
                <View style={styles.albumMeta}>
                  <Text style={styles.albumTitle} numberOfLines={2}>
                    {alb.title}
                  </Text>
                  <View style={styles.albumActionRow}>
                    <Text style={styles.albumSubtitle}>{alb.subtitle}</Text>
                    <Ionicons name="arrow-forward-circle" size={17} color="#0B3B82" />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {activeTab === 'youtube' && (
          <View style={styles.videoListWrap}>
            {YOUTUBE_VIDEOS.map((vid) => (
              <TouchableOpacity
                key={vid.id}
                style={styles.videoCard}
                onPress={() => handleOpenVideo(vid.url)}
                activeOpacity={0.9}
              >
                <View style={styles.videoThumbWrap}>
                  <Image source={vid.cover} style={styles.videoThumbImg} resizeMode="cover" />
                  <View style={styles.playOverlayCircle}>
                    <Ionicons name="play" size={24} color="#FFFFFF" style={{ marginLeft: 3 }} />
                  </View>
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>{vid.duration}</Text>
                  </View>
                </View>
                <View style={styles.videoMeta}>
                  <Text style={styles.videoTitle} numberOfLines={2}>
                    {vid.title}
                  </Text>
                  <Text style={styles.videoSubText}>VCSG UUHF Official • {vid.views}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {activeTab === 'social' && (
          <View style={styles.socialNoticeCard}>
            <Ionicons name="logo-instagram" size={32} color="#E1306C" style={{ marginBottom: 10 }} />
            <Text style={styles.socialNoticeTitle}>Campus Life on Reels & Shorts</Text>
            <Text style={styles.socialNoticeText}>
              Discover short videos of student orchards, laboratory sessions, convocations, and cultural
              celebrations on Instagram & YouTube.
            </Text>
            <TouchableOpacity
              style={styles.socialFollowBtn}
              onPress={() => handleOpenVideo('https://instagram.com/uuhf_official')}
              activeOpacity={0.8}
            >
              <Text style={styles.socialFollowBtnText}>Explore Instagram Reels</Text>
              <Ionicons name="open-outline" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ========================================================
          ALBUM COLLECTION MODAL
          ======================================================== */}
      <Modal
        visible={!!selectedAlbum}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setSelectedAlbum(null)}
      >
        {selectedAlbum && (
          <View style={[styles.albumModalRoot, { paddingTop: Math.max(insets.top, 10) }]}>
            <View style={styles.albumModalHeader}>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setSelectedAlbum(null)}
              >
                <Ionicons name="close" size={22} color="#071D3F" />
              </TouchableOpacity>
              <View style={styles.modalHeaderTitleWrap}>
                <Text style={styles.modalHeaderTitle} numberOfLines={1}>
                  {selectedAlbum.title}
                </Text>
                <Text style={styles.modalHeaderSub}>
                  {selectedAlbum.photos.length} Photographs Available
                </Text>
              </View>
            </View>

            <ScrollView
              style={styles.modalScrollView}
              contentContainerStyle={{ padding: SPACING.md, paddingBottom: 60 }}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.albumPhotoGrid}>
                {selectedAlbum.photos.map((photo) => (
                  <TouchableOpacity
                    key={photo.id}
                    style={styles.albumPhotoItem}
                    onPress={() => setLightboxPhoto(photo)}
                    activeOpacity={0.9}
                  >
                    <Image source={photo.image} style={styles.albumPhotoImg} resizeMode="cover" />
                    <View style={styles.photoCaptionWrap}>
                      <Text style={styles.photoCaptionText} numberOfLines={2}>
                        {photo.title}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* ========================================================
          FULLSCREEN LIGHTBOX ZOOM MODAL
          ======================================================== */}
      <Modal
        visible={!!lightboxPhoto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setLightboxPhoto(null)}
      >
        {lightboxPhoto && (
          <View style={styles.lightboxRoot}>
            <TouchableOpacity
              style={[styles.lightboxCloseBtn, { top: insets.top + 16 }]}
              onPress={() => setLightboxPhoto(null)}
            >
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </TouchableOpacity>

            <Image
              source={lightboxPhoto.image}
              style={styles.lightboxImage}
              resizeMode="contain"
            />

            <View style={[styles.lightboxCaptionBar, { paddingBottom: insets.bottom + 16 }]}>
              <Text style={styles.lightboxCaptionTitle}>{lightboxPhoto.title}</Text>
              <Text style={styles.lightboxCaptionSub}>VCSG UUHF Official Alumni Archive</Text>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#071D3F',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Hero
  heroBanner: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  heroPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    borderWidth: 1,
    borderColor: '#F7D58B',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    gap: 6,
    marginBottom: 12,
  },
  heroPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#E2E8F0',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: '92%',
    marginBottom: 16,
  },
  heroActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  browsePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7D58B',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  browsePillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#071D3F',
  },
  breadcrumbChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  breadcrumbChipText: {
    fontSize: 11,
    color: '#CBD5E1',
    fontWeight: '600',
  },

  // Tabs Bar
  tabBarWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: SPACING.sm,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    ...SHADOWS.xs,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  tabPillActive: {
    backgroundColor: '#071D3F',
  },
  tabPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  tabPillTextActive: {
    color: '#FFFFFF',
  },
  tabCountBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: RADIUS.full,
  },
  tabCountBadgeActive: {
    backgroundColor: '#1E3A8A',
  },
  tabCountText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#334155',
  },
  tabCountTextActive: {
    color: '#FFFFFF',
  },

  // Album Cards
  albumsGrid: {
    padding: SPACING.md,
    gap: 16,
  },
  albumCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.sm,
  },
  albumCoverWrap: {
    height: 190,
    width: '100%',
    position: 'relative',
    backgroundColor: '#E2E8F0',
  },
  albumCoverImg: {
    width: '100%',
    height: '100%',
  },
  photoCountBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(7, 29, 63, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  photoCountText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  albumMeta: {
    padding: SPACING.md,
  },
  albumTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    lineHeight: 21,
    marginBottom: 6,
  },
  albumActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  albumSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },

  // Videos
  videoListWrap: {
    padding: SPACING.md,
    gap: 14,
  },
  videoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.sm,
  },
  videoThumbWrap: {
    height: 180,
    position: 'relative',
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoThumbImg: {
    width: '100%',
    height: '100%',
    opacity: 0.85,
  },
  playOverlayCircle: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '700',
  },
  videoMeta: {
    padding: SPACING.md,
  },
  videoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  videoSubText: {
    fontSize: 11.5,
    color: '#64748B',
  },

  // Social Notice
  socialNoticeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    margin: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.sm,
  },
  socialNoticeTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 6,
  },
  socialNoticeText: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  socialFollowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E1306C',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  socialFollowBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Modal Collection
  albumModalRoot: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  albumModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modalHeaderTitleWrap: {
    flex: 1,
  },
  modalHeaderTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalHeaderSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  modalScrollView: {
    flex: 1,
  },
  albumPhotoGrid: {
    gap: 16,
  },
  albumPhotoItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.sm,
  },
  albumPhotoImg: {
    width: '100%',
    height: 200,
  },
  photoCaptionWrap: {
    padding: SPACING.sm + 4,
  },
  photoCaptionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
  },

  // Fullscreen Lightbox
  lightboxRoot: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightboxCloseBtn: {
    position: 'absolute',
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  lightboxImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
  },
  lightboxCaptionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.lg,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  lightboxCaptionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  lightboxCaptionSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
});
