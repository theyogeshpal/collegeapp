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
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';
import {
  INITIAL_APPROVED_MENTORS,
  INITIAL_PENDING_MENTORS,
  INITIAL_REJECTED_MENTORS,
} from '../../constants/mentorData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminMentorRejectedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [rejectedList, setRejectedList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  // Fetch live rejected mentors from backend
  useEffect(() => {
    adminDashboardApi.getMentorRequests(2).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        const mapped = res.data.map((item, idx) => ({
          id: String(item.id || `mentor-rej-${idx}`),
          createdById: item.user?.id || item.created_by || 18024,
          createdBy: item.user?.name || item.name || 'Alumni Member',
          areasOfMentoring: item.areas_of_mentoring || item.area_of_mentoring || 'Career Guidance',
          anyOther: item.any_other || '',
          menteeLevel: item.mentee_level || item.level || 'Undergraduate Students',
          availability: item.availability || 'N/A',
          modeOfCommunication: item.mode_of_communication || 'Online',
          additionalInformation: item.additional_information || '',
          status: 'Rejected',
          reason: item.reason || 'Not approved',
        }));
        setRejectedList(mapped);
      } else {
        setRejectedList([]);
      }
    });
  }, []);

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return rejectedList;
    const q = searchQuery.toLowerCase().trim();
    return rejectedList.filter(
      (m) =>
        m.createdBy.toLowerCase().includes(q) ||
        m.areasOfMentoring.toLowerCase().includes(q) ||
        (m.reason && m.reason.toLowerCase().includes(q))
    );
  }, [rejectedList, searchQuery]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.topHeader, { paddingTop: topInset + 6 }]}>
        <View style={styles.topHeaderContent}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/admin');
              }
            }}
            activeOpacity={0.8}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerUniTitle}>VCSG UUHF BHARSAR</Text>
            <Text style={styles.headerPageTitle}>Be a Mentor (Rejected)</Text>
          </View>

          <TouchableOpacity
            style={styles.portalNavBtn}
            onPress={() => router.replace('/admin')}
            activeOpacity={0.7}
          >
            <Ionicons name="home-outline" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.portalNavBtnText}>Portal</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.subHeaderBanner}>
          <Text style={styles.pageTitle}>Be a Mentor (Rejected)</Text>
          <TouchableOpacity
            style={styles.addNewMentorBtn}
            onPress={() => router.replace('/admin/mentor-pending')}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addNewMentorBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/mentor-pending')}
            activeOpacity={0.8}
          >
            <Ionicons name="time-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Pending ({INITIAL_PENDING_MENTORS.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/mentor-approved')}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Approved ({INITIAL_APPROVED_MENTORS.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, styles.tabBtnActive]}
            activeOpacity={0.9}
          >
            <Ionicons name="close-circle" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Rejected ({rejectedList.length})
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tableCardContainer}>
          
          <View style={styles.controlsBar}>
            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#94A3B8" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search mentors..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            
            <View style={styles.rightControlsRow}>
              <View style={styles.entriesPickerWrap}>
                <Text style={styles.entriesLabel}>Show</Text>
                <TouchableOpacity
                  style={styles.entriesSelector}
                  onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.entriesVal}>{entriesPerPage}</Text>
                  <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
                <Text style={styles.entriesLabel}>entries</Text>
              </View>

              
              <View style={styles.viewToggleWrap}>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'cards' && styles.toggleBtnActive]}
                  onPress={() => setViewMode('cards')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="grid-outline"
                    size={14}
                    color={viewMode === 'cards' ? '#FFFFFF' : '#475569'}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'table' && styles.toggleBtnActive]}
                  onPress={() => setViewMode('table')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="list-outline"
                    size={15}
                    color={viewMode === 'table' ? '#FFFFFF' : '#475569'}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          
          {showEntriesDropdown && (
            <View style={styles.entriesDropdownMenu}>
              {[10, 25, 50, 100].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[styles.entriesOption, entriesPerPage === num && styles.entriesOptionActive]}
                  onPress={() => {
                    setEntriesPerPage(num);
                    setShowEntriesDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.entriesOptionText,
                      entriesPerPage === num && styles.entriesOptionTextActive,
                    ]}
                  >
                    {num} entries
                  </Text>
                  {entriesPerPage === num && <Ionicons name="checkmark" size={14} color="#0B3B82" />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          
          <View style={styles.resultsHeaderRow}>
            <Text style={styles.resultsCountText}>
              Showing {filteredList.length === 0 ? 0 : 1} to {Math.min(filteredList.length, entriesPerPage)} of{' '}
              {filteredList.length} entries
            </Text>
          </View>

          
          {viewMode === 'table' ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScrollHorizontal}>
              <View style={styles.tableContainer}>
                
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { width: 140 }]}>Created By</Text>
                  <Text style={[styles.thCell, { width: 140 }]}>Areas of Mentoring</Text>
                  <Text style={[styles.thCell, { width: 100 }]}>Any Other</Text>
                  <Text style={[styles.thCell, { width: 200 }]}>Mentee Level</Text>
                  <Text style={[styles.thCell, { width: 140 }]}>Availability</Text>
                  <Text style={[styles.thCell, { width: 150 }]}>Mode of Communication</Text>
                  <Text style={[styles.thCell, { width: 180 }]}>Additional Information</Text>
                  <Text style={[styles.thCell, { width: 180 }]}>Reason</Text>
                  <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>Status</Text>
                </View>

                
                {filteredList.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Ionicons name="document-text-outline" size={32} color="#CBD5E1" />
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredList.slice(0, entriesPerPage).map((item, index) => (
                    <View
                      key={item.id}
                      style={[styles.tableDataRow, index % 2 === 1 && styles.tableDataRowAlt]}
                    >
                      <View style={[styles.tdCellWrap, { width: 140 }]}>
                        <Text style={styles.createdByText} numberOfLines={1}>
                          {item.createdBy}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 140 }]}>
                        <Text style={styles.tdText} numberOfLines={1}>
                          {item.areasOfMentoring}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 100 }]}>
                        <Text style={styles.tdTextMuted}>{item.anyOther || '-'}</Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 200 }]}>
                        <Text style={styles.tdText} numberOfLines={2}>
                          {item.menteeLevel}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 140 }]}>
                        <Text style={styles.tdText} numberOfLines={1}>
                          {item.availability}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 150 }]}>
                        <Text style={styles.tdText} numberOfLines={1}>
                          {item.modeOfCommunication}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 180 }]}>
                        <Text style={styles.tdText} numberOfLines={2}>
                          {item.additionalInformation || '-'}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 180 }]}>
                        <Text style={styles.reasonText} numberOfLines={2}>
                          {item.reason || 'Not specified'}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 100, alignItems: 'center' }]}>
                        <View style={styles.rejectedBadge}>
                          <Text style={styles.rejectedBadgeText}>Rejected</Text>
                        </View>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          ) : (
            /* VIEW MODE B: CARDS VIEW */
            <View style={styles.cardsListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="shield-outline" size={42} color="#CBD5E1" />
                  <Text style={styles.emptyCardTitle}>No Rejected Applications</Text>
                  <Text style={styles.emptyCardSubtitle}>
                    There are no rejected alumni mentorship applications.
                  </Text>
                </View>
              ) : (
                filteredList.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.mentorCard}>
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.avatarInitialBox}>
                        <Text style={styles.avatarInitialText}>
                          {item.createdBy.charAt(0)}
                        </Text>
                      </View>

                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.cardMentorName}>{item.createdBy}</Text>
                        <Text style={styles.cardAreaText}>{item.areasOfMentoring}</Text>
                      </View>

                      <View style={styles.rejectedBadge}>
                        <Text style={styles.rejectedBadgeText}>Rejected</Text>
                      </View>
                    </View>

                    {item.reason && (
                      <View style={styles.reasonBox}>
                        <Text style={styles.reasonLabel}>DECLINE REASON:</Text>
                        <Text style={styles.reasonDesc}>{item.reason}</Text>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
          )}

          
          <View style={styles.paginationFooter}>
            <Text style={styles.paginationInfo}>
              Showing 0 to 0 of 0 entries
            </Text>
            <View style={styles.paginationButtons}>
              <TouchableOpacity style={styles.pageArrowBtn} disabled={true}>
                <Ionicons name="play-back" size={12} color="#CBD5E1" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.pageArrowBtn} disabled={true}>
                <Ionicons name="play-forward" size={12} color="#CBD5E1" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topHeader: {
    backgroundColor: '#071D3F',
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.3)',
  },
  topHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerUniTitle: {
    fontSize: 11,
    color: '#C89933',
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  headerPageTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    gap: 4,
  },
  adminBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },
  portalNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  portalNavBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  subHeaderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#071D3F',
  },
  addNewMentorBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
    elevation: 2,
    shadowColor: '#071D3F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  addNewMentorBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13.5,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 5,
  },
  tabBtnActive: {
    backgroundColor: '#0B3B82',
    shadowColor: '#0B3B82',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tableCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    minWidth: 180,
    height: 42,
    backgroundColor: '#F8FAFC',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
  },
  rightControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  entriesPickerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  entriesLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  entriesSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  entriesVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
  },
  entriesDropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  entriesOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  entriesOptionActive: {
    backgroundColor: '#F0FDF4',
  },
  entriesOptionText: {
    fontSize: 13,
    color: '#334155',
  },
  entriesOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  viewToggleWrap: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 2,
  },
  toggleBtn: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#0B3B82',
  },
  resultsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultsCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  tableScrollHorizontal: {
    marginBottom: 12,
  },
  tableContainer: {
    minWidth: 1250,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  thCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  tableDataRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tableDataRowAlt: {
    backgroundColor: '#FAFCFF',
  },
  tdCellWrap: {
    paddingRight: 8,
  },
  createdByText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  tdText: {
    fontSize: 12,
    color: '#334155',
  },
  tdTextMuted: {
    fontSize: 12,
    color: '#94A3B8',
  },
  reasonText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
  },
  rejectedBadge: {
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  rejectedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  emptyTableState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 8,
  },
  cardsListContainer: {
    gap: 12,
  },
  emptyCardState: {
    paddingVertical: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
    marginTop: 10,
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  mentorCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarInitialBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#DC2626',
  },
  cardMentorName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
  },
  cardAreaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  reasonBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginTop: 6,
  },
  reasonLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#991B1B',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  reasonDesc: {
    fontSize: 12,
    color: '#B91C1C',
  },
  paginationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  paginationInfo: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pageArrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
});
