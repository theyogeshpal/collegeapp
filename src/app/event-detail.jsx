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

export default function EventDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // Find event by ID, default to event-2 (Career Journey of Alumni)
  const eventId = params.id || 'event-2';
  const event =
    EVENTS_PAGE_DATA.pastEvents.find((e) => e.id === eventId) ||
    EVENTS_PAGE_DATA.pastEvents[1]; // fallback to Career Journey

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${event.title} - VCSG UUHF Alumni Event on ${event.formattedDate} at ${event.location}. Check it out: ${event.url}`,
        url: event.url,
        title: event.title,
      });
    } catch (e) {
      // ignore
    }
  };

  const handleOpenWeb = () => {
    if (event.url) {
      Linking.openURL(event.url);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Top App Header with Back & Share */}
      <View style={[styles.topNav, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.navBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.navTitle} numberOfLines={1}>
          Event Details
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
            1. CINEMATIC EVENT SPOTLIGHT HERO (Matching Web Portal)
           ======================================================== */}
        <View style={styles.heroWrap}>
          <LinearGradient
            colors={['#071D3F', '#0B3B82', '#1558B0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />

          <View style={styles.heroInner}>
            {/* Meta chips row: Date | Time | Location */}
            <View style={styles.metaChipsRow}>
              <View style={styles.metaChip}>
                <Ionicons name="calendar-outline" size={12} color="#FFFFFF" style={{ marginRight: 5 }} />
                <Text style={styles.metaChipText}>{event.fullDate}</Text>
              </View>

              <View style={styles.metaChip}>
                <Ionicons name="time-outline" size={12} color="#FFFFFF" style={{ marginRight: 5 }} />
                <Text style={styles.metaChipText}>{event.time}</Text>
              </View>

              <View style={styles.metaChip}>
                <Ionicons name="location-sharp" size={12} color="#EF4444" style={{ marginRight: 4 }} />
                <Text style={styles.metaChipText}>{event.location}</Text>
              </View>
            </View>

            {/* Event Title */}
            <Text style={styles.heroTitle}>{event.title}</Text>

            {/* Coordinator Pill */}
            <View style={styles.organizerPill}>
              <View style={styles.organizerIconCircle}>
                <Ionicons name="person" size={12} color="#0B3B82" />
              </View>
              <Text style={styles.organizerLabel}>
                Organized by{' '}
                <Text style={styles.organizerName}>{event.coordinator}</Text>
              </Text>
            </View>

            {/* Breadcrumb Row */}
            <View style={styles.breadcrumbRow}>
              <TouchableOpacity onPress={() => router.navigate('/(tabs)')}>
                <Ionicons name="home" size={12} color="#94A3B8" />
              </TouchableOpacity>
              <Text style={styles.breadcrumbSlash}>/</Text>
              <TouchableOpacity onPress={() => router.navigate('/(tabs)/events')}>
                <Text style={styles.breadcrumbText}>Events</Text>
              </TouchableOpacity>
              <Text style={styles.breadcrumbSlash}>/</Text>
              <Text style={styles.breadcrumbActive} numberOfLines={1}>
                {event.title}
              </Text>
            </View>

            {/* Floating Visual Hero Graphic */}
            <View style={styles.heroFloatingGraphic}>
              <Image source={event.image} style={styles.heroGraphicImg} resizeMode="cover" />
            </View>
          </View>

          <View style={styles.heroBottomArch} />
        </View>

        {/* ========================================================
            2. MAIN CONTENT BODY (About This Event + Event Info)
           ======================================================== */}
        <View style={styles.mainContent}>
          {/* A. Feature Banner Image Card */}
          <View style={styles.featureBannerCard}>
            <Image source={event.image} style={styles.featureBannerImg} resizeMode="contain" />
          </View>

          {/* B. About This Event Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="document-text-outline" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.cardHeaderTitle}>About This Event</Text>
            </View>

            <View style={styles.descriptionWrap}>
              <Text style={styles.descriptionText}>{event.description}</Text>
            </View>
          </View>

          {/* C. Quick Event Information Card (Sidebar Component) */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="information-circle-outline" size={19} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.cardHeaderTitle}>Event Information</Text>
            </View>

            <View style={styles.infoList}>
              {/* Date */}
              <View style={styles.infoItemRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: '#EBF3FD' }]}>
                  <Ionicons name="calendar-sharp" size={16} color="#0B3B82" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>DATE</Text>
                  <Text style={styles.infoValue}>{event.formattedDate}</Text>
                </View>
              </View>

              {/* Time */}
              <View style={styles.infoItemRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: '#EBF3FD' }]}>
                  <Ionicons name="time" size={16} color="#0B3B82" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>TIME</Text>
                  <Text style={styles.infoValue}>{event.time}</Text>
                </View>
              </View>

              {/* Location */}
              <View style={styles.infoItemRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: '#FEE2E2' }]}>
                  <Ionicons name="location" size={16} color="#DC2626" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>LOCATION / VENUE</Text>
                  <Text style={styles.infoValue}>{event.location}</Text>
                </View>
              </View>

              {/* Coordinator */}
              <View style={styles.infoItemRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: '#DCFCE7' }]}>
                  <Ionicons name="person" size={16} color="#15803D" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>COORDINATOR</Text>
                  <Text style={styles.infoValue}>{event.coordinator}</Text>
                </View>
              </View>
            </View>

            {/* Explore More Events Button */}
            <TouchableOpacity
              style={styles.exploreMoreBtn}
              activeOpacity={0.88}
              onPress={() => router.navigate('/(tabs)/events')}
            >
              <Ionicons name="calendar-check-outline" size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.exploreMoreBtnText}>Explore More Events</Text>
            </TouchableOpacity>
          </View>

          {/* D. Return Navigation Action Row */}
          <View style={styles.bottomNavRow}>
            <TouchableOpacity
              style={styles.backBtnOutline}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={15} color="#0B3B82" style={{ marginRight: 6 }} />
              <Text style={styles.backBtnText}>Back to All Events</Text>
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
    paddingTop: SPACING.md,
    paddingBottom: 32,
    overflow: 'hidden',
    backgroundColor: '#071D3F',
  },
  heroInner: {
    zIndex: 3,
  },
  metaChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  metaChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 32,
    marginBottom: 12,
  },
  organizerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  organizerIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  organizerLabel: {
    fontSize: 11.5,
    color: '#FFFFFF',
  },
  organizerName: {
    fontWeight: '800',
    color: '#F7D58B',
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
  },
  breadcrumbSlash: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
  },
  breadcrumbText: {
    fontSize: 11.5,
    color: '#BFDBFE',
    fontWeight: '500',
  },
  breadcrumbActive: {
    fontSize: 11.5,
    color: '#94A3B8',
    fontWeight: '600',
    maxWidth: 160,
  },
  heroFloatingGraphic: {
    width: '100%',
    height: 140,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 4,
  },
  heroGraphicImg: {
    width: '100%',
    height: '100%',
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
    paddingTop: SPACING.md,
    gap: 16,
  },
  featureBannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    elevation: 2,
    padding: 12,
    alignItems: 'center',
  },
  featureBannerImg: {
    width: '100%',
    height: 200,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 14,
  },
  cardHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0B1930',
  },
  descriptionWrap: {
    paddingVertical: 2,
  },
  descriptionText: {
    fontSize: 13.5,
    lineHeight: 22,
    color: '#334155',
  },
  infoList: {
    gap: 14,
    marginBottom: 18,
  },
  infoItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0B1930',
  },
  exploreMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    elevation: 2,
  },
  exploreMoreBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    marginBottom: 10,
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
