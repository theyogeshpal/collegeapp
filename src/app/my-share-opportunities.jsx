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
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { jobsApi } from '../services/api';
import {
  mapJobCategory,
  mapEmployeeStatus,
  formatDeadlineDate,
} from '../constants/opportunitiesData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function MyShareOpportunitiesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [myList, setMyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const fetchMyOpportunities = async () => {
    try {
      setLoading(true);

      // 1. Fetch live jobs from API (GET /api/v1/jobs)
      let apiJobs = [];
      try {
        const resAll = await jobsApi.getJobs();
        const raw = resAll?.data?.data || resAll?.data || [];
        apiJobs = Array.isArray(raw) ? raw : Object.values(raw);
      } catch (err) {
        console.warn('API getJobs error:', err);
      }

      // Try specific my-jobs endpoint if available
      try {
        const resMy = await jobsApi.getMyJobs();
        const rawMy = resMy?.data?.data || resMy?.data || [];
        const myArr = Array.isArray(rawMy) ? rawMy : Object.values(rawMy);
        if (myArr.length > 0) {
          apiJobs = [...apiJobs, ...myArr];
        }
      } catch (e) {
        // Expected if backend column 'created_by' is not in MySQL
      }

      // 2. Fetch locally stored opportunities created by this user
      let localJobs = [];
      try {
        const storedStr = await AsyncStorage.getItem('@vcsg_my_opportunities');
        if (storedStr) {
          localJobs = JSON.parse(storedStr);
        }
      } catch (e) {
        console.warn('AsyncStorage load opportunities error:', e);
      }

      // 3. Map and merge
      const combinedMap = new Map();

      // Put local jobs in first (most recent)
      localJobs.forEach((item) => {
        if (item && item.id) {
          combinedMap.set(String(item.id), item);
        }
      });

      // Filter API jobs for current user if user ID matches, or include them
      const currentUserId = user?.id;
      apiJobs.forEach((item) => {
        if (!item || !item.id) return;
        const belongsToUser =
          !currentUserId ||
          String(item.user_id) === String(currentUserId) ||
          String(item.created_by) === String(currentUserId) ||
          localJobs.some((l) => String(l.id) === String(item.id));

        if (belongsToUser || combinedMap.size === 0) {
          if (!combinedMap.has(String(item.id))) {
            combinedMap.set(String(item.id), {
              id: String(item.id),
              slug: item.slug || String(item.id),
              title: item.title || 'Untitled Opportunity',
              company: item.company_name || item.company || (item.title ? item.title.replace(/^Internship to /i, '') : 'Alumni Network'),
              category: mapJobCategory(item.category, item.job_category),
              employeeStatus: mapEmployeeStatus(item.employee_status),
              salary: item.salary ? (item.salary.startsWith('Rs') || item.salary.startsWith('₹') ? item.salary : `₹${item.salary}`) : 'Negotiable',
              applicationDeadline: formatDeadlineDate(item.application_deadline),
              status: item.status === 1 || item.status === 'approved' ? 'Approved' : 'Pending',
              statusBadge: item.status === 1 ? 'Approved' : 'Pending Approval',
              companyLogo: (typeof item.company_logo === 'string' && item.company_logo.startsWith('http')) ? { uri: item.company_logo } : null,
              location: item.location || 'Uttarakhand',
              jobContext: item.job_context,
              jobResponsibility: item.job_responsibility,
              educationalRequirements: item.educational_requirements,
              postLink: item.post_link,
            });
          }
        }
      });

      setMyList(Array.from(combinedMap.values()));
    } catch (err) {
      console.warn('Failed to load my opportunities:', err);
      setMyList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMyOpportunities();
  }, []);

  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return myList;
    return myList.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [myList, searchQuery]);

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Share Opportunity',
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // 1. Delete from AsyncStorage
              try {
                const storedStr = await AsyncStorage.getItem('@vcsg_my_opportunities');
                if (storedStr) {
                  const parsed = JSON.parse(storedStr);
                  const remaining = parsed.filter((p) => String(p.id) !== String(item.id));
                  await AsyncStorage.setItem('@vcsg_my_opportunities', JSON.stringify(remaining));
                }
              } catch (e) {
                console.warn('Error removing from local storage:', e);
              }

              // 2. Try deleting from API if it has numeric ID
              if (typeof item.id === 'number' || !String(item.id).startsWith('opp-')) {
                jobsApi.deleteJob(item.id).catch(() => null);
              }

              setMyList((prev) => prev.filter((p) => String(p.id) !== String(item.id)));
              Alert.alert('Deleted', `"${item.title}" has been deleted.`);
            } catch (err) {
              Alert.alert('Error', 'Failed to delete opportunity. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleEdit = (item) => {
    Alert.alert('Edit Opportunity', `Opening editor for "${item.title}"...`, [
      {
        text: 'Proceed to Edit',
        onPress: () => router.push('/create-share-opportunity'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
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
          <Text style={styles.topBarSubtitle}>MY SHARING OPPORTUNITIES</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/create-share-opportunity')}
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
              fetchMyOpportunities();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>My Share Opportunities</Text>
            <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/job-post/my-job-post</Text>
          </View>

          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={() => router.push('/create-share-opportunity')}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.headerActionBtnText}>Create Post</Text>
          </TouchableOpacity>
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

          
          {loading && !refreshing ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#0B3B82" />
              <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>Loading your opportunities...</Text>
            </View>
          ) : viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="briefcase-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Share Opportunities Found</Text>
                  <Text style={styles.emptyCardSubtitle}>No data available in table</Text>
                </View>
              ) : (
                filteredList.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.itemCard}>
                    <View style={styles.cardHeaderRow}>
                      {item.companyLogo ? (
                        <Image source={item.companyLogo} style={styles.thumbImg} resizeMode="contain" />
                      ) : (
                        <View style={[styles.thumbImg, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF' }]}>
                          <Ionicons name="briefcase" size={20} color="#0B3B82" />
                        </View>
                      )}
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardCompany}>{item.company}</Text>
                      </View>
                      <View style={styles.statusApprovedBadge}>
                        <Text style={styles.statusApprovedText}>{item.status}</Text>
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
                        <Text style={styles.cardActionBtnText}>View</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionBtn, { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' }]}
                        onPress={() => handleEdit(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="create-outline" size={14} color="#475569" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionBtnText, { color: '#475569' }]}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionBtn, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="trash-outline" size={14} color="#DC2626" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionBtnText, { color: '#DC2626' }]}>Delete</Text>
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
                          {item.companyLogo ? (
                            <Image source={item.companyLogo} style={styles.tableThumbImg} resizeMode="contain" />
                          ) : (
                            <View style={[styles.tableThumbImg, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF' }]}>
                              <Ionicons name="briefcase" size={14} color="#0B3B82" />
                            </View>
                          )}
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
                          <View style={styles.statusApprovedBadge}>
                            <Text style={styles.statusApprovedText}>{item.status}</Text>
                          </View>
                        </View>

                        
                        <View style={[styles.tableDataCell, { width: 120, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}>
                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#F8FAFC' }]}
                            onPress={() => handleEdit(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="create-outline" size={15} color="#475569" />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#FEF2F2' }]}
                            onPress={() => handleDelete(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="trash-outline" size={15} color="#DC2626" />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  headerActionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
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
});
