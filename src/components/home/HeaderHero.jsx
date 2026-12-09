import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';
import AppHeaderBar from '../common/AppHeaderBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HeaderHero({ onNotificationPress, onAboutPress, cmsData }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);
  const scrollRef = useRef(null);

  const sliderImages = useMemo(() => {
    if (cmsData?.sliders && Array.isArray(cmsData.sliders) && cmsData.sliders.length > 0) {
      const valid = cmsData.sliders
        .filter((s) => s.photo)
        .map((s) => (typeof s.photo === 'string' ? { uri: s.photo } : s.photo));
      if (valid.length > 0) return valid;
    }
    if (cmsData?.slider_setting?.images && Array.isArray(cmsData.slider_setting.images) && cmsData.slider_setting.images.length > 0) {
      return cmsData.slider_setting.images.map((img) => (typeof img === 'string' ? { uri: img } : img));
    }
    return UNIVERSITY_INFO.sliderImages || [];
  }, [cmsData]);

  const headline = cmsData?.banner_title || cmsData?.slider_setting?.title || null;
  const description = cmsData?.banner_description || cmsData?.slider_setting?.description || 'This portal helps alumni easily connect and manage their activities. Alumni can sign up and get approved by submitting necessary documents, which allows them to join the alumni community';

  // Auto-slide carousel smoothly
  useEffect(() => {
    const imagesCount = sliderImages?.length || 1;
    if (imagesCount <= 1) return;

    const timer = setInterval(() => {
      setActiveSlide((prevIndex) => {
        const nextIndex = (prevIndex + 1) % imagesCount;
        scrollRef.current?.scrollTo({
          x: nextIndex * SCREEN_WIDTH,
          animated: true,
        });
        return nextIndex;
      });
    }, 5000);

    return () => clearInterval(timer);
  }, [sliderImages]);

  const handleScroll = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / SCREEN_WIDTH);
    if (index !== activeSlide && index >= 0 && index < (sliderImages?.length || 1)) {
      setActiveSlide(index);
    }
  };

  return (
    <View style={styles.container}>
      
      <AppHeaderBar onNotificationPress={onNotificationPress} />

      
      <View style={styles.heroBanner}>
        
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          scrollEventThrottle={16}
          style={styles.sliderScrollView}
        >
          {sliderImages.map((imgSource, index) => (
            <View key={index} style={styles.slideItem}>
              <Image source={imgSource} style={styles.slideImage} resizeMode="cover" />
            </View>
          ))}
        </ScrollView>

        
        <LinearGradient
          colors={[
            '#061838',
            'rgba(8, 37, 82, 0.94)',
            'rgba(11, 59, 130, 0.88)',
            'rgba(21, 88, 176, 0.82)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
          pointerEvents="none"
        />

        
        <View style={styles.heroContentContainer} pointerEvents="box-none">
          
          <View style={styles.cultivatingPill}>
            <Ionicons name="leaf" size={11} color="#C89933" style={{ marginRight: 5 }} />
            <Text style={styles.cultivatingPillText}>CULTIVATING EXCELLENCE</Text>
          </View>

          
          {headline ? (
            <Text style={styles.heroHeadline}>
              {headline}
            </Text>
          ) : (
            <Text style={styles.heroHeadline}>
              We are the proud student of{' '}
              <Text style={styles.vcsgText}>VCSG</Text>{' '}
              Uttarakhand{' '}
              <Text style={styles.universityGoldText}>University</Text>{' '}
              of Horticulture & Forestry forever
            </Text>
          )}

          
          <Text style={styles.heroDescription} numberOfLines={3}>
            {description}
          </Text>

          
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.aboutUsBtn}
              onPress={onAboutPress ? onAboutPress : () => router.push('/(tabs)/profile')}
              activeOpacity={0.85}
            >
              <Text style={styles.aboutUsBtnText}>About Us</Text>
              <Ionicons name="arrow-forward" size={12} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.allEventsBtn}
              onPress={() => router.push('/(tabs)/events')}
              activeOpacity={0.8}
            >
              <Ionicons name="calendar-outline" size={13} color="#FFFFFF" style={{ marginRight: 5 }} />
              <Text style={styles.allEventsBtnText}>All Events</Text>
            </TouchableOpacity>
          </View>
        </View>

        
        <View style={styles.paginationDots} pointerEvents="none">
          {sliderImages.map((_, dotIdx) => (
            <View
              key={dotIdx}
              style={[
                styles.dot,
                activeSlide === dotIdx ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>

        
        <View style={styles.waveCutout} pointerEvents="none" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm + 2,
    backgroundColor: '#FFFFFF',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  logoContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginRight: SPACING.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 1,
    ...SHADOWS.small,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  titleColumn: {
    flex: 1,
  },
  shortName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDeep,
    letterSpacing: 0.5,
  },
  fullName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    lineHeight: 13,
    marginTop: 1,
  },
  notificationBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.small,
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    minWidth: 17,
    height: 17,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    paddingHorizontal: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  heroBanner: {
    height: 252,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#061838',
  },
  sliderScrollView: {
    ...StyleSheet.absoluteFillObject,
    width: SCREEN_WIDTH,
    height: '100%',
  },
  slideItem: {
    width: SCREEN_WIDTH,
    height: 252,
  },
  slideImage: {
    width: '100%',
    height: '100%',
    opacity: 0.32,
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  heroContentContainer: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    top: 12,
    zIndex: 2,
  },
  cultivatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(200, 153, 51, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.45)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.pill,
    marginBottom: 8,
  },
  cultivatingPillText: {
    color: '#FDE047',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroHeadline: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 22.5,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  vcsgText: {
    color: '#93C5FD',
    fontWeight: '900',
  },
  universityGoldText: {
    color: '#C89933',
    fontWeight: '900',
  },
  heroDescription: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.82)',
    lineHeight: 15.5,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aboutUsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.royal,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    ...SHADOWS.small,
  },
  aboutUsBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  allEventsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  allEventsBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  paginationDots: {
    position: 'absolute',
    right: SPACING.lg,
    top: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    zIndex: 3,
  },
  dot: {
    height: 4,
    borderRadius: RADIUS.full,
  },
  activeDot: {
    width: 14,
    backgroundColor: '#FFFFFF',
  },
  inactiveDot: {
    width: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  waveCutout: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 24,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    zIndex: 4,
  },
});
