import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 4 Exact Records Read from Screenshot (media_1794218350777_7b2b4b6a.png)
const ALL_EVENTS_DATA = [
  {
    id: 'event-1',
    title: 'Walnut Nursery Establishment and Propagation Techniques for Sustainable Agroforestry',
    category: 'All',
    type: 'Free',
    dateTime: '8th November, 12:00:00 AM',
    location: 'MTC Pratapnagar',
  },
  {
    id: 'event-2',
    title: 'Career Journey of Alumni',
    category: 'All',
    type: 'Paid',
    dateTime: '12th April, 10:00:00 AM',
    location: 'Bharsar',
  },
  {
    id: 'event-3',
    title: 'Alumni Get Together',
    category: 'Reunions',
    type: 'Free',
    dateTime: '5th April, 06:00:00 PM',
    location: 'Dehradun',
  },
  {
    id: 'event-4',
    title: 'Alumni Meet',
    category: 'Reunions',
    type: 'Free',
    dateTime: '5th April, 10:00:00 AM',
    location: 'VCSG UUHF, Bharsar',
  },
];

export default function AllEventsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return ALL_EVENTS_DATA;
    const q = searchQuery.toLowerCase();
    return ALL_EVENTS_DATA.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleReservation = (event) => {
    Alert.alert(
      'Event Reservation',
      `Would you like to reserve a seat for:\n\n"${event.title}"\n\nDate: ${event.dateTime}\nLocation: ${event.location}\nType: ${event.type}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Reservation',
          onPress: () =>
            Alert.alert(
              'Reservation Confirmed!',
              `Your pass for "${event.title}" has been issued. Check My Tickets for details.`
            ),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      {/* 1. TOP NAVBAR */}
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>
        <Text style={styles.navBarTitle}>All Event</Text>
        <TouchableOpacity
          style={styles.createShortcutBtn}
          onPress={() => router.push('/create-event')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={18} color="#0B3B82" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Main Table Card Wrapper matching Web */}
        <View style={styles.tableCardContainer}>
          <Text style={styles.pageHeading}>All Event</Text>

          {/* Search Bar & Entries Count Row */}
          <View style={styles.searchFilterRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search all event"
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.entriesBadge}>
              <Text style={styles.entriesLabel}>Show</Text>
              <View style={styles.entriesCountBox}>
                <Text style={styles.entriesCountText}>10</Text>
              </View>
              <Text style={styles.entriesLabel}>entries</Text>
            </View>
          </View>

          {/* Table Header Labels Bar */}
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.thText, { flex: 2 }]}>EVENT TITLE</Text>
            <Text style={[styles.thText, { width: 75, textAlign: 'center' }]}>CATEGORY</Text>
            <Text style={[styles.thText, { width: 55, textAlign: 'center' }]}>TYPE</Text>
          </View>

          {/* Table Rows */}
          {filteredEvents.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={32} color="#CBD5E1" style={{ marginBottom: 6 }} />
              <Text style={styles.emptyText}>No data available in table</Text>
            </View>
          ) : (
            filteredEvents.map((item, index) => (
              <View key={item.id} style={styles.tableRowCard}>
                <View style={styles.rowMainCol}>
                  <Text style={styles.eventTitleText}>{item.title}</Text>
                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={12} color="#64748B" style={{ marginRight: 4 }} />
                      <Text style={styles.metaText}>{item.dateTime}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="location-outline" size={12} color="#E11D48" style={{ marginRight: 4 }} />
                      <Text style={styles.metaText} numberOfLines={1}>
                        {item.location}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Badges & Reservation Button */}
                <View style={styles.rowRightCol}>
                  <View style={styles.badgesGroup}>
                    <View style={styles.categoryPillYellow}>
                      <Text style={styles.categoryPillText}>{item.category}</Text>
                    </View>

                    <View
                      style={[
                        styles.typePill,
                        item.type === 'Paid' ? styles.typePillPaid : styles.typePillFree,
                      ]}
                    >
                      <Text
                        style={[
                          styles.typePillText,
                          item.type === 'Paid' && { color: '#0284C7' },
                        ]}
                      >
                        {item.type}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.reservationBtn}
                    activeOpacity={0.7}
                    onPress={() => handleReservation(item)}
                  >
                    <Text style={styles.reservationBtnText}>Reservation</Text>
                    <Ionicons name="chevron-forward" size={12} color="#0B3B82" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          {/* Pagination Footer matching Web */}
          <View style={styles.paginationFooter}>
            <Text style={styles.paginationEntriesText}>
              Showing 1 to {filteredEvents.length} of {ALL_EVENTS_DATA.length} entries
            </Text>

            <View style={styles.paginationNavRow}>
              <TouchableOpacity style={styles.pageArrowBtn} disabled>
                <Text style={styles.pageArrowText}>«</Text>
              </TouchableOpacity>
              <View style={styles.pageNumberActive}>
                <Text style={styles.pageNumberActiveText}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageArrowBtn} disabled>
                <Text style={styles.pageArrowText}>»</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    ...SHADOWS.small,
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
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  createShortcutBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  tableCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  pageHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 16,
  },
  searchFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#071D3F',
  },
  entriesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  entriesLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  entriesCountBox: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#F8FAFC',
  },
  entriesCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#071D3F',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  thText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.5,
  },
  tableRowCard: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  rowMainCol: {
    marginBottom: 8,
  },
  eventTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#071D3F',
    lineHeight: 18,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11,
    color: '#64748B',
  },
  rowRightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  badgesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryPillYellow: {
    backgroundColor: '#FEF08A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  categoryPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#854D0E',
  },
  typePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  typePillFree: {
    backgroundColor: '#F1F5F9',
  },
  typePillPaid: {
    backgroundColor: '#E0F2FE',
  },
  typePillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
  },
  reservationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  reservationBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
    textDecorationLine: 'underline',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyText: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '600',
  },
  paginationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  paginationEntriesText: {
    fontSize: 11,
    color: '#64748B',
  },
  paginationNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageArrowBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  pageArrowText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  pageNumberActive: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  pageNumberActiveText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
