import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { CAMPUS_STORIES_DATA } from '../../constants/mockData';

export default function MemoriesStories() {
  const [activeTab, setActiveTab] = useState('photos'); // 'photos' | 'videos'

  const handlePlayVideo = () => {
    Alert.alert(
      'Campus Video Tour',
      'Opening "Life at VCSG UUHF: Ranichauri & Bharsar Campuses - Academic Splendor & Heritage".'
    );
  };

  const handleExplorePhotos = () => {
    Alert.alert('Photo Archives', 'Opening full university photo gallery with 200+ historical campus moments.');
  };

  const handleExploreVideos = () => {
    Alert.alert('Video Stories', 'Opening video archive with convocation documentaries and campus drone tours.');
  };

  return (
    <View style={styles.container}>
      {/* 1. Main Section Header */}
      <View style={styles.headerContainer}>
        <View style={styles.badgePill}>
          <Ionicons name="images" size={11} color={COLORS.primary} style={styles.starIcon} />
          <Text style={styles.badgePillText}>{CAMPUS_STORIES_DATA.badge}</Text>
        </View>

        <Text style={styles.sectionTitle}>{CAMPUS_STORIES_DATA.title}</Text>
        <Text style={styles.sectionSubtitle}>{CAMPUS_STORIES_DATA.subtitle}</Text>
        <View style={styles.accentDivider} />
      </View>

      {/* 2. Interactive Segmented Tabs (Photos vs Videos) */}
      <View style={styles.tabSwitcher}>
        <TouchableOpacity
          style={[styles.switcherTab, activeTab === 'photos' && styles.switcherTabActive]}
          onPress={() => setActiveTab('photos')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="camera"
            size={15}
            color={activeTab === 'photos' ? '#FFFFFF' : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.switcherText,
              activeTab === 'photos' && styles.switcherTextActive,
            ]}
          >
            Photo Archives
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.switcherTab, activeTab === 'videos' && styles.switcherTabActive]}
          onPress={() => setActiveTab('videos')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="videocam"
            size={15}
            color={activeTab === 'videos' ? '#FFFFFF' : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.switcherText,
              activeTab === 'videos' && styles.switcherTextActive,
            ]}
          >
            Video Stories
          </Text>
        </TouchableOpacity>
      </View>

      {/* 3. Panel Content */}
      {activeTab === 'photos' ? (
        /* PHOTO ARCHIVES PANEL */
        <View style={styles.card}>
          <View style={styles.cardSubHeader}>
            <View style={styles.subPill}>
              <Ionicons name="camera-outline" size={13} color={COLORS.primary} />
              <Text style={styles.subPillText}>
                {CAMPUS_STORIES_DATA.photoArchives.badge}
              </Text>
            </View>
            <Text style={styles.curatedText}>
              {CAMPUS_STORIES_DATA.photoArchives.tagline}
            </Text>
          </View>

          {/* 4 Photos Mosaic Grid */}
          <View style={styles.photoGrid}>
            <View style={styles.gridRow}>
              <View style={[styles.photoBox, styles.photoBoxLarge]}>
                <Image
                  source={CAMPUS_STORIES_DATA.photoArchives.photos[0]?.image || CAMPUS_STORIES_DATA.photoArchives.photos[0]}
                  style={styles.gridImage}
                  resizeMode="cover"
                />
              </View>
              <View style={[styles.photoBox, styles.photoBoxSmall]}>
                <Image
                  source={CAMPUS_STORIES_DATA.photoArchives.photos[1]?.image || CAMPUS_STORIES_DATA.photoArchives.photos[1]}
                  style={styles.gridImage}
                  resizeMode="cover"
                />
              </View>
            </View>

            <View style={styles.gridRow}>
              <View style={[styles.photoBox, styles.photoBoxSmall]}>
                <Image
                  source={CAMPUS_STORIES_DATA.photoArchives.photos[2]?.image || CAMPUS_STORIES_DATA.photoArchives.photos[2]}
                  style={styles.gridImage}
                  resizeMode="cover"
                />
              </View>
              <View style={[styles.photoBox, styles.photoBoxLarge]}>
                <Image
                  source={CAMPUS_STORIES_DATA.photoArchives.photos[3]?.image || CAMPUS_STORIES_DATA.photoArchives.photos[3]}
                  style={styles.gridImage}
                  resizeMode="cover"
                />
              </View>
            </View>
          </View>

          {/* Explore All Photos Button */}
          <TouchableOpacity
            style={styles.exploreActionBtn}
            onPress={handleExplorePhotos}
            activeOpacity={0.85}
          >
            <Text style={styles.exploreBtnText}>Explore All Photos</Text>
            <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ) : (
        /* VIDEO STORIES PANEL */
        <View style={styles.card}>
          <View style={styles.cardSubHeader}>
            <View style={styles.subPill}>
              <Ionicons name="videocam-outline" size={13} color={COLORS.primary} />
              <Text style={styles.subPillText}>
                {CAMPUS_STORIES_DATA.videoStories.badge}
              </Text>
            </View>
            <Text style={styles.curatedText}>
              {CAMPUS_STORIES_DATA.videoStories.tagline}
            </Text>
          </View>

          {/* Video Container */}
          <TouchableOpacity
            style={styles.videoPlayerBox}
            activeOpacity={0.9}
            onPress={handlePlayVideo}
          >
            <Image
              source={CAMPUS_STORIES_DATA.videoStories.thumbnail}
              style={styles.videoThumbnail}
              resizeMode="cover"
            />

            <LinearGradient
              colors={[
                'rgba(15, 23, 42, 0.45)',
                'rgba(15, 23, 42, 0.25)',
                'rgba(15, 23, 42, 0.92)',
              ]}
              style={styles.videoGradientOverlay}
            />

            {/* Top Badges */}
            <View style={styles.videoTopRow}>
              <View style={styles.videoBadgeTag}>
                <Ionicons name="folder" size={10} color="#F59E0B" />
                <Text style={styles.videoBadgeText}>VIDEO STORIES</Text>
              </View>

              <View style={styles.highlightBadgeTag}>
                <View style={styles.redDot} />
                <Text style={styles.highlightBadgeText}>CAMPUS HIGHLIGHT</Text>
              </View>
            </View>

            {/* Centered Circular Play Button */}
            <View style={styles.playButtonWrapper}>
              <View style={styles.playButtonCircle}>
                <Ionicons name="play" size={26} color="#FFFFFF" style={{ marginLeft: 3 }} />
              </View>
            </View>

            {/* Bottom Titles Overlay */}
            <View style={styles.videoBottomInfo}>
              <Text style={styles.videoTitle}>
                {CAMPUS_STORIES_DATA.videoStories.title}
              </Text>
              <Text style={styles.videoSubtitle}>
                {CAMPUS_STORIES_DATA.videoStories.subtitle}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Explore All Videos Button */}
          <TouchableOpacity
            style={styles.exploreActionBtn}
            onPress={handleExploreVideos}
            activeOpacity={0.85}
          >
            <Text style={styles.exploreBtnText}>Explore All Videos</Text>
            <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  starIcon: {
    marginRight: 2,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: SPACING.sm,
    lineHeight: 16,
  },
  accentDivider: {
    width: 32,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    marginTop: 8,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#EEF2F6',
    borderRadius: RADIUS.full,
    padding: 3,
    marginBottom: SPACING.md,
  },
  switcherTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  switcherTabActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.small,
  },
  switcherText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  switcherTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...SHADOWS.card,
  },
  cardSubHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  subPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  subPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  curatedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  photoGrid: {
    gap: 8,
    marginBottom: SPACING.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 8,
    height: 110,
  },
  photoBox: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
  photoBoxLarge: {
    flex: 1.4,
  },
  photoBoxSmall: {
    flex: 1,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  exploreActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#0F2856',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    marginTop: 2,
    ...SHADOWS.small,
  },
  exploreBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  videoPlayerBox: {
    width: '100%',
    height: 220,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
    marginBottom: SPACING.md,
  },
  videoThumbnail: {
    width: '100%',
    height: '100%',
  },
  videoGradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  videoTopRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  videoBadgeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  videoBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  highlightBadgeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#EF4444',
  },
  highlightBadgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  playButtonWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonCircle: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  videoBottomInfo: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
  },
  videoTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  videoSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
});
