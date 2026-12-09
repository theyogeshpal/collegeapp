import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { electionApi } from '../services/api/electionApi';
import AppHeaderBar from '../components/common/AppHeaderBar';
import RoleBasedDrawer from '../components/navigation/RoleBasedDrawer';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ElectionsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { isLoggedIn, user } = useAuth();

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState(params?.tab || 'elections'); // 'elections' | 'board' | 'my-votes'
  const [searchQuery, setSearchQuery] = useState('');

  const [elections, setElections] = useState([]);
  const [boardMembers, setBoardMembers] = useState([]);
  const [myVotes, setMyVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [elRes, boardRes] = await Promise.all([
        electionApi.getElections().catch(() => ({ data: [] })),
        electionApi.getBoardMembers().catch(() => ({ data: [] })),
      ]);

      const elData = Array.isArray(elRes?.data) ? elRes.data : (elRes?.data?.data || []);
      setElections(elData);

      const boardData = Array.isArray(boardRes?.data) ? boardRes.data : (boardRes?.data?.data || []);
      setBoardMembers(boardData);

      if (isLoggedIn) {
        const votesRes = await electionApi.getMyVotes().catch(() => ({ data: [] }));
        const vData = Array.isArray(votesRes?.data) ? votesRes.data : (votesRes?.data?.data || []);
        setMyVotes(vData);
      }
    } catch (err) {
      console.warn('Failed to load elections data', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const filteredElections = useMemo(() => {
    if (!searchQuery.trim()) return elections;
    const q = searchQuery.toLowerCase();
    return elections.filter(
      (e) =>
        e.title?.toLowerCase().includes(q) ||
        e.session?.toLowerCase().includes(q) ||
        e.details?.toLowerCase().includes(q)
    );
  }, [elections, searchQuery]);

  const filteredBoardMembers = useMemo(() => {
    if (!searchQuery.trim()) return boardMembers;
    const q = searchQuery.toLowerCase();
    return boardMembers.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.designation_name?.toLowerCase().includes(q) ||
        m.company?.toLowerCase().includes(q)
    );
  }, [boardMembers, searchQuery]);

  return (
    <View style={styles.container}>
      <AppHeaderBar onMenuPress={() => setDrawerVisible(true)} />

      
      <RoleBasedDrawer visible={drawerVisible} onClose={() => setDrawerVisible(false)} />

      
      <LinearGradient
        colors={['#071D3F', '#0B3B82', '#1E40AF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroSection}
      >
        <View style={styles.heroBadgeRow}>
          <View style={styles.heroBadge}>
            <Ionicons name="checkbox-outline" size={13} color="#C89933" style={{ marginRight: 5 }} />
            <Text style={styles.heroBadgeText}>ALUMNI GOVERNANCE & ELECTIONS</Text>
          </View>
        </View>

        <Text style={styles.heroTitle}>Committee Elections & Voting</Text>
        <Text style={styles.heroSubtitle}>
          Exercise your democratic right as a verified VCSG alumnus. Elect your executive committee board members and view official certified results.
        </Text>

        
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search elections, candidates or board..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'elections' && styles.tabButtonActive]}
          onPress={() => setActiveTab('elections')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="ballot-outline"
            size={16}
            color={activeTab === 'elections' ? '#C89933' : '#64748B'}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabText, activeTab === 'elections' && styles.tabTextActive]}>
            Elections ({elections.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'board' && styles.tabButtonActive]}
          onPress={() => setActiveTab('board')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="people-outline"
            size={16}
            color={activeTab === 'board' ? '#C89933' : '#64748B'}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabText, activeTab === 'board' && styles.tabTextActive]}>
            Executive Board ({boardMembers.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'my-votes' && styles.tabButtonActive]}
          onPress={() => {
            if (!isLoggedIn) {
              Alert.alert('Sign In Required', 'Please sign in to view your secret ballot voting receipts.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign In', onPress: () => router.push('/login') },
              ]);
              return;
            }
            setActiveTab('my-votes');
          }}
          activeOpacity={0.8}
        >
          <Ionicons
            name="checkmark-done-circle-outline"
            size={16}
            color={activeTab === 'my-votes' ? '#C89933' : '#64748B'}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabText, activeTab === 'my-votes' && styles.tabTextActive]}>
            My Votes ({myVotes.length})
          </Text>
        </TouchableOpacity>
      </View>

      
      {loading ? (
        <View style={styles.loaderCenter}>
          <ActivityIndicator size="large" color="#0B3B82" />
          <Text style={styles.loaderText}>Loading alumni elections & ballots...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />}
          showsVerticalScrollIndicator={false}
        >
          
          {activeTab === 'elections' && (
            <View>
              {filteredElections.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <Ionicons name="archive-outline" size={54} color="#CBD5E1" />
                  <Text style={styles.emptyStateTitle}>No Committee Elections Found</Text>
                  <Text style={styles.emptyStateSub}>
                    There are currently no active or scheduled alumni committee elections matching your query.
                  </Text>
                </View>
              ) : (
                filteredElections.map((el) => {
                  return (
                    <TouchableOpacity
                      key={el.id}
                      style={styles.electionCard}
                      activeOpacity={0.9}
                      onPress={() => router.push(`/election-detail?id=${el.id}`)}
                    >
                      
                      <View style={styles.cardHeaderRow}>
                        <View style={styles.sessionBadge}>
                          <Ionicons name="calendar-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                          <Text style={styles.sessionBadgeText}>Session: {el.session || '2026-2028'}</Text>
                        </View>

                        <View style={[styles.statusBadgePill, { backgroundColor: el.status_color + '1A' }]}>
                          <View style={[styles.statusDot, { backgroundColor: el.status_color }]} />
                          <Text style={[styles.statusBadgeText, { color: el.status_color }]}>
                            {el.status_label || 'Active'}
                          </Text>
                        </View>
                      </View>

                      
                      <Text style={styles.electionTitle}>{el.title}</Text>
                      {el.details ? (
                        <Text style={styles.electionDetails} numberOfLines={2}>
                          {el.details.replace(/<[^>]*>/g, '')}
                        </Text>
                      ) : null}

                      
                      <View style={styles.timelineBox}>
                        <View style={styles.timelineItem}>
                          <Ionicons name="time-outline" size={14} color="#64748B" />
                          <Text style={styles.timelineLabel}>Voting Starts:</Text>
                          <Text style={styles.timelineValue}>
                            {el.vote_start_date ? new Date(el.vote_start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}
                          </Text>
                        </View>
                        <View style={styles.timelineItem}>
                          <Ionicons name="hourglass-outline" size={14} color="#64748B" />
                          <Text style={styles.timelineLabel}>Voting Ends:</Text>
                          <Text style={styles.timelineValue}>
                            {el.vote_end_date ? new Date(el.vote_end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}
                          </Text>
                        </View>
                      </View>

                      
                      <View style={styles.metricRow}>
                        <View style={styles.metricItem}>
                          <Text style={styles.metricNumber}>{el.candidates_count || 0}</Text>
                          <Text style={styles.metricLabel}>Approved Candidates</Text>
                        </View>
                        <View style={styles.metricDivider} />
                        <View style={styles.metricItem}>
                          <Text style={styles.metricNumber}>{el.total_votes_count || 0}</Text>
                          <Text style={styles.metricLabel}>Total Votes Cast</Text>
                        </View>
                        <View style={styles.metricDivider} />
                        <View style={styles.metricItem}>
                          <Ionicons
                            name={el.has_user_voted ? 'checkmark-circle' : 'finger-print-outline'}
                            size={18}
                            color={el.has_user_voted ? '#059669' : '#0B3B82'}
                          />
                          <Text style={[styles.metricLabel, { color: el.has_user_voted ? '#059669' : '#0B3B82', fontWeight: '700' }]}>
                            {el.has_user_voted ? 'Voted' : 'Eligible to Vote'}
                          </Text>
                        </View>
                      </View>

                      
                      <View style={styles.actionButtonRow}>
                        <TouchableOpacity
                          style={[styles.primaryActionBtn, el.is_live ? styles.liveActionBtn : {}]}
                          activeOpacity={0.85}
                          onPress={() => router.push(`/election-detail?id=${el.id}`)}
                        >
                          <Ionicons
                            name={el.is_result_done ? 'trophy-outline' : el.is_live ? 'checkbox' : 'eye-outline'}
                            size={16}
                            color="#FFFFFF"
                            style={{ marginRight: 6 }}
                          />
                          <Text style={styles.primaryActionBtnText}>
                            {el.is_result_done
                              ? 'View Official Certified Results'
                              : el.is_live
                              ? 'Enter Live Ballot & Cast Vote'
                              : 'Inspect Election & Candidates'}
                          </Text>
                          <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          )}

          
          {activeTab === 'board' && (
            <View>
              <View style={styles.boardHeaderBanner}>
                <Ionicons name="shield-checkmark" size={24} color="#C89933" style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.boardHeaderTitle}>Executive Board of Management</Text>
                  <Text style={styles.boardHeaderSub}>
                    Officially elected office bearers leading the Veer Chandra Singh Garhwali Uttarakhand University Alumni Association.
                  </Text>
                </View>
              </View>

              {filteredBoardMembers.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <Ionicons name="people-outline" size={54} color="#CBD5E1" />
                  <Text style={styles.emptyStateTitle}>No Board Members Listed</Text>
                  <Text style={styles.emptyStateSub}>
                    Executive board members will appear here once election results are certified by university management.
                  </Text>
                </View>
              ) : (
                <View style={styles.boardGrid}>
                  {filteredBoardMembers.map((member) => (
                    <View key={member.id} style={styles.boardCard}>
                      <Image source={{ uri: member.photo }} style={styles.boardAvatar} resizeMode="cover" />
                      <View style={styles.boardInfo}>
                        <View style={styles.boardDesignationBadge}>
                          <Text style={styles.boardDesignationText}>{member.designation_name}</Text>
                        </View>
                        <Text style={styles.boardName}>{member.name}</Text>
                        <Text style={styles.boardCompany} numberOfLines={1}>
                          <Ionicons name="business-outline" size={12} color="#64748B" /> {member.company}
                        </Text>
                        <Text style={styles.boardTerm}>
                          <Ionicons name="ribbon-outline" size={12} color="#C89933" /> Term: {member.session}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          
          {activeTab === 'my-votes' && (
            <View>
              {myVotes.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <Ionicons name="finger-print-outline" size={54} color="#CBD5E1" />
                  <Text style={styles.emptyStateTitle}>No Ballots Cast Yet</Text>
                  <Text style={styles.emptyStateSub}>
                    When you participate in an active alumni committee election, your confidential cryptographic ballot receipts will be logged here.
                  </Text>
                </View>
              ) : (
                myVotes.map((v) => (
                  <View key={v.id} style={styles.receiptCard}>
                    <View style={styles.receiptTopRow}>
                      <View style={styles.receiptPill}>
                        <Ionicons name="shield-checkmark" size={12} color="#059669" style={{ marginRight: 4 }} />
                        <Text style={styles.receiptPillText}>CONFIDENTIAL VOTE RECORDED</Text>
                      </View>
                      <Text style={styles.receiptDate}>{v.voted_at}</Text>
                    </View>

                    <Text style={styles.receiptElectionTitle}>{v.election_title}</Text>

                    <View style={styles.receiptCandidateBox}>
                      <Image source={{ uri: v.candidate_photo }} style={styles.receiptAvatar} />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.receiptPositionLabel}>VOTED POSITION</Text>
                        <Text style={styles.receiptPositionName}>{v.designation_name}</Text>
                        <Text style={styles.receiptCandidateName}>Candidate: {v.candidate_name}</Text>
                      </View>
                    </View>

                    <View style={styles.receiptFooter}>
                      <Ionicons name="lock-closed" size={12} color="#64748B" style={{ marginRight: 4 }} />
                      <Text style={styles.receiptFooterText}>Ballot Token ID: #VOTE-{v.id}-SECURE-VERIFIED</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...SHADOWS.medium,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.45)',
  },
  heroBadgeText: {
    color: '#F7D58B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 12.5,
    color: '#DCE7F5',
    lineHeight: 18,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 42,
    ...SHADOWS.light,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    marginHorizontal: 3,
  },
  tabButtonActive: {
    backgroundColor: '#071D3F',
  },
  tabText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  loaderCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loaderText: {
    marginTop: 12,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#64748B',
  },
  electionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.medium,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sessionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  sessionBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  statusBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  electionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 6,
  },
  electionDetails: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  timelineBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineLabel: {
    fontSize: 11.5,
    color: '#64748B',
    marginLeft: 6,
    marginRight: 6,
    fontWeight: '600',
  },
  timelineValue: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '700',
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: 16,
    fontWeight: '900',
    color: '#071D3F',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#CBD5E1',
  },
  actionButtonRow: {
    marginTop: 2,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#071D3F',
    paddingVertical: 11,
    borderRadius: 10,
  },
  liveActionBtn: {
    backgroundColor: '#0B3B82',
    borderWidth: 1,
    borderColor: '#C89933',
  },
  primaryActionBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 36,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 10,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginTop: 14,
    marginBottom: 6,
  },
  emptyStateSub: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  boardHeaderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071D3F',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  boardHeaderTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  boardHeaderSub: {
    fontSize: 11.5,
    color: '#CBD5E1',
    lineHeight: 16,
  },
  boardGrid: {
    gap: 12,
  },
  boardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.light,
  },
  boardAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E2E8F0',
    borderWidth: 2,
    borderColor: '#C89933',
  },
  boardInfo: {
    flex: 1,
    marginLeft: 14,
  },
  boardDesignationBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 4,
  },
  boardDesignationText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
  },
  boardName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 2,
  },
  boardCompany: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 3,
  },
  boardTerm: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
  },
  receiptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.light,
  },
  receiptTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  receiptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  receiptPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 0.5,
  },
  receiptDate: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  receiptElectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 12,
  },
  receiptCandidateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  receiptAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E2E8F0',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  receiptPositionLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.6,
  },
  receiptPositionName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0B3B82',
  },
  receiptCandidateName: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '700',
  },
  receiptFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  receiptFooterText: {
    fontSize: 10.5,
    color: '#64748B',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
});
