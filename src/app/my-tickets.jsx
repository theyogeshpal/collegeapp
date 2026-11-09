import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function MyTicketsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Currently empty matching Screenshot 3 (media_1794218382155_df73004a.png)
  const [myTicketsList, setMyTicketsList] = useState([]);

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
        <Text style={styles.navBarTitle}>My Ticket</Text>
        <TouchableOpacity
          style={styles.browseShortcutBtn}
          onPress={() => router.push('/all-events')}
          activeOpacity={0.8}
        >
          <Ionicons name="ticket-outline" size={18} color="#0B3B82" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.tableCardContainer}>
          <View style={styles.headingRow}>
            <View>
              <Text style={styles.pageHeading}>My Ticket</Text>
              <Text style={styles.pageSubText}>
                Active entry passes, seminar permits and QR registrations for {user?.name || 'you'}.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.browseEventsBtnTop}
              onPress={() => router.push('/all-events')}
              activeOpacity={0.85}
            >
              <Ionicons name="grid-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
              <Text style={styles.browseEventsBtnTopText}>Browse</Text>
            </TouchableOpacity>
          </View>

          {/* Search Bar & Show Entries Row */}
          <View style={styles.searchFilterRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search event"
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

          {/* Table Headers */}
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.thText, { flex: 2 }]}>EVENT TITLE</Text>
            <Text style={[styles.thText, { width: 80, textAlign: 'center' }]}>TICKET ID</Text>
            <Text style={[styles.thText, { width: 55, textAlign: 'center' }]}>TYPE</Text>
          </View>

          {/* Table Body - Empty state matching screenshot */}
          {myTicketsList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="ticket-outline" size={32} color="#0B3B82" />
              </View>
              <Text style={styles.emptyTableText}>No data available in table</Text>
              <Text style={styles.emptySubText}>
                You have not registered for any events yet. Browse open university events to book passes.
              </Text>

              <TouchableOpacity
                style={styles.browseEventsCtaBtn}
                activeOpacity={0.85}
                onPress={() => router.push('/all-events')}
              >
                <Ionicons name="calendar-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.browseEventsCtaBtnText}>Browse All Events</Text>
              </TouchableOpacity>
            </View>
          ) : (
            myTicketsList.map((item) => (
              <View key={item.id} style={styles.tableRowCard}>
                <Text style={styles.eventTitleText}>{item.title}</Text>
              </View>
            ))
          )}

          {/* Pagination Footer matching Web */}
          <View style={styles.paginationFooter}>
            <Text style={styles.paginationEntriesText}>
              Showing 0 to {myTicketsList.length} of {myTicketsList.length} entries
            </Text>

            <View style={styles.paginationNavRow}>
              <TouchableOpacity style={styles.pageArrowBtn} disabled>
                <Text style={styles.pageArrowText}>«</Text>
              </TouchableOpacity>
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
  browseShortcutBtn: {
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
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pageHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: '#071D3F',
  },
  pageSubText: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    maxWidth: 220,
  },
  browseEventsBtnTop: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    ...SHADOWS.small,
  },
  browseEventsBtnTopText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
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
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 12,
    marginTop: 8,
  },
  emptyIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTableText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  emptySubText: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 16,
  },
  browseEventsCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    ...SHADOWS.small,
  },
  browseEventsCtaBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tableRowCard: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  eventTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#071D3F',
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
});
