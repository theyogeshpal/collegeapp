import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { eventsApi } from '../../services/api';

export default function UpcomingEvents() {
  const router = useRouter();
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchEvents = async () => {
      try {
        const res = await eventsApi.getEvents();
        const raw = res?.data?.data || res?.data || res || [];
        const list = Array.isArray(raw) ? raw : [];
        if (isMounted) {
          const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
          const formatted = list.slice(0, 3).map((item) => {
            const rawDate = item.date ? String(item.date).replace(' ', 'T') : null;
            const d = rawDate ? new Date(rawDate) : new Date();
            const validDate = !isNaN(d.getTime()) ? d : new Date();
            const bannerUrl = (typeof item.event_banner === 'string' && item.event_banner.startsWith('http'))
              ? item.event_banner
              : (typeof item.thumbnail === 'string' && item.thumbnail.startsWith('http'))
              ? item.thumbnail
              : null;
            return {
              id: item.id,
              title: item.title || 'University Event',
              day: String(validDate.getDate()).padStart(2, '0'),
              month: months[validDate.getMonth()],
              time: item.time || '10:00 AM - 04:00 PM',
              location: item.location || 'Campus / Virtual',
              image: bannerUrl ? { uri: bannerUrl } : require('../../../assets/icon.png'),
            };
          });
          setEventsList(formatted);
        }
      } catch (err) {
        console.warn('Failed to load home upcoming events:', err);
        if (isMounted) setEventsList([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchEvents();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleEventPress = (event) => {
    router.push({
      pathname: '/event-detail',
      params: {
        id: event.id,
      },
    });
  };

  const handleViewAll = () => {
    router.push('/(tabs)/events');
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingVertical: 24, alignItems: 'center' }]}>
        <ActivityIndicator size="small" color="#0B3B82" />
      </View>
    );
  }

  if (eventsList.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      
      <View style={styles.headerRow}>
        <View style={styles.titleWithBar}>
          <View style={styles.accentBar} />
          <Text style={styles.sectionTitle}>University Events</Text>
        </View>
        <TouchableOpacity
          style={styles.viewAllBtn}
          onPress={handleViewAll}
          activeOpacity={0.7}
        >
          <Text style={styles.viewAllText}>View All</Text>
          <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      
      <View style={styles.eventsContainer}>
        {eventsList.map((event) => (
          <TouchableOpacity
            key={event.id}
            style={styles.eventCard}
            activeOpacity={0.8}
            onPress={() => handleEventPress(event)}
          >
            
            <View style={styles.dateBadge}>
              <Text style={styles.dateDay}>{event.day}</Text>
              <Text style={styles.dateMonth}>{event.month}</Text>
            </View>

            
            <View style={styles.detailsColumn}>
              <Text style={styles.eventTitle} numberOfLines={1}>
                {event.title}
              </Text>
              <View style={styles.metaRow}>
                <Ionicons name="time-outline" size={13} color="#64748B" />
                <Text style={styles.metaText}>{event.time}</Text>
              </View>
              <View style={styles.metaRow}>
                <Ionicons name="location-outline" size={13} color="#64748B" />
                <Text style={styles.metaText} numberOfLines={1}>
                  {event.location}
                </Text>
              </View>
            </View>

            
            <Image
              source={event.image}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  titleWithBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accentBar: {
    width: 3.5,
    height: 16,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.primary,
    marginRight: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  viewAllText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  eventsContainer: {
    gap: SPACING.md,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    ...SHADOWS.card,
  },
  dateBadge: {
    width: 52,
    height: 54,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  dateDay: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 24,
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  detailsColumn: {
    flex: 1,
    paddingRight: SPACING.sm,
    justifyContent: 'center',
  },
  eventTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  metaText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  thumbnail: {
    width: 76,
    height: 64,
    borderRadius: RADIUS.md,
    backgroundColor: '#E2E8F0',
  },
});
