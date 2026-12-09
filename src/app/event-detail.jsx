import React, { useState, useEffect } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { eventsApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const formatEventType = (typeVal, priceVal) => {
  if (typeVal === 2 || typeVal === '2' || String(typeVal).toLowerCase() === 'paid') return 'Paid';
  if (priceVal && parseFloat(priceVal) > 0) return 'Paid';
  return 'Free';
};

const formatEventDate = (dateStr, timeStr) => {
  if (!dateStr) return 'TBA';
  try {
    const normalized = typeof dateStr === 'string' ? dateStr.replace(' ', 'T') : dateStr;
    const date = new Date(normalized);
    if (isNaN(date.getTime())) {
      const parts = String(dateStr).split(/[- :T]/);
      if (parts.length >= 3) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const year = parts[0];
        const monthIdx = parseInt(parts[1], 10) - 1;
        const day = parts[2];
        const monthName = months[monthIdx] || parts[1];
        let timeFormatted = '';
        if (parts.length >= 5 && (parseInt(parts[3], 10) > 0 || parseInt(parts[4], 10) > 0)) {
          const hour = parseInt(parts[3], 10);
          const min = parts[4];
          const ampm = hour >= 12 ? 'PM' : 'AM';
          const hour12 = hour % 12 || 12;
          timeFormatted = ` • ${hour12}:${min} ${ampm}`;
        } else if (timeStr) {
          timeFormatted = ` • ${timeStr}`;
        }
        return `${day} ${monthName} ${year}${timeFormatted}`;
      }
      return String(dateStr);
    }

    const day = date.getDate().toString().padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    let timeFormatted = '';
    if (hours !== 0 || date.getMinutes() !== 0) {
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      timeFormatted = ` • ${hour12}:${minutes} ${ampm}`;
    } else if (timeStr) {
      timeFormatted = ` • ${timeStr}`;
    }

    return `${day} ${month} ${year}${timeFormatted}`;
  } catch {
    return String(dateStr || 'TBA');
  }
};

export default function EventDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        if (params.id) {
          const res = await eventsApi.getEventDetail(params.id);
          const data = res?.data || res;
          if (data && data.title) {
            const rawDate = data.date ? String(data.date).replace(' ', 'T') : null;
            const dateObj = rawDate ? new Date(rawDate) : new Date();
            const validDate = !isNaN(dateObj.getTime()) ? dateObj : new Date();
            const resolvedType = formatEventType(data.type, data.price);
            const bannerUrl = (typeof data.event_banner === 'string' && data.event_banner.startsWith('http'))
              ? data.event_banner
              : (typeof data.thumbnail === 'string' && data.thumbnail.startsWith('http'))
              ? data.thumbnail
              : null;
            setEvent({
              id: data.id,
              title: data.title,
              category: data.category?.name || data.category || 'University Event',
              location: data.location || 'Campus / Virtual',
              formattedDate: formatEventDate(data.date, data.time),
              fullDate: formatEventDate(data.date, data.time),
              time: data.time || '10:00 AM - 04:00 PM',
              day: String(validDate.getDate()).padStart(2, '0'),
              month: validDate.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
              year: String(validDate.getFullYear()),
              seatsLeft: data.number_of_ticket_left ?? 100,
              type: resolvedType,
              price: resolvedType === 'Paid' && data.price ? `₹${data.price}` : 'Free Entry',
              image: bannerUrl ? { uri: bannerUrl } : require('../../assets/icon.png'),
              description: data.description ? data.description.replace(/<[^>]*>/g, '') : '',
              coordinator: data.author?.name || 'Office of Alumni Relations',
              url: `https://alumni.nccfdemo.com/events/${data.slug || data.id}`,
            });
            return;
          }
        }
      } catch (err) {
        console.warn('Failed to load event detail from API:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [params.id]);

  const handleShare = async () => {
    if (!event) return;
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
    if (event?.url) {
      Linking.openURL(event.url);
    }
  };

  if (loading) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0B3B82" />
        <Text style={{ marginTop: 14, color: '#64748B', fontSize: 14, fontWeight: '500' }}>
          Loading event details...
        </Text>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.screen}>
        <View style={[styles.topNav, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
          <TouchableOpacity style={styles.navBtn} onPress={() => router.back()} activeOpacity={0.8}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.navTitle}>Event Details</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Ionicons name="alert-circle-outline" size={54} color="#94A3B8" />
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 12 }}>
            Event Not Found
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center', marginTop: 6, lineHeight: 18 }}>
            The requested event could not be found or has been removed from the portal.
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
        
        <View style={styles.heroWrap}>
          <LinearGradient
            colors={['#071D3F', '#0B3B82', '#1558B0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />

          <View style={styles.heroInner}>
            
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

            
            <Text style={styles.heroTitle}>{event.title}</Text>

            
            <View style={styles.organizerPill}>
              <View style={styles.organizerIconCircle}>
                <Ionicons name="person" size={12} color="#0B3B82" />
              </View>
              <Text style={styles.organizerLabel}>
                Organized by{' '}
                <Text style={styles.organizerName}>{event.coordinator}</Text>
              </Text>
            </View>

            
            <View style={styles.heroFloatingGraphic}>
              <Image source={event.image} style={styles.heroGraphicImg} resizeMode="cover" />
            </View>
          </View>

          <View style={styles.heroBottomArch} />
        </View>

        
        <View style={styles.mainContent}>
          
          <View style={styles.featureBannerCard}>
            <Image source={event.image} style={styles.featureBannerImg} resizeMode="contain" />
          </View>

          
          <View style={styles.infoCard}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="document-text-outline" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.cardHeaderTitle}>About This Event</Text>
            </View>

            <View style={styles.descriptionWrap}>
              <Text style={styles.descriptionText}>{event.description}</Text>
            </View>
          </View>

          
          <View style={styles.infoCard}>
            <View style={styles.cardHeaderRow}>
              <Ionicons name="information-circle-outline" size={19} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.cardHeaderTitle}>Event Information</Text>
            </View>

            <View style={styles.infoList}>
              
              <View style={styles.infoItemRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: '#EBF3FD' }]}>
                  <Ionicons name="calendar-sharp" size={16} color="#0B3B82" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>DATE</Text>
                  <Text style={styles.infoValue}>{event.formattedDate}</Text>
                </View>
              </View>

              
              <View style={styles.infoItemRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: '#EBF3FD' }]}>
                  <Ionicons name="time" size={16} color="#0B3B82" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>TIME</Text>
                  <Text style={styles.infoValue}>{event.time}</Text>
                </View>
              </View>

              
              <View style={styles.infoItemRow}>
                <View style={[styles.infoIconWrap, { backgroundColor: '#FEE2E2' }]}>
                  <Ionicons name="location" size={16} color="#DC2626" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>LOCATION / VENUE</Text>
                  <Text style={styles.infoValue}>{event.location}</Text>
                </View>
              </View>

              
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

            
            <TouchableOpacity
              style={styles.exploreMoreBtn}
              activeOpacity={0.88}
              onPress={() => router.navigate('/(tabs)/events')}
            >
              <Ionicons name="calendar-check-outline" size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.exploreMoreBtnText}>Explore More Events</Text>
            </TouchableOpacity>
          </View>

          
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
