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
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminTranscriptApprovedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [records, setRecords] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [expandedRows, setExpandedRows] = useState({});

  // Fetch live approved transcripts from backend API
  useEffect(() => {
    adminDashboardApi.getTranscriptRequests(1).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        setRecords(res.data);
      } else {
        setRecords([]);
      }
    });
  }, []);

  const toggleRowExpand = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(
      (item) =>
        item.createdBy.toLowerCase().includes(q) ||
        item.requestDocument.toLowerCase().includes(q) ||
        item.utrNumber.toLowerCase().includes(q) ||
        (item.personName && item.personName.toLowerCase().includes(q))
    );
  }, [records, searchQuery]);

  const handleViewDoc = (name, type) => {
    Alert.alert(type, `Viewing ${name} for verification.`);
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
          <Text style={styles.topBarSubtitle}>TRANSCRIPT PORTAL</Text>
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
          <Text style={styles.pageTitle}>Transcript (Approved)</Text>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transcript-pending')}
            activeOpacity={0.8}
          >
            <Ionicons name="time-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Create/Pending</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="checkmark-done" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Approved ({records.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transcript-rejected')}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Rejected (1)</Text>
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

          
          {viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredList.map((item) => {
                const isExpanded = !!expandedRows[item.id];
                return (
                  <View key={item.id} style={styles.recordCard}>
                    
                    <View style={styles.cardHeaderRow}>
                      <TouchableOpacity
                        style={styles.expandCircleBtn}
                        onPress={() => toggleRowExpand(item.id)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={isExpanded ? 'remove-circle' : 'add-circle'}
                          size={22}
                          color={isExpanded ? '#64748B' : '#0B3B82'}
                        />
                      </TouchableOpacity>

                      <View style={{ flex: 1, paddingLeft: 10 }}>
                        <Text style={styles.cardUserName}>{item.createdBy}</Text>
                        <View style={styles.cardStatusRow}>
                          <View style={styles.statusApprovedBadge}>
                            <Text style={styles.statusApprovedText}>{item.status}</Text>
                          </View>
                          <Text style={styles.cardDocTypeText}>
                            {item.requestDocument} • {item.documentType}
                          </Text>
                        </View>
                      </View>
                    </View>

                    
                    <View style={styles.cardMetaGrid}>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Any Other:</Text>
                        <Text style={styles.metaValue}>{item.anyOther || '-'}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Reason:</Text>
                        <Text style={styles.metaValue}>{item.reason || '-'}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>UTR Number:</Text>
                        <Text style={[styles.metaValue, { fontWeight: '700' }]}>{item.utrNumber}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Receiving Method:</Text>
                        <Text style={styles.metaValue}>{item.receivingMethod}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Person Name:</Text>
                        <Text style={styles.metaValue}>{item.personName || '-'}</Text>
                      </View>
                    </View>

                    
                    <View style={styles.docButtonsRow}>
                      <TouchableOpacity
                        style={styles.docViewBlueBtn}
                        onPress={() => handleViewDoc(item.uploadedDocument, 'Uploaded Document')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="document-text-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                        <Text style={styles.docViewBtnText}>View Document</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.docViewReceiptBtn}
                        onPress={() => handleViewDoc(item.uploadedReceipt, 'Uploaded Receipt')}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="receipt-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                        <Text style={styles.docViewBtnText}>View Receipt</Text>
                      </TouchableOpacity>
                    </View>

                    
                    {isExpanded && (
                      <View style={styles.expandedSubBox}>
                        <View style={styles.expandedItemRow}>
                          <Text style={styles.subItemLabel}>Person Email</Text>
                          <Text style={styles.subItemVal}>{item.personEmail}</Text>
                        </View>

                        <View style={styles.expandedItemRow}>
                          <Text style={styles.subItemLabel}>Person Mobile No.</Text>
                          <Text style={styles.subItemVal}>{item.personMobileNo}</Text>
                        </View>

                        <View style={styles.expandedItemRow}>
                          <Text style={styles.subItemLabel}>Other Details of the person</Text>
                          <Text style={styles.subItemVal}>{item.otherDetailsOfPerson}</Text>
                        </View>

                        <View style={styles.expandedItemRow}>
                          <Text style={styles.subItemLabel}>Status</Text>
                          <View style={styles.statusApprovedBadge}>
                            <Text style={styles.statusApprovedText}>{item.status}</Text>
                          </View>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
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
                    <Text style={[styles.tableHeaderCell, { width: 50, textAlign: 'center' }]}></Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Created By</Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Request Document</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>Any Other</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Document Type</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Reason</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120, textAlign: 'center' }]}>Uploaded Document</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>UTR Number</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120, textAlign: 'center' }]}>Uploaded Receipt</Text>
                    <Text style={[styles.tableHeaderCell, { width: 130 }]}>Receiving Method</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Address with Pincode</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>In Person</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Person Name</Text>
                  </View>

                  
                  {filteredList.map((item, index) => {
                    const isExpanded = !!expandedRows[item.id];
                    return (
                      <React.Fragment key={item.id}>
                        <View
                          style={[
                            styles.tableDataRow,
                            index % 2 === 1 && styles.tableDataRowEven,
                          ]}
                        >
                          
                          <View style={[styles.tableDataCell, { width: 50, alignItems: 'center' }]}>
                            <TouchableOpacity
                              onPress={() => toggleRowExpand(item.id)}
                              activeOpacity={0.7}
                            >
                              <Ionicons
                                name={isExpanded ? 'remove-circle' : 'add-circle'}
                                size={18}
                                color={isExpanded ? '#64748B' : '#0B3B82'}
                              />
                            </TouchableOpacity>
                          </View>

                          <View style={[styles.tableDataCell, { width: 140 }]}>
                            <Text style={styles.tableUserLinkText}>{item.createdBy}</Text>
                          </View>

                          <View style={[styles.tableDataCell, { width: 140 }]}>
                            <Text style={styles.tableRegularText}>{item.requestDocument}</Text>
                          </View>

                          <View style={[styles.tableDataCell, { width: 110 }]}>
                            <Text style={styles.tableRegularText}>{item.anyOther}</Text>
                          </View>

                          <View style={[styles.tableDataCell, { width: 120 }]}>
                            <Text style={styles.tableRegularText}>{item.documentType}</Text>
                          </View>

                          <View style={[styles.tableDataCell, { width: 120 }]}>
                            <Text style={styles.tableRegularText}>{item.reason}</Text>
                          </View>

                          
                          <View style={[styles.tableDataCell, { width: 120, alignItems: 'center' }]}>
                            <TouchableOpacity
                              style={styles.tableBlueViewBtn}
                              onPress={() => handleViewDoc(item.uploadedDocument, 'Uploaded Document')}
                              activeOpacity={0.8}
                            >
                              <Text style={styles.tableBtnText}>View</Text>
                            </TouchableOpacity>
                          </View>

                          <View style={[styles.tableDataCell, { width: 120 }]}>
                            <Text style={styles.tableRegularText}>{item.utrNumber}</Text>
                          </View>

                          
                          <View style={[styles.tableDataCell, { width: 120, alignItems: 'center' }]}>
                            <TouchableOpacity
                              style={styles.tableReceiptViewBtn}
                              onPress={() => handleViewDoc(item.uploadedReceipt, 'Uploaded Receipt')}
                              activeOpacity={0.8}
                            >
                              <Text style={styles.tableBtnText}>View</Text>
                            </TouchableOpacity>
                          </View>

                          <View style={[styles.tableDataCell, { width: 130 }]}>
                            <Text style={styles.tableRegularText}>{item.receivingMethod}</Text>
                          </View>

                          <View style={[styles.tableDataCell, { width: 150 }]}>
                            <Text style={styles.tableRegularText}>{item.addressWithPincode || '-'}</Text>
                          </View>

                          <View style={[styles.tableDataCell, { width: 110 }]}>
                            <Text style={styles.tableRegularText}>{item.inPerson}</Text>
                          </View>

                          <View style={[styles.tableDataCell, { width: 120 }]}>
                            <Text style={styles.tableRegularText}>{item.personName}</Text>
                          </View>
                        </View>

                        
                        {isExpanded && (
                          <View style={styles.tableExpandedRow}>
                            <View style={styles.expandedSubTableWrapper}>
                              <View style={styles.subItemRow}>
                                <Text style={styles.subItemHeader}>Person Email</Text>
                                <Text style={styles.subItemValue}>{item.personEmail}</Text>
                              </View>
                              <View style={styles.subItemRow}>
                                <Text style={styles.subItemHeader}>Person Mobile No.</Text>
                                <Text style={styles.subItemValue}>{item.personMobileNo}</Text>
                              </View>
                              <View style={styles.subItemRow}>
                                <Text style={styles.subItemHeader}>Other Details of the person</Text>
                                <Text style={styles.subItemValue}>{item.otherDetailsOfPerson}</Text>
                              </View>
                              <View style={styles.subItemRow}>
                                <Text style={styles.subItemHeader}>Status</Text>
                                <View style={styles.statusApprovedBadge}>
                                  <Text style={styles.statusApprovedText}>{item.status}</Text>
                                </View>
                              </View>
                            </View>
                          </View>
                        )}
                      </React.Fragment>
                    );
                  })}
                </View>
              </ScrollView>
            </>
          )}

          
          <View style={styles.tableFooterRow}>
            <Text style={styles.showingEntriesText}>
              Showing 1 to {filteredList.length} of {filteredList.length} entries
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
  cardsListContainer: {
    gap: 12,
    marginBottom: 14,
  },
  recordCard: {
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
  expandCircleBtn: {
    padding: 2,
  },
  cardUserName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B3B82',
  },
  cardStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
  },
  statusApprovedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusApprovedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  cardDocTypeText: {
    fontSize: 11,
    color: '#64748B',
  },
  cardMetaGrid: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    gap: 6,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  metaValue: {
    fontSize: 12,
    color: '#0F172A',
  },
  docButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  docViewBlueBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 8,
    borderRadius: 6,
  },
  docViewReceiptBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#071D3F',
    paddingVertical: 8,
    borderRadius: 6,
  },
  docViewBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  expandedSubBox: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 10,
    gap: 8,
  },
  expandedItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subItemLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  subItemVal: {
    fontSize: 12,
    color: '#0F172A',
  },
  horizontalTableScroll: {
    paddingBottom: 6,
  },
  tableInnerWrapper: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 1540,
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
  tableUserLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
  },
  tableRegularText: {
    fontSize: 12,
    color: '#475569',
  },
  tableBlueViewBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 4,
  },
  tableReceiptViewBtn: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 4,
  },
  tableBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tableExpandedRow: {
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 54,
    paddingVertical: 12,
  },
  expandedSubTableWrapper: {
    gap: 8,
  },
  subItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  subItemHeader: {
    width: 220,
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  subItemValue: {
    fontSize: 12,
    color: '#0F172A',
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
