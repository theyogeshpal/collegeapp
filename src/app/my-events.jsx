import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Alert,
  Platform,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { eventsApi } from '../services/api';
import { COLORS } from '../constants/theme';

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

export default function MyEventsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      const res = await eventsApi.getMyEvents();
      let apiEvents = [];
      if (res && res.success !== false) {
        const raw = res.data !== undefined ? res.data : res;
        const list = Array.isArray(raw) ? raw : (raw?.data && Array.isArray(raw.data) ? raw.data : []);
        apiEvents = list.map((item) => ({
          id: item.id,
          title: item.title || 'Untitled Event',
          category: item.category?.name || item.category || (item.event_category_id === 5 ? 'Reunions' : item.event_category_id === 6 ? 'Webinors' : item.event_category_id === 7 ? 'Games' : 'All'),
          type: formatEventType(item.type, item.price),
          dateTime: formatEventDate(item.date, item.time),
          location: item.location || 'Campus / Virtual',
          status: item.status === 1 || item.status === 'approved' ? 'Approved' : (item.status === 0 || item.status === 'pending' ? 'Pending' : 'Published'),
          isMyCreation: true,
        }));
      }

      // Merge with local AsyncStorage events
      let localEvents = [];
      try {
        const stored = await AsyncStorage.getItem('@vcsg_my_events');
        if (stored) {
          localEvents = JSON.parse(stored);
        }
      } catch (storageErr) {
        console.warn('Failed to read local my events:', storageErr);
      }

      const merged = [...apiEvents];
      localEvents.forEach((loc) => {
        const exists = merged.some(
          (m) => m.id === loc.id || (m.title && loc.title && m.title.trim().toLowerCase() === loc.title.trim().toLowerCase())
        );
        if (!exists) {
          merged.push(loc);
        }
      });

      setMyEvents(merged);
    } catch (err) {
      console.warn('Failed to load my events:', err);
      try {
        const stored = await AsyncStorage.getItem('@vcsg_my_events');
        if (stored) {
          setMyEvents(JSON.parse(stored));
        } else {
          setMyEvents([]);
        }
      } catch {
        setMyEvents([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return myEvents;
    return myEvents.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
    );
  }, [myEvents, searchQuery]);

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (item.id) {
                await eventsApi.deleteEvent(item.id);
              }

              try {
                const stored = await AsyncStorage.getItem('@vcsg_my_events');
                if (stored) {
                  const list = JSON.parse(stored);
                  const updated = list.filter((e) => e.id !== item.id && e.title !== item.title);
                  await AsyncStorage.setItem('@vcsg_my_events', JSON.stringify(updated));
                }
              } catch (storageErr) {
                console.warn('Failed to delete from storage:', storageErr);
              }

              setMyEvents((prev) => prev.filter((e) => e.id !== item.id && e.title !== item.title));
              Alert.alert('Deleted', `"${item.title}" has been deleted.`);
            } catch (err) {
              Alert.alert('Error', 'Failed to delete event. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleEdit = (item) => {
    Alert.alert('Edit Event', `Edit details for "${item.title}".`);
  };

  const handleView = (item) => {
    router.push({
      pathname: '/event-detail',
      params: { id: item.id, title: item.title },
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      
      <View style={[styles.topBar, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>MY EVENTS PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/create-event')}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchMyEvents();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>My Event</Text>
            <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/event/my-event</Text>
          </View>
        </View>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.controlsRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search event"
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.entriesWrapper}>
              <Text style={styles.entriesLabel}>Show</Text>
              <TouchableOpacity
                style={styles.entriesPill}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.entriesPillText}>{entriesPerPage}</Text>
                <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 4 }} />
              </TouchableOpacity>
              <Text style={styles.entriesLabel}>entries</Text>
            </View>
          </View>

          {showEntriesDropdown && (
            <View style={styles.entriesDropdownMenu}>
              {[10, 25, 50, 100].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.entriesDropdownItem,
                    entriesPerPage === num && styles.entriesDropdownItemActive,
                  ]}
                  onPress={() => {
                    setEntriesPerPage(num);
                    setShowEntriesDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.entriesDropdownText,
                      entriesPerPage === num && styles.entriesDropdownTextActive,
                    ]}
                  >
                    {num} entries
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          
          <View style={styles.viewModeToggleRow}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('cards')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="albums-outline"
                size={14}
                color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.viewToggleText,
                  viewMode === 'cards' && styles.viewToggleTextActive,
                ]}
              >
                Card View
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('table')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="grid-outline"
                size={14}
                color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.viewToggleText,
                  viewMode === 'table' && styles.viewToggleTextActive,
                ]}
              >
                Table View
              </Text>
            </TouchableOpacity>
          </View>

          
          {loading && !refreshing ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#0B3B82" />
              <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>Loading your events...</Text>
            </View>
          ) : viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredEvents.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="calendar-outline" size={42} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Events Found</Text>
                  <Text style={styles.emptyCardSubtitle}>You have not created or joined any events yet.</Text>
                </View>
              ) : (
                filteredEvents.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.eventItemCard}>
                    <View style={styles.cardHeaderRow}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.cardEventTitle}>{item.title}</Text>
                        <View style={styles.cardCategoryRow}>
                          <View style={styles.categoryPill}>
                            <Text style={styles.categoryPillText}>{item.category}</Text>
                          </View>
                          <View
                            style={[
                              styles.typeBadge,
                              item.type === 'Paid' ? styles.typePaidBadge : styles.typeFreeBadge,
                            ]}
                          >
                            <Text
                              style={[
                                styles.typeBadgeText,
                                item.type === 'Paid' ? styles.typePaidText : styles.typeFreeText,
                              ]}
                            >
                              {item.type}
                            </Text>
                          </View>
                          <View style={styles.statusApprovedBadge}>
                            <Text style={styles.statusApprovedText}>{item.status}</Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    <View style={styles.cardDivider} />

                    <View style={styles.cardMetaGrid}>
                      <View style={styles.cardMetaItem}>
                        <Ionicons name="calendar-outline" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                        <Text style={styles.cardMetaText}>{item.dateTime}</Text>
                      </View>
                      <View style={styles.cardMetaItem}>
                        <Ionicons name="location-outline" size={14} color="#C89933" style={{ marginRight: 6 }} />
                        <Text style={styles.cardMetaText}>{item.location}</Text>
                      </View>
                    </View>

                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.cardActionPillBtn}
                        onPress={() => handleView(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="eye-outline" size={15} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.cardActionPillText}>View</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionPillBtn, { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' }]}
                        onPress={() => handleEdit(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="create-outline" size={15} color="#475569" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionPillText, { color: '#475569' }]}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionPillBtn, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="trash-outline" size={15} color="#DC2626" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionPillText, { color: '#DC2626' }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          ) : (
            <>
              
              <View style={styles.scrollHintBadge}>
                <Ionicons name="swap-horizontal" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.scrollHintText}>Swipe horizontally to view all columns</Text>
              </View>

              
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                persistentScrollbar={true}
                contentContainerStyle={styles.horizontalTableScroll}
              >
                <View style={styles.tableInnerWrapper}>
                  
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, { width: 180 }]}>Event Title</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Category</Text>
                    <Text style={[styles.tableHeaderCell, { width: 75 }]}>Type</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Date & Time</Text>
                    <Text style={[styles.tableHeaderCell, { width: 130 }]}>Location</Text>
                    <Text style={[styles.tableHeaderCell, { width: 95 }]}>Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Action</Text>
                  </View>

                  
                  {filteredEvents.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Text style={styles.emptyTableText}>No events found</Text>
                    </View>
                  ) : (
                    filteredEvents.slice(0, entriesPerPage).map((item, idx) => (
                      <View
                        key={item.id}
                        style={[
                          styles.tableDataRow,
                          idx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd,
                        ]}
                      >
                        <View style={{ width: 180, paddingRight: 10 }}>
                          <Text style={styles.eventTitleText}>{item.title}</Text>
                        </View>

                        
                        <View style={{ width: 120 }}>
                          <View style={styles.categoryPill}>
                            <Text style={styles.categoryPillText}>{item.category}</Text>
                          </View>
                        </View>

                        
                        <View style={{ width: 75 }}>
                          <View
                            style={[
                              styles.typeBadge,
                              item.type === 'Paid' ? styles.typePaidBadge : styles.typeFreeBadge,
                            ]}
                          >
                            <Text
                              style={[
                                styles.typeBadgeText,
                                item.type === 'Paid' ? styles.typePaidText : styles.typeFreeText,
                              ]}
                            >
                              {item.type}
                            </Text>
                          </View>
                        </View>

                        
                        <View style={{ width: 150, paddingRight: 6 }}>
                          <Text style={styles.metaText}>{item.dateTime}</Text>
                        </View>

                        
                        <View style={{ width: 130, paddingRight: 6 }}>
                          <Text style={styles.metaText}>{item.location}</Text>
                        </View>

                        
                        <View style={{ width: 95 }}>
                          <View style={styles.statusApprovedBadge}>
                            <Text style={styles.statusApprovedText}>{item.status}</Text>
                          </View>
                        </View>

                        
                        <View style={[styles.actionCol, { width: 100, justifyContent: 'center' }]}>
                          <TouchableOpacity
                            style={styles.actionIconBtn}
                            onPress={() => handleEdit(item)}
                            hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}
                          >
                            <Ionicons name="create-outline" size={15} color="#0B3B82" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.actionIconBtn, { marginLeft: 6 }]}
                            onPress={() => handleDelete(item)}
                            hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}
                          >
                            <Ionicons name="trash-outline" size={15} color="#DC2626" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.actionIconBtn, { marginLeft: 6 }]}
                            onPress={() => handleView(item)}
                            hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}
                          >
                            <Ionicons name="eye-outline" size={15} color="#475569" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              </ScrollView>
            </>
          )}

          
          <View style={styles.tableFooterRow}>
            <Text style={styles.footerCountText}>
              Showing 1 to {Math.min(filteredEvents.length, entriesPerPage)} of{' '}
              {filteredEvents.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageBtn} disabled>
                <Ionicons name="play-back-outline" size={12} color="#94A3B8" />
              </TouchableOpacity>
              <View style={styles.activePageBtn}>
                <Text style={styles.activePageText}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageBtn} disabled>
                <Ionicons name="play-forward-outline" size={12} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    color: '#C89933',
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.4,
  },
  topBarHomeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  pageHeaderRow: {
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  pageSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#0F172A',
  },
  entriesWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  entriesLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  entriesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  entriesPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    position: 'absolute',
    top: 60,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    zIndex: 99,
    paddingVertical: 4,
    width: 110,
    elevation: 6,
  },
  entriesDropdownItem: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  entriesDropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesDropdownText: {
    fontSize: 12,
    color: '#334155',
  },
  entriesDropdownTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  viewModeToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 3,
    marginBottom: 12,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
  },
  viewToggleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 2 },
    }),
  },
  viewToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  cardsListContainer: {
    gap: 12,
    marginBottom: 14,
  },
  eventItemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 1 },
    }),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardEventTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  cardCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  cardMetaGrid: {
    gap: 6,
    marginBottom: 12,
  },
  cardMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMetaText: {
    fontSize: 12,
    color: '#475569',
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  cardActionPillBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingVertical: 7,
    borderRadius: 8,
  },
  cardActionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  emptyCardState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  scrollHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  scrollHintText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  horizontalTableScroll: {
    paddingBottom: 6,
  },
  tableInnerWrapper: {
    minWidth: 850,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    minWidth: 850,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  tableHeaderCellRight: {
    width: 100,
    textAlign: 'center',
  },
  emptyTableState: {
    width: 850,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyTableText: {
    fontSize: 13.5,
    color: '#64748B',
    fontStyle: 'italic',
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tableRowEven: {
    backgroundColor: '#FFFFFF',
  },
  tableRowOdd: {
    backgroundColor: '#FCFDFF',
  },
  eventTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  categoryPill: {
    backgroundColor: '#EAF3FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  typePaidBadge: {
    backgroundColor: '#E0F2FE',
  },
  typePaidText: {
    color: '#0284C7',
    fontSize: 11,
    fontWeight: '700',
  },
  typeFreeBadge: {
    backgroundColor: '#F1F5F9',
  },
  typeFreeText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 11.5,
    color: '#475569',
  },
  statusApprovedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusApprovedText: {
    color: '#16A34A',
    fontSize: 11,
    fontWeight: '700',
  },
  actionCol: {
    width: 86,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  actionIconBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    marginTop: 6,
  },
  footerCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activePageBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activePageText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
