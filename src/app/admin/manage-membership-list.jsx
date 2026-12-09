import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  StatusBar,
  Dimensions,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageMemberListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [membersList, setMembersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const loadMembers = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await adminDashboardApi.getMembershipMembers();
      const data = res?.data || res || [];
      const list = Array.isArray(data) ? data : (data?.data || []);
      setMembersList(list);
    } catch (err) {
      console.log('Error loading membership members:', err);
      setMembersList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  // Filter members by search
  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return membersList;
    const q = searchQuery.toLowerCase().trim();
    return membersList.filter(
      (m) =>
        (m.userName && m.userName.toLowerCase().includes(q)) ||
        (m.planName && m.planName.toLowerCase().includes(q)) ||
        (m.status && m.status.toLowerCase().includes(q)) ||
        (m.email && m.email.toLowerCase().includes(q))
    );
  }, [membersList, searchQuery]);

  const handleAddSampleMember = () => {
    setMembersList([
      {
        id: 1,
        userName: 'Administrator Alumni',
        email: 'admin@gmail.com',
        planName: 'Life Membership Plan',
        price: '₹5,000',
        status: 'Active',
        createdAt: '2024-01-15',
        expireDate: '2034-01-15',
      },
    ]);
  };

  const handleClearMembers = () => {
    setMembersList([]);
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Manage Membership</Text>
            <Text style={styles.headerSub}>Association Plans & Directory</Text>
          </View>
          <TouchableOpacity style={styles.topBarBadge} activeOpacity={0.8}>
            <Ionicons name="shield-checkmark" size={13} color="#C89933" />
            <Text style={styles.topBarBadgeText}>ADMIN</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadMembers(true)} tintColor="#0B3B82" />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <Text style={styles.pageTitle}>Member List</Text>
          <Text style={styles.pageSubTitle}>Manage registered members and active subscriptions</Text>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-membership-plans')}
            activeOpacity={0.8}
          >
            <Ionicons name="card-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Plans (1)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="people-outline" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Members ({membersList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-membership-guidelines')}
            activeOpacity={0.8}
          >
            <Ionicons name="document-text-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Guidelines</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.controlsRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search members by name, plan..."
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
        </View>

        
        <View style={styles.viewToggleBar}>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
            onPress={() => setViewMode('cards')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="apps-outline"
              size={14}
              color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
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

        
        {viewMode === 'table' ? (
          <View style={styles.tableCard}>
            <View style={styles.tableScrollHint}>
              <Ionicons name="swap-horizontal" size={13} color="#0B3B82" />
              <Text style={styles.tableScrollHintText}>Scroll horizontally to view all columns</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={true} persistentScrollbar={true}>
              <View>
                
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { width: 170 }]}>User name</Text>
                  <Text style={[styles.thCell, { width: 260 }]}>Plan Name</Text>
                  <Text style={[styles.thCell, { width: 150 }]}>Membership date</Text>
                  <Text style={[styles.thCell, { width: 140 }]}>Expired date</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>Status</Text>
                </View>

                
                {filteredMembers.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredMembers.slice(0, entriesPerPage).map((member, index) => (
                    <View
                      key={member.id}
                      style={[styles.tableRow, index % 2 === 1 && styles.tableRowEven]}
                    >
                      
                      <View style={[styles.tdCell, { width: 170, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                        <View style={styles.avatarCircleSmall}>
                          <Ionicons name="person-outline" size={16} color="#94A3B8" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.userNameText} numberOfLines={1}>
                            {member.userName}
                          </Text>
                          {member.email && (
                            <Text style={styles.userEmailSubText} numberOfLines={1}>
                              {member.email}
                            </Text>
                          )}
                        </View>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 260 }]}>
                        <Text style={styles.planNameText} numberOfLines={2}>
                          {member.planName}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 150 }]}>
                        <Text style={styles.dateText}>{member.membershipDate}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 140 }]}>
                        <Text style={styles.dateText}>{member.expiredDate}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <View style={styles.statusBadgeActive}>
                          <Text style={styles.statusBadgeTextActive}>{member.status}</Text>
                        </View>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          </View>
        ) : (
          
          <View style={styles.cardsContainer}>
            {filteredMembers.length === 0 ? (
              <View style={styles.emptyCardState}>
                <Ionicons name="people-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Members Found</Text>
                <Text style={styles.emptyCardSubtitle}>No active member records available.</Text>
              </View>
            ) : (
              filteredMembers.slice(0, entriesPerPage).map((member) => (
                <View key={member.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.avatarCircleSmall}>
                      <Ionicons name="person-outline" size={18} color="#94A3B8" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.cardTitleText}>{member.userName}</Text>
                      <Text style={styles.cardSubText}>{member.planName}</Text>
                    </View>
                    <View style={styles.statusBadgeActive}>
                      <Text style={styles.statusBadgeTextActive}>{member.status}</Text>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.cardInfoGrid}>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Membership Date:</Text>
                      <Text style={styles.cardInfoValue}>{member.membershipDate}</Text>
                    </View>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Expiry Date:</Text>
                      <Text style={styles.cardInfoValue}>{member.expiredDate}</Text>
                    </View>
                    {member.email && (
                      <View style={styles.cardInfoItem}>
                        <Text style={styles.cardInfoLabel}>Email:</Text>
                        <Text style={styles.cardInfoValue}>{member.email}</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        
        <View style={styles.paginationRow}>
          <Text style={styles.paginationText}>
            {filteredMembers.length === 0
              ? 'Showing 0 to 0 of 0 entries'
              : `Showing 1 to ${Math.min(entriesPerPage, filteredMembers.length)} of ${filteredMembers.length} entries`}
          </Text>

          <View style={styles.paginationBtns}>
            <View style={styles.pageBtn}>
              <Ionicons name="chevron-back" size={14} color="#64748B" />
            </View>
            {filteredMembers.length > 0 && (
              <View style={[styles.pageBtn, styles.pageBtnActive]}>
                <Text style={styles.pageBtnTextActive}>1</Text>
              </View>
            )}
            <View style={styles.pageBtn}>
              <Ionicons name="chevron-forward" size={14} color="#64748B" />
            </View>
          </View>
        </View>

        
        <View style={styles.demoHelperRow}>
          {membersList.length === 0 ? (
            <TouchableOpacity style={styles.demoBtn} onPress={handleAddSampleMember}>
              <Ionicons name="eye-outline" size={14} color="#0B3B82" />
              <Text style={styles.demoBtnText}>Preview with Sample Members</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.demoBtn} onPress={handleClearMembers}>
              <Ionicons name="refresh-outline" size={14} color="#64748B" />
              <Text style={[styles.demoBtnText, { color: '#64748B' }]}>
                Reset to Empty State
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ height: 36 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },

  // Academic Header
  header: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
  },

  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  topBarBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },

  // Main Scroll
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // Page Header Row
  pageHeaderRow: {
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  pageSubTitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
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

  // Controls Row: Search Box
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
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

  // View Mode Toggle Pill Bar
  viewToggleBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 3,
    marginBottom: 12,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#EFF6FF',
  },
  viewToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 12,
  },
  tableScrollHint: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E0F2FE',
  },
  tableScrollHintText: {
    fontSize: 11,
    color: '#0369A1',
    fontWeight: '500',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1.5,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  thCell: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tableRowEven: {
    backgroundColor: '#FAFCFF',
  },
  tdCell: {
    paddingRight: 8,
    justifyContent: 'center',
  },
  avatarCircleSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  userNameText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  userEmailSubText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  planNameText: {
    fontSize: 12.5,
    color: '#334155',
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12.5,
    color: '#475569',
  },
  statusBadgeActive: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusBadgeTextActive: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803D',
  },
  emptyTableState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 780,
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
  },

  cardsContainer: {
    gap: 10,
    marginBottom: 12,
  },
  cardItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardSubText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  cardInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 4,
  },
  cardInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardInfoLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  cardInfoValue: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  emptyCardState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  emptyCardSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
  },

  // Pagination
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  paginationText: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  pageBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  pageNavBtnTextActive: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Demo helper
  demoHelperRow: {
    marginTop: 16,
    alignItems: 'center',
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  demoBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0B3B82',
  },
});
