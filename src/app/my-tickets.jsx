import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  StatusBar,
  Dimensions,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { eventsApi } from '../services/api';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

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

export default function MyTicketsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [ticketsList, setTicketsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const fetchMyTickets = async () => {
    try {
      const res = await eventsApi.getMyTickets();
      const data = res?.data || res || [];
      const list = Array.isArray(data) ? data : (data.data || []);
      const formatted = list.map((item) => {
        const ev = item.event || {};
        return {
          id: item.id,
          ticketId: item.ticket_number || `TKT-${item.id}`,
          title: ev.title || 'Event Pass',
          type: formatEventType(ev.type, ev.price),
          dateTime: formatEventDate(ev.date, ev.time),
          location: ev.location || 'Campus / Virtual',
          status: item.status === 1 || item.status === 'confirmed' ? 'Confirmed' : 'Valid',
          quantity: item.quantity || 1,
        };
      });
      setTicketsList(formatted);
    } catch (err) {
      console.warn('Failed to load my tickets:', err);
      setTicketsList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const [activeTicket, setActiveTicket] = useState(null);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return ticketsList;
    return ticketsList.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.ticketId?.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
    );
  }, [ticketsList, searchQuery]);

  const handleViewTicket = (item) => {
    setActiveTicket(item);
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
          <Text style={styles.topBarSubtitle}>EVENT TICKET PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/all-events')}
          activeOpacity={0.7}
        >
          <Ionicons name="calendar-outline" size={20} color="#FFFFFF" />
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
              fetchMyTickets();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>My Ticket</Text>
            <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/event/my-ticket</Text>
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
              <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>Loading your tickets...</Text>
            </View>
          ) : viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredTickets.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons name="ticket-outline" size={34} color="#0B3B82" />
                  </View>
                  <Text style={styles.emptyCardTitle}>No Tickets Found</Text>
                  <Text style={styles.emptyCardSubtitle}>
                    You have not reserved tickets for any events yet. Browse open university events to book passes.
                  </Text>

                  <TouchableOpacity
                    style={styles.browseEventsCtaBtn}
                    onPress={() => router.push('/all-events')}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="calendar-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.browseEventsCtaBtnText}>Browse All Events</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                filteredTickets.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.eventItemCard}>
                    <View style={styles.cardHeaderRow}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.cardEventTitle}>{item.title}</Text>
                        <View style={styles.cardCategoryRow}>
                          <View style={styles.ticketIdPill}>
                            <Text style={styles.ticketIdPillText}>{item.ticketId || '#TK-9021'}</Text>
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
                        style={styles.cardViewPassBtn}
                        onPress={() => handleViewTicket(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="qr-code-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
                        <Text style={styles.cardViewPassBtnText}>View Entry Pass</Text>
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
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Ticket Id</Text>
                    <Text style={[styles.tableHeaderCell, { width: 80 }]}>Type</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Date & Time</Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Location</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Action</Text>
                  </View>

                  
                  {filteredTickets.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Text style={styles.emptyTableText}>No data available in table</Text>
                    </View>
                  ) : (
                    filteredTickets.slice(0, entriesPerPage).map((item, idx) => (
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
                          <View style={styles.ticketIdPill}>
                            <Text style={styles.ticketIdPillText}>{item.ticketId || '#TK-9021'}</Text>
                          </View>
                        </View>
                        <View style={{ width: 80 }}>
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
                        <View style={{ width: 140, paddingRight: 6 }}>
                          <Text style={styles.metaText}>{item.location}</Text>
                        </View>
                        <View style={[styles.actionCol, { width: 100, justifyContent: 'center' }]}>
                          <TouchableOpacity
                            style={styles.tableActionBtn}
                            onPress={() => handleViewTicket(item)}
                            activeOpacity={0.8}
                          >
                            <Ionicons name="eye-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                            <Text style={styles.tableActionBtnText}>Pass</Text>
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
              Showing 0 to {filteredTickets.length} of {filteredTickets.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageBtn} disabled>
                <Text style={styles.pageBtnText}>«</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pageBtn} disabled>
                <Text style={styles.pageBtnText}>»</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      
      {activeTicket && (
        <Modal
          visible={!!activeTicket}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setActiveTicket(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.ticketCardModal}>
              
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>VCSG UUHF PASS</Text>
                  <Text style={styles.modalSubtitle}>OFFICIAL ENTRY PERMIT</Text>
                </View>
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setActiveTicket(null)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              
              <View style={styles.modalBody}>
                <Text style={styles.ticketEventTitle}>{activeTicket.title}</Text>
                <View style={styles.ticketBadgeRow}>
                  <View style={styles.ticketIdPill}>
                    <Text style={styles.ticketIdPillText}>{activeTicket.ticketId || '#TK-9021'}</Text>
                  </View>
                  <Text style={styles.ticketAttendeeText}>Attendee: {user?.name || 'Verified Alumni'}</Text>
                </View>

                <View style={styles.ticketDottedLine} />

                <View style={styles.ticketMetaRow}>
                  <Text style={styles.ticketMetaLabel}>Date & Time:</Text>
                  <Text style={styles.ticketMetaValue}>{activeTicket.dateTime}</Text>
                </View>
                <View style={styles.ticketMetaRow}>
                  <Text style={styles.ticketMetaLabel}>Location:</Text>
                  <Text style={styles.ticketMetaValue}>{activeTicket.location}</Text>
                </View>
                <View style={styles.ticketMetaRow}>
                  <Text style={styles.ticketMetaLabel}>Pass Type:</Text>
                  <Text style={styles.ticketMetaValue}>{activeTicket.type} Admission</Text>
                </View>

                
                <View style={styles.qrContainer}>
                  <Ionicons name="qr-code" size={100} color="#071D3F" />
                  <Text style={styles.qrHelpText}>Scan at gate entrance for instant clearance</Text>
                </View>

                <TouchableOpacity
                  style={styles.doneBtn}
                  onPress={() => setActiveTicket(null)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.doneBtnText}>Close Pass</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C89933',
    letterSpacing: 1,
    marginTop: 2,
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
    padding: 16,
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
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 0,
  },
  entriesWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  ticketIdPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  ticketIdPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  typeFreeBadge: {
    backgroundColor: '#E2E8F0',
  },
  typePaidBadge: {
    backgroundColor: '#CFFAFE',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  typeFreeText: {
    color: '#475569',
  },
  typePaidText: {
    color: '#0891B2',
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
    marginTop: 2,
  },
  cardViewPassBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 9,
    borderRadius: 8,
  },
  cardViewPassBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyCardState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 20,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptyCardSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    marginBottom: 16,
  },
  browseEventsCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  browseEventsCtaBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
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
    minWidth: 770,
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
    minWidth: 770,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  emptyTableState: {
    width: 770,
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
  metaText: {
    fontSize: 11.5,
    color: '#475569',
  },
  actionCol: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tableActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tableActionBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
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
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },

  // Modal Pass Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  ticketCardModal: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
  },
  modalHeader: {
    backgroundColor: '#071D3F',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  modalSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C89933',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    padding: 18,
  },
  ticketEventTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  ticketBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  ticketAttendeeText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  ticketDottedLine: {
    height: 1,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    marginBottom: 14,
  },
  ticketMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ticketMetaLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  ticketMetaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  qrContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  qrHelpText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 8,
  },
  doneBtn: {
    backgroundColor: '#0B3B82',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  doneBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
