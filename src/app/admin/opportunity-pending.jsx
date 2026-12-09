import React, { useEffect, useState, useMemo } from 'react';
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
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  mapJobCategory,
  mapEmployeeStatus,
  formatDeadlineDate,
} from '../../constants/opportunitiesData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PendingOpportunitiesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  // Access Control: Block non-admin alumni members
  if (!user?.isAdmin) {
    return (
      <View style={[styles.screen, { paddingTop: topInset, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }]}>
        <View style={styles.restrictedCard}>
          <View style={styles.restrictedIconBox}>
            <Ionicons name="lock-closed" size={38} color="#DC2626" />
          </View>
          <Text style={styles.restrictedTitle}>Access Restricted</Text>
          <Text style={styles.restrictedDesc}>
            The Pending Share Opportunities queue is exclusively accessible to Administrators. Alumni members can share new opportunities or view existing listings.
          </Text>

          <TouchableOpacity
            style={styles.restrictedPrimaryBtn}
            onPress={() => router.replace('/all-share-opportunities')}
            activeOpacity={0.8}
          >
            <Ionicons name="briefcase-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.restrictedPrimaryBtnText}>Go to All Opportunities</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.restrictedSecondaryBtn}
            onPress={() => router.replace('/admin')}
            activeOpacity={0.8}
          >
            <Ionicons name="home-outline" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
            <Text style={styles.restrictedSecondaryBtnText}>Back to Portal</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const [pendingList, setPendingList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  useEffect(() => {
    adminDashboardApi.getOpportunityRequests(0).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        const mapped = res.data.map((item, idx) => ({
          id: String(item.id || `opp-${idx}`),
          title: item.title || '',
          company: item.company_name || 'Alumni Enterprise',
          category: mapJobCategory(item.category, item.job_category),
          location: item.location || 'Remote / Hybrid',
          type: mapEmployeeStatus(item.employee_status),
          salary: item.salary || 'Competitive',
          deadline: formatDeadlineDate(item.application_deadline),
          postedBy: item.contact_person || 'Alumni Member',
          description: item.job_responsibility || item.job_context || '',
          logo: null,
        }));
        setPendingList(mapped);
      } else {
        setPendingList([]);
      }
    });
  }, []);

  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return pendingList;
    return pendingList.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
    );
  }, [pendingList, searchQuery]);

  const handleApprove = (item) => {
    Alert.alert(
      'Approve Opportunity',
      `Publish "${item.title}" from ${item.company} to the University Job Portal?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve & Publish',
          onPress: async () => {
            try {
              await adminDashboardApi.updateOpportunityStatus(item.id, 1);
              setPendingList((prev) => prev.filter((p) => p.id !== item.id));
              Alert.alert('Approved!', `"${item.title}" is now active and visible to all alumni and students.`);
            } catch {
              Alert.alert('Error', 'Failed to approve opportunity on server.');
            }
          },
        },
      ]
    );
  };

  const handleReject = (item) => {
    Alert.alert(
      'Reject Opportunity',
      `Reject "${item.title}" job post?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject Submission',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminDashboardApi.updateOpportunityStatus(item.id, 2);
              setPendingList((prev) => prev.filter((p) => p.id !== item.id));
              Alert.alert('Rejected', 'The opportunity submission has been rejected.');
            } catch {
              Alert.alert('Error', 'Failed to reject opportunity on server.');
            }
          },
        },
      ]
    );
  };

  const handleView = (item) => {
    router.push({
      pathname: '/opportunity-detail',
      params: { id: item.id, title: item.title, slug: item.slug },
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
          <Text style={styles.topBarSubtitle}>ADMIN CONSOLE • PENDING POSTS</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/all-share-opportunities')}
          activeOpacity={0.7}
        >
          <Ionicons name="briefcase-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>Pending Share Opportunities List</Text>
            <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/admin/job-post/pending-job-post</Text>
          </View>
        </View>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.controlsRow}>
            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Job Posts"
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
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="briefcase-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Pending Job Posts</Text>
                  <Text style={styles.emptyCardSubtitle}>No data available in table</Text>
                </View>
              ) : (
                filteredList.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.itemCard}>
                    <View style={styles.cardHeaderRow}>
                      <Image source={item.companyLogo} style={styles.thumbImg} resizeMode="contain" />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardCompany}>{item.company}</Text>
                      </View>
                      <View style={styles.statusPendingBadge}>
                        <Text style={styles.statusPendingText}>{item.status}</Text>
                      </View>
                    </View>

                    <View style={styles.metaPillsRow}>
                      <View style={styles.metaPill}>
                        <Ionicons name="pricetag-outline" size={11} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.metaPillText}>{item.category}</Text>
                      </View>

                      <View style={styles.metaPill}>
                        <Ionicons name="briefcase-outline" size={11} color="#334155" style={{ marginRight: 4 }} />
                        <Text style={styles.metaPillText}>{item.employeeStatus}</Text>
                      </View>

                      <View style={styles.metaPill}>
                        <Ionicons name="cash-outline" size={11} color="#16A34A" style={{ marginRight: 4 }} />
                        <Text style={[styles.metaPillText, { color: '#16A34A', fontWeight: '700' }]}>{item.salary}</Text>
                      </View>
                    </View>

                    <View style={styles.deadlineContainer}>
                      <Ionicons name="time-outline" size={13} color="#D97706" style={{ marginRight: 4 }} />
                      <Text style={styles.deadlineText}>Deadline: {item.applicationDeadline}</Text>
                    </View>

                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        onPress={() => handleView(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="eye-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.cardActionBtnText}>Review</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionBtn, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
                        onPress={() => handleReject(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close-circle-outline" size={14} color="#DC2626" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionBtnText, { color: '#DC2626' }]}>Reject</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionBtn, { backgroundColor: '#16A34A', borderColor: '#16A34A' }]}
                        onPress={() => handleApprove(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionBtnText, { color: '#FFFFFF' }]}>Approve</Text>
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
                    <Text style={[styles.tableHeaderCell, { width: 75, textAlign: 'center' }]}>Company</Text>
                    <Text style={[styles.tableHeaderCell, { width: 180 }]}>Title</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>Category</Text>
                    <Text style={[styles.tableHeaderCell, { width: 115 }]}>Employee Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100 }]}>Salary</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Application Deadline</Text>
                    <Text style={[styles.tableHeaderCell, { width: 90, textAlign: 'center' }]}>Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120, textAlign: 'center' }]}>Action</Text>
                  </View>

                  
                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableStateRow}>
                      <Text style={styles.emptyTableText}>No data available in table</Text>
                    </View>
                  ) : (
                    filteredList.slice(0, entriesPerPage).map((item, index) => (
                      <View
                        key={item.id}
                        style={[
                          styles.tableDataRow,
                          index % 2 === 1 && styles.tableDataRowEven,
                        ]}
                      >
                        
                        <View style={[styles.tableDataCell, { width: 75, alignItems: 'center' }]}>
                          <Image source={item.companyLogo} style={styles.tableThumbImg} resizeMode="contain" />
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 180 }]}>
                          <Text style={styles.tableTitleText} numberOfLines={2}>
                            {item.title}
                          </Text>
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 110 }]}>
                          <Text style={styles.tableCategoryText}>{item.category}</Text>
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 115 }]}>
                          <Text style={styles.tableStatusText}>{item.employeeStatus}</Text>
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 100 }]}>
                          <Text style={styles.tableSalaryText}>{item.salary}</Text>
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 150 }]}>
                          <Text style={styles.tableDeadlineText}>{item.applicationDeadline}</Text>
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 90, alignItems: 'center' }]}>
                          <View style={styles.statusPendingBadge}>
                            <Text style={styles.statusPendingText}>{item.status}</Text>
                          </View>
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 120, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}>
                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#F0FDF4' }]}
                            onPress={() => handleApprove(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="checkmark" size={15} color="#16A34A" />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#FEF2F2' }]}
                            onPress={() => handleReject(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="close" size={15} color="#DC2626" />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#EFF6FF' }]}
                            onPress={() => handleView(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="eye-outline" size={15} color="#0B3B82" />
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
            <Text style={styles.showingEntriesText}>
              Showing {filteredList.length === 0 ? 0 : 1} to{' '}
              {Math.min(filteredList.length, entriesPerPage)} of {filteredList.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity
                style={[styles.pageNavBtn, styles.pageNavBtnDisabled]}
                disabled
              >
                <Text style={styles.pageNavBtnText}>«</Text>
              </TouchableOpacity>

              {filteredList.length > 0 && (
                <TouchableOpacity style={[styles.pageNavBtn, styles.pageNavBtnActive]}>
                  <Text style={[styles.pageNavBtnText, styles.pageNavBtnTextActive]}>1</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.pageNavBtn, styles.pageNavBtnDisabled]}
                disabled
              >
                <Text style={styles.pageNavBtnText}>»</Text>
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
  topBarHomeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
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
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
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
  cardsListContainer: {
    gap: 12,
    marginBottom: 14,
  },
  emptyCardState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbImg: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardCompany: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  statusPendingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706',
  },
  metaPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 10,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaPillText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },
  deadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 10,
  },
  deadlineText: {
    fontSize: 11,
    color: '#B45309',
    fontWeight: '600',
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  cardActionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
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
    minWidth: 940,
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
  emptyTableStateRow: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  emptyTableText: {
    fontSize: 13,
    color: '#64748B',
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tableDataRowEven: {
    backgroundColor: '#FAFAFA',
  },
  tableDataCell: {
    justifyContent: 'center',
  },
  tableThumbImg: {
    width: 36,
    height: 36,
    borderRadius: 4,
  },
  tableTitleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  tableCategoryText: {
    fontSize: 12,
    color: '#475569',
  },
  tableStatusText: {
    fontSize: 12,
    color: '#334155',
  },
  tableSalaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
  },
  tableDeadlineText: {
    fontSize: 11,
    color: '#64748B',
  },
  tableActionIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
    gap: 4,
  },
  pageNavBtn: {
    minWidth: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
  },
  pageNavBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  pageNavBtnDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  pageNavBtnText: {
    fontSize: 12,
    color: '#64748B',
  },
  pageNavBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Restricted Access View
  restrictedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    elevation: 4,
    shadowColor: '#071D3F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  restrictedIconBox: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  restrictedTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 10,
  },
  restrictedDesc: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  restrictedPrimaryBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  restrictedPrimaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  restrictedSecondaryBtn: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
  },
  restrictedSecondaryBtnText: {
    color: '#0B3B82',
    fontWeight: '700',
    fontSize: 14,
  },
});
