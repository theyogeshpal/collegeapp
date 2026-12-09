import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Dimensions,
  StatusBar,
  Platform,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';
import {
  INITIAL_ACHIEVEMENTS_PENDING,
  INITIAL_ACHIEVEMENTS_APPROVED,
  INITIAL_ACHIEVEMENTS_REJECTED,
} from '../../constants/achievementData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminShareAchievementRejectedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [records, setRecords] = useState(INITIAL_ACHIEVEMENTS_REJECTED || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  useEffect(() => {
    adminDashboardApi.getAchievementRequests(0).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        const mapped = res.data.map((item, idx) => ({
          id: String(item.id || `ach-rej-${idx}`),
          createdBy: item.user?.name || item.username || 'Alumni Member',
          typeOfAchievement: item.type_achievement || 'Promotion/Career Milestone',
          other: item.other_text || '',
          titleOfAchievement: item.title_of_achievement || '',
          description: item.description || '',
          dateOfAchievement: item.date_of_achievement || 'N/A',
          supportingLink: item.link || '',
          uploadDocument: item.file_path || 'achievement_doc.pdf',
          status: 'Rejected',
          reason: item.reason || 'Not approved',
        }));
        setRecords(mapped);
      } else {
        setRecords([]);
      }
    });
  }, []);

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(
      (item) =>
        (item.createdBy && item.createdBy.toLowerCase().includes(q)) ||
        (item.typeOfAchievement && item.typeOfAchievement.toLowerCase().includes(q)) ||
        (item.titleOfAchievement && item.titleOfAchievement.toLowerCase().includes(q)) ||
        (item.reason && item.reason.toLowerCase().includes(q))
    );
  }, [records, searchQuery]);

  const handleViewDoc = (item) => {
    Alert.alert(
      'Uploaded Document',
      `Document: ${item.uploadDocument || 'achievement_doc.pdf'}\n\nSubmitted by ${item.createdBy}`,
      [
        { text: 'Close', style: 'cancel' },
        {
          text: 'Open Link',
          onPress: () => {
            if (item.supportingLink && item.supportingLink.startsWith('http')) {
              Linking.openURL(item.supportingLink).catch(() => {});
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      
      <View style={[styles.topBar, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/admin');
            }
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>SHARE ACHIEVEMENTS PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarBadge}
          onPress={() => router.replace('/admin')}
          activeOpacity={0.7}
        >
          <Ionicons name="shield-checkmark" size={13} color="#C89933" />
          <Text style={styles.topBarBadgeText}>PORTAL</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.pageHeaderRow}>
          <Text style={styles.pageTitle}>Share Achievements (Rejected)</Text>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/share-achievement-pending')}
            activeOpacity={0.8}
          >
            <Ionicons name="time-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Create/Pending ({INITIAL_ACHIEVEMENTS_PENDING.length})</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/share-achievement-approved')}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Approved ({INITIAL_ACHIEVEMENTS_APPROVED.length})</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="close-circle" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Rejected ({records.length})
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.controlsRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search"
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
                style={styles.entriesSelector}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.entriesValue}>{entriesPerPage}</Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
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
                    styles.entriesOption,
                    entriesPerPage === num && styles.entriesOptionActive,
                  ]}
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
                </TouchableOpacity>
              ))}
            </View>
          )}

          
          <View style={styles.viewToggleContainer}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('cards')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="apps-outline"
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

          
          {filteredList.length === 0 ? (
            <View style={styles.noDataBox}>
              <Ionicons name="trophy-outline" size={38} color="#94A3B8" style={{ marginBottom: 8 }} />
              <Text style={styles.noDataText}>No data available in table</Text>
            </View>
          ) : viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredList.map((item) => (
                <View key={item.id} style={styles.itemCard}>
                  
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="trophy" size={20} color="#0B3B82" />
                    </View>
                    <View style={{ flex: 1, paddingLeft: 12 }}>
                      <Text style={styles.cardUserName}>{item.createdBy}</Text>
                      <Text style={styles.cardSubText}>{item.typeOfAchievement}</Text>
                    </View>
                    <View style={styles.statusRejectedBadge}>
                      <Text style={styles.statusRejectedText}>{item.status}</Text>
                    </View>
                  </View>

                  
                  <View style={styles.cardDetailsBox}>
                    <Text style={styles.cardItemTitle}>{item.titleOfAchievement}</Text>
                    <Text style={styles.cardItemDesc}>{item.description}</Text>
                  </View>

                  
                  {item.reason ? (
                    <View style={styles.rejectionReasonBox}>
                      <Text style={styles.rejectionReasonLabel}>Reason for Rejection:</Text>
                      <Text style={styles.rejectionReasonText}>{item.reason}</Text>
                    </View>
                  ) : null}

                  
                  <View style={styles.metaRowWrap}>
                    <View style={styles.metaBadge}>
                      <Ionicons name="calendar-outline" size={12} color="#64748B" style={{ marginRight: 4 }} />
                      <Text style={styles.metaBadgeVal}>{item.dateOfAchievement}</Text>
                    </View>

                    {item.supportingLink ? (
                      <View style={styles.metaBadge}>
                        <Ionicons name="link-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={[styles.metaBadgeVal, { color: '#0B3B82' }]} numberOfLines={1}>
                          {item.supportingLink}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.cardDivider} />

                  
                  <View style={styles.cardActionRow}>
                    <TouchableOpacity
                      style={styles.docViewPillBtn}
                      onPress={() => handleViewDoc(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="eye-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                      <Text style={styles.docViewPillText}>View Document</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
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
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Created By</Text>
                    <Text style={[styles.tableHeaderCell, { width: 170 }]}>Type of Achievement</Text>
                    <Text style={[styles.tableHeaderCell, { width: 90 }]}>Other</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Title of Achievement</Text>
                    <Text style={[styles.tableHeaderCell, { width: 170 }]}>Description</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Date of Achievement</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Supporting Link</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110, textAlign: 'center' }]}>Upload Document</Text>
                    <Text style={[styles.tableHeaderCell, { width: 160 }]}>Reason</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Status</Text>
                  </View>

                  
                  {filteredList.map((item, index) => (
                    <View
                      key={item.id}
                      style={[
                        styles.tableDataRow,
                        index % 2 === 1 && styles.tableDataRowEven,
                      ]}
                    >
                      <View style={[styles.tableDataCell, { width: 140 }]}>
                        <Text style={styles.tableUserLinkText}>{item.createdBy}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 170 }]}>
                        <Text style={styles.tableRegularText}>{item.typeOfAchievement}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 90 }]}>
                        <Text style={styles.tableRegularText}>{item.other || '-'}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 150 }]}>
                        <Text style={styles.tableRegularText}>{item.titleOfAchievement}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 170 }]}>
                        <Text style={styles.tableRegularText} numberOfLines={2}>
                          {item.description}
                        </Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 120 }]}>
                        <Text style={styles.tableRegularText}>{item.dateOfAchievement}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 120 }]}>
                        <Text style={styles.tableRegularText} numberOfLines={1}>
                          {item.supportingLink || '-'}
                        </Text>
                      </View>

                      
                      <View style={[styles.tableDataCell, { width: 110, alignItems: 'center' }]}>
                        <TouchableOpacity
                          style={styles.tableViewDocBtn}
                          onPress={() => handleViewDoc(item)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="eye" size={13} color="#FFFFFF" style={{ marginRight: 4 }} />
                          <Text style={styles.tableViewDocText}>View</Text>
                        </TouchableOpacity>
                      </View>

                      
                      <View style={[styles.tableDataCell, { width: 160 }]}>
                        <Text style={styles.tableReasonText} numberOfLines={2}>
                          {item.reason || '-'}
                        </Text>
                      </View>

                      
                      <View style={[styles.tableDataCell, { width: 100, alignItems: 'center' }]}>
                        <View style={styles.statusRejectedBadge}>
                          <Text style={styles.statusRejectedText}>{item.status}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </>
          )}

          
          <View style={styles.tableFooterRow}>
            <Text style={styles.showingEntriesText}>
              Showing {filteredList.length === 0 ? 0 : 1} to {filteredList.length} of {filteredList.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageBtn} disabled={true}>
                <Text style={styles.pageBtnText}>«</Text>
              </TouchableOpacity>
              <View style={styles.pageNumberBtnActive}>
                <Text style={styles.pageNumberTextActive}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageBtn} disabled={true}>
                <Text style={styles.pageBtnText}>»</Text>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.25)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    marginLeft: 12,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C89933',
    letterSpacing: 0.8,
  },
  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  topBarBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  pageHeaderRow: {
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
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
    gap: 6,
  },
  tabBtnActive: {
    backgroundColor: '#0B3B82',
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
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
    marginBottom: 14,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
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
    paddingVertical: 6,
    gap: 4,
  },
  entriesValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    position: 'absolute',
    right: 16,
    top: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    zIndex: 999,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  entriesOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  entriesOptionActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesOptionText: {
    fontSize: 12,
    color: '#334155',
  },
  entriesOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  viewToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 3,
    marginBottom: 14,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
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
  noDataBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  noDataText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  cardsListContainer: {
    gap: 12,
    marginBottom: 14,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardUserName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
  },
  cardSubText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  statusRejectedBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusRejectedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  cardDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  cardItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  cardItemDesc: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
  },
  rejectionReasonBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 6,
    padding: 8,
    marginBottom: 10,
  },
  rejectionReasonLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 2,
  },
  rejectionReasonText: {
    fontSize: 11,
    color: '#7F1D1D',
    lineHeight: 15,
  },
  metaRowWrap: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  metaBadgeVal: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  docViewPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  docViewPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 10,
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
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 1250,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tableDataRowEven: {
    backgroundColor: '#FAFAFA',
  },
  tableDataCell: {
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tableRegularText: {
    fontSize: 12,
    color: '#475569',
  },
  tableUserLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
  },
  tableReasonText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '500',
  },
  tableViewDocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 4,
  },
  tableViewDocText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  showingEntriesText: {
    fontSize: 11,
    color: '#64748B',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnText: {
    fontSize: 12,
    color: '#64748B',
  },
  pageNumberBtnActive: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNumberTextActive: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
