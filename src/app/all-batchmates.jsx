import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Platform,
  StatusBar,
  Linking,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { alumniApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AVAILABLE_BATCH_YEARS = [
  '2014', '2015', '2016', '2017', '2018', '2019', '2020',
  '2021', '2022', '2023', '2024', '2025', '2013', '2012', '2011', '2010'
];

const AVATAR_COLORS = [
  '#0B3B82', '#1E40AF', '#059669', '#D97706', '#7C3AED',
  '#DC2626', '#0284C7', '#4F46E5', '#0D9488', '#B45309'
];

const getAvatarColor = (name) => {
  if (!name) return '#0B3B82';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name) => {
  if (!name) return 'AL';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export default function AllBatchmatesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { isLoggedIn, user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  // Default to user's batch if available, fallback to 2014
  const initialBatch = params?.batchYear || user?.batch || user?.batch_year || '2014';
  const [selectedBatch, setSelectedBatch] = useState(initialBatch);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [expandedRows, setExpandedRows] = useState({});

  const toggleExpand = (id) => {
    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const fetchBatchmates = async () => {
    setLoading(true);
    try {
      const res = await alumniApi.getMyBatchmates();
      const raw = res?.data?.batchmates || res?.data || [];
      const list = Array.isArray(raw) ? raw : [];

      // Filter by selectedBatch
      const filteredByBatch = list.filter((m) => {
        const itemBatch = String(m.batch || m.batch_year || '');
        if (itemBatch === String(selectedBatch)) {
          // If logged-in user is Shivang (Forestry 2014), also align department if specified
          if (String(selectedBatch) === '2014' && user?.name?.toLowerCase().includes('shivang')) {
            return (m.degree || '').toLowerCase().includes('forestry');
          }
          return true;
        }
        return false;
      });

      const mapped = filteredByBatch.map((m) => ({
        id: String(m.id),
        name: m.name || 'Alumni Member',
        batch: String(m.batch || m.batch_year || selectedBatch),
        passingYear: m.passing_year || (m.batch ? String(Number(m.batch) + 4) : '2018'),
        degree: m.degree || m.course || 'Forestry',
        college: m.college || 'College of Horticulture, Bharsar',
        email: m.email || '',
        mobile: m.mobile || '',
        company: m.company || '',
        designation: m.designation || '',
        city: m.city ? (typeof m.city === 'string' ? m.city : 'Uttarakhand') : '',
        avatar: (typeof m.avatar === 'string' && m.avatar.startsWith('http')) ? { uri: m.avatar } : null,
      }));

      setMembers(mapped);
    } catch (err) {
      console.warn('Failed to load batchmates:', err);
      setMembers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBatchmates();
  }, [selectedBatch, user?.batch]);

  // Filter by search query (Name, Email, Mobile, Degree)
  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.mobile.toLowerCase().includes(q) ||
        m.degree.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q)
    );
  }, [members, searchQuery]);

  const handleCall = (member) => {
    if (member.mobile) {
      Linking.openURL(`tel:${member.mobile}`).catch(() => {
        Alert.alert('Cannot Place Call', `Unable to open phone app for ${member.mobile}`);
      });
    } else {
      Alert.alert('No Mobile Number', `${member.name} has not registered a mobile number.`);
    }
  };

  const handleEmail = (member) => {
    if (member.email) {
      Linking.openURL(`mailto:${member.email}?subject=Hello from VCSG UUHF Alumni Network`).catch(() => {
        Alert.alert('Cannot Open Email', `Unable to open mail client for ${member.email}`);
      });
    } else {
      Alert.alert('No Email Address', `${member.name} has not registered an email address.`);
    }
  };

  const handleChat = (member) => {
    router.push({
      pathname: '/chat',
      params: {
        receiverId: member.id,
        name: member.name,
        avatar: typeof member.avatar?.uri === 'string' ? member.avatar.uri : '',
      },
    });
  };

  const handleViewProfile = (member) => {
    router.push({
      pathname: '/alumni-profile',
      params: { id: member.id, name: member.name },
    });
  };

  const isCurrentUser = (member) => {
    if (!user) return false;
    if (user.id && String(user.id) === String(member.id)) return true;
    if (user.email && member.email && user.email.toLowerCase() === member.email.toLowerCase()) return true;
    if (user.name && member.name && user.name.toLowerCase() === member.name.toLowerCase()) return true;
    return false;
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      {/* TOP APP BAR */}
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
          <Text style={styles.topBarSubtitle}>MY BATCHMATES</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarActionBtn}
          onPress={() => router.push('/alumni-directory')}
          activeOpacity={0.8}
        >
          <Ionicons name="search" size={18} color="#FFFFFF" />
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
              fetchBatchmates();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        {/* PAGE HEADER ROW */}
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>My BatchMates</Text>
            <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/alumni/list-batchmates</Text>
          </View>

          <TouchableOpacity
            style={styles.findAlumniBtn}
            onPress={() => router.push('/alumni-directory')}
            activeOpacity={0.85}
          >
            <Ionicons name="search" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.findAlumniBtnText}>Find an Alumni</Text>
          </TouchableOpacity>
        </View>

        {/* BATCH SELECTOR PILLS */}
        <View style={styles.batchSelectorContainer}>
          <Text style={styles.batchSelectorLabel}>Select Batch Year:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.batchPillsScroll}
          >
            {AVAILABLE_BATCH_YEARS.map((year) => {
              const isSelected = selectedBatch === year;
              const isUserBatch = user?.batch === year || (!user?.batch && year === '2014');
              return (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.batchPill,
                    isSelected && styles.batchPillActive,
                    isUserBatch && !isSelected && styles.batchPillUserBatch,
                  ]}
                  onPress={() => setSelectedBatch(year)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="school"
                    size={12}
                    color={isSelected ? '#FFFFFF' : '#0B3B82'}
                    style={{ marginRight: 4 }}
                  />
                  <Text style={[styles.batchPillText, isSelected && styles.batchPillTextActive]}>
                    Batch {year}
                  </Text>
                  {isUserBatch && (
                    <View style={[styles.youBadge, isSelected && styles.youBadgeActive]}>
                      <Text style={[styles.youBadgeText, isSelected && styles.youBadgeTextActive]}>
                        YOU
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* MAIN CARD CONTAINER */}
        <View style={styles.cardContainer}>
          {/* CONTROLS ROW */}
          <View style={styles.controlsRow}>
            {/* Search Box */}
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Batchmates"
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

            {/* Entries Dropdown Selector */}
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

          {/* Show entries menu */}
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

          {/* VIEW MODE TOGGLE BUTTONS */}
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
              <Text style={[styles.viewToggleText, viewMode === 'cards' && styles.viewToggleTextActive]}>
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
              <Text style={[styles.viewToggleText, viewMode === 'table' && styles.viewToggleTextActive]}>
                Table View
              </Text>
            </TouchableOpacity>
          </View>

          {/* CONTENT SECTION */}
          {loading && !refreshing ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#0B3B82" />
              <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>
                Loading Batch {selectedBatch} batchmates...
              </Text>
            </View>
          ) : viewMode === 'cards' ? (
            /* CARD VIEW */
            <View style={styles.cardsListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="people-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Batchmates Found</Text>
                  <Text style={styles.emptyCardSubtitle}>No registered records found for Batch {selectedBatch}</Text>
                </View>
              ) : (
                filteredList.slice(0, entriesPerPage).map((member) => {
                  const isExpanded = !!expandedRows[member.id];
                  const selfUser = isCurrentUser(member);

                  return (
                    <View key={member.id} style={styles.batchmateCard}>
                      {/* Top Header Row */}
                      <View style={styles.cardHeaderRow}>
                        {member.avatar ? (
                          <Image source={member.avatar} style={styles.cardAvatar} resizeMode="cover" />
                        ) : (
                          <View style={[styles.cardAvatarFallback, { backgroundColor: getAvatarColor(member.name) }]}>
                            <Text style={styles.avatarFallbackText}>{getInitials(member.name)}</Text>
                          </View>
                        )}

                        <View style={styles.cardHeaderInfo}>
                          <View style={styles.nameBadgeRow}>
                            <Text style={styles.memberNameText}>{member.name}</Text>
                            {selfUser && (
                              <View style={styles.selfBadgePill}>
                                <Text style={styles.selfBadgeText}>YOU</Text>
                              </View>
                            )}
                          </View>

                          <View style={styles.cardPillsRow}>
                            <View style={styles.batchBadge}>
                              <Text style={styles.batchBadgeText}>Batch {member.batch}</Text>
                            </View>
                            <View style={styles.passingYearBadge}>
                              <Text style={styles.passingYearBadgeText}>Pass {member.passingYear}</Text>
                            </View>
                          </View>
                        </View>

                        {/* Expand Button */}
                        <TouchableOpacity
                          style={[styles.expandToggleBtn, isExpanded && styles.expandToggleBtnActive]}
                          onPress={() => toggleExpand(member.id)}
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name={isExpanded ? 'remove' : 'add'}
                            size={18}
                            color={isExpanded ? '#0B3B82' : '#64748B'}
                          />
                        </TouchableOpacity>
                      </View>

                      {/* Primary Contact Details */}
                      <View style={styles.contactDetailsBox}>
                        <TouchableOpacity
                          style={styles.contactLine}
                          onPress={() => handleEmail(member)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="mail-outline" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                          <Text style={styles.contactText} numberOfLines={1}>
                            {member.email || 'No email provided'}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.contactLine}
                          onPress={() => handleCall(member)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="call-outline" size={14} color="#16A34A" style={{ marginRight: 6 }} />
                          <Text style={[styles.contactText, { color: '#0F172A', fontWeight: '600' }]} numberOfLines={1}>
                            {member.mobile || 'No contact number'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* Expanded "Other Details" Section */}
                      {isExpanded && (
                        <View style={styles.expandedDetailsContainer}>
                          <View style={styles.detailItemRow}>
                            <Ionicons name="school-outline" size={14} color="#0B3B82" style={styles.detailIcon} />
                            <View style={{ flex: 1 }}>
                              <Text style={styles.detailLabel}>Discipline & Degree</Text>
                              <Text style={styles.detailValue}>{member.degree || 'Forestry'}</Text>
                            </View>
                          </View>

                          <View style={styles.detailItemRow}>
                            <Ionicons name="business-outline" size={14} color="#0B3B82" style={styles.detailIcon} />
                            <View style={{ flex: 1 }}>
                              <Text style={styles.detailLabel}>Campus / College</Text>
                              <Text style={styles.detailValue}>{member.college}</Text>
                            </View>
                          </View>

                          {member.company ? (
                            <View style={styles.detailItemRow}>
                              <Ionicons name="briefcase-outline" size={14} color="#0B3B82" style={styles.detailIcon} />
                              <View style={{ flex: 1 }}>
                                <Text style={styles.detailLabel}>Organization</Text>
                                <Text style={styles.detailValue}>{member.company}</Text>
                              </View>
                            </View>
                          ) : null}

                          {member.designation ? (
                            <View style={styles.detailItemRow}>
                              <Ionicons name="ribbon-outline" size={14} color="#0B3B82" style={styles.detailIcon} />
                              <View style={{ flex: 1 }}>
                                <Text style={styles.detailLabel}>Designation</Text>
                                <Text style={styles.detailValue}>{member.designation}</Text>
                              </View>
                            </View>
                          ) : null}

                          {member.city ? (
                            <View style={styles.detailItemRow}>
                              <Ionicons name="location-outline" size={14} color="#0B3B82" style={styles.detailIcon} />
                              <View style={{ flex: 1 }}>
                                <Text style={styles.detailLabel}>Location</Text>
                                <Text style={styles.detailValue}>{member.city}</Text>
                              </View>
                            </View>
                          ) : null}
                        </View>
                      )}

                      {/* Action Buttons Row */}
                      <View style={styles.cardActionRow}>
                        <TouchableOpacity
                          style={[styles.actionIconCircle, { backgroundColor: '#DCFCE7', borderColor: '#BBF7D0' }]}
                          onPress={() => handleCall(member)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="call" size={16} color="#16A34A" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.actionIconCircle, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}
                          onPress={() => handleEmail(member)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="mail" size={16} color="#0B3B82" />
                        </TouchableOpacity>

                        {/* Chat button (hidden for self) */}
                        {!selfUser && (
                          <TouchableOpacity
                            style={[styles.actionIconCircle, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}
                            onPress={() => handleChat(member)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="chatbubble-ellipses" size={16} color="#7C3AED" />
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          style={[styles.actionIconCircle, { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }]}
                          onPress={() => handleViewProfile(member)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye" size={16} color="#475569" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          ) : (
            /* TABLE VIEW (HORIZONTAL SCROLL LIKE WEB) */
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
                  {/* Table Header Row */}
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, { width: 44, textAlign: 'center' }]}>+/-</Text>
                    <Text style={[styles.tableHeaderCell, { width: 55, textAlign: 'center' }]}>Photo</Text>
                    <Text style={[styles.tableHeaderCell, { width: 170 }]}>FULL NAME</Text>
                    <Text style={[styles.tableHeaderCell, { width: 90, textAlign: 'center' }]}>BATCH</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110, textAlign: 'center' }]}>PASSING YEAR</Text>
                    <Text style={[styles.tableHeaderCell, { width: 200 }]}>EMAIL ID</Text>
                    <Text style={[styles.tableHeaderCell, { width: 130 }]}>MOBILE NO.</Text>
                    <Text style={[styles.tableHeaderCell, { width: 160, textAlign: 'center' }]}>ACTION</Text>
                  </View>

                  {/* Table Body */}
                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableStateRow}>
                      <Text style={styles.emptyTableText}>No data available in table</Text>
                    </View>
                  ) : (
                    filteredList.slice(0, entriesPerPage).map((member, index) => {
                      const isExpanded = !!expandedRows[member.id];
                      const selfUser = isCurrentUser(member);

                      return (
                        <React.Fragment key={member.id}>
                          <View
                            style={[
                              styles.tableDataRow,
                              index % 2 === 1 && styles.tableDataRowEven,
                            ]}
                          >
                            {/* Expand (+) Button */}
                            <View style={[styles.tableDataCell, { width: 44, alignItems: 'center' }]}>
                              <TouchableOpacity
                                style={[styles.tableExpandCircle, isExpanded && styles.tableExpandCircleActive]}
                                onPress={() => toggleExpand(member.id)}
                                activeOpacity={0.7}
                              >
                                <Ionicons
                                  name={isExpanded ? 'remove' : 'add'}
                                  size={14}
                                  color={isExpanded ? '#0B3B82' : '#64748B'}
                                />
                              </TouchableOpacity>
                            </View>

                            {/* Photo / Avatar */}
                            <View style={[styles.tableDataCell, { width: 55, alignItems: 'center' }]}>
                              {member.avatar ? (
                                <Image source={member.avatar} style={styles.tableAvatarImg} resizeMode="cover" />
                              ) : (
                                <View style={[styles.tableAvatarFallback, { backgroundColor: getAvatarColor(member.name) }]}>
                                  <Text style={styles.tableAvatarText}>{getInitials(member.name)}</Text>
                                </View>
                              )}
                            </View>

                            {/* Full Name */}
                            <View style={[styles.tableDataCell, { width: 170 }]}>
                              <Text style={styles.tableFullNameText} numberOfLines={1}>
                                {member.name}
                              </Text>
                              {selfUser && (
                                <View style={styles.selfTableBadge}>
                                  <Text style={styles.selfTableBadgeText}>YOU</Text>
                                </View>
                              )}
                            </View>

                            {/* Batch */}
                            <View style={[styles.tableDataCell, { width: 90, alignItems: 'center' }]}>
                              <Text style={styles.tableBatchText}>{member.batch}</Text>
                            </View>

                            {/* Passing Year */}
                            <View style={[styles.tableDataCell, { width: 110, alignItems: 'center' }]}>
                              <Text style={styles.tablePassingYearText}>{member.passingYear}</Text>
                            </View>

                            {/* Email ID */}
                            <View style={[styles.tableDataCell, { width: 200 }]}>
                              <TouchableOpacity onPress={() => handleEmail(member)}>
                                <Text style={styles.tableEmailText} numberOfLines={1}>
                                  {member.email || '-'}
                                </Text>
                              </TouchableOpacity>
                            </View>

                            {/* Mobile No. */}
                            <View style={[styles.tableDataCell, { width: 130 }]}>
                              <TouchableOpacity onPress={() => handleCall(member)}>
                                <Text style={styles.tableMobileText} numberOfLines={1}>
                                  {member.mobile || '-'}
                                </Text>
                              </TouchableOpacity>
                            </View>

                            {/* Actions */}
                            <View style={[styles.tableDataCell, { width: 160, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}>
                              <TouchableOpacity
                                style={[styles.tableActionIconBtn, { backgroundColor: '#DCFCE7' }]}
                                onPress={() => handleCall(member)}
                                activeOpacity={0.7}
                              >
                                <Ionicons name="call" size={14} color="#16A34A" />
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={[styles.tableActionIconBtn, { backgroundColor: '#EFF6FF' }]}
                                onPress={() => handleEmail(member)}
                                activeOpacity={0.7}
                              >
                                <Ionicons name="mail" size={14} color="#0B3B82" />
                              </TouchableOpacity>

                              {!selfUser && (
                                <TouchableOpacity
                                  style={[styles.tableActionIconBtn, { backgroundColor: '#F5F3FF' }]}
                                  onPress={() => handleChat(member)}
                                  activeOpacity={0.7}
                                >
                                  <Ionicons name="chatbubble-ellipses" size={14} color="#7C3AED" />
                                </TouchableOpacity>
                              )}

                              <TouchableOpacity
                                style={[styles.tableActionIconBtn, { backgroundColor: '#F8FAFC' }]}
                                onPress={() => handleViewProfile(member)}
                                activeOpacity={0.7}
                              >
                                <Ionicons name="eye" size={14} color="#475569" />
                              </TouchableOpacity>
                            </View>
                          </View>

                          {/* Expanded Table Row */}
                          {isExpanded && (
                            <View style={styles.tableExpandedDetailsRow}>
                              <View style={styles.tableExpandedContent}>
                                <Text style={styles.tableExpandedItem}>
                                  <Text style={styles.tableExpandedItemLabel}>Discipline: </Text>
                                  {member.degree}
                                </Text>
                                <Text style={styles.tableExpandedItem}>
                                  <Text style={styles.tableExpandedItemLabel}>Campus: </Text>
                                  {member.college}
                                </Text>
                                {member.company ? (
                                  <Text style={styles.tableExpandedItem}>
                                    <Text style={styles.tableExpandedItemLabel}>Organization: </Text>
                                    {member.company}
                                  </Text>
                                ) : null}
                                {member.designation ? (
                                  <Text style={styles.tableExpandedItem}>
                                    <Text style={styles.tableExpandedItemLabel}>Designation: </Text>
                                    {member.designation}
                                  </Text>
                                ) : null}
                              </View>
                            </View>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </View>
              </ScrollView>
            </>
          )}

          {/* TABLE FOOTER / SHOWING ENTRIES */}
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
    backgroundColor: '#F1F5F9',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#071D3F',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 1,
  },
  topBarSubtitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  topBarActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 16,
  },

  /* PAGE HEADER */
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
  },
  pageSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  findAlumniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    elevation: 2,
  },
  findAlumniBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* BATCH SELECTOR */
  batchSelectorContainer: {
    marginBottom: 14,
  },
  batchSelectorLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  batchPillsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  batchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  batchPillActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  batchPillUserBatch: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  batchPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  batchPillTextActive: {
    color: '#FFFFFF',
  },
  youBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 5,
  },
  youBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  youBadgeText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#1E40AF',
  },
  youBadgeTextActive: {
    color: '#FFFFFF',
  },

  /* CARD CONTAINER */
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },

  /* CONTROLS ROW */
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    padding: 0,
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
  entriesSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 34,
    gap: 4,
    backgroundColor: '#F8FAFC',
  },
  entriesValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingVertical: 4,
    marginBottom: 10,
    elevation: 4,
  },
  entriesOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  entriesOptionActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesOptionText: {
    fontSize: 12.5,
    color: '#334155',
  },
  entriesOptionTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  /* VIEW TOGGLE */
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
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#FFFFFF',
    elevation: 1,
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

  /* CARDS LIST */
  cardsListContainer: {
    gap: 12,
  },
  batchmateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  cardAvatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardHeaderInfo: {
    flex: 1,
    marginLeft: 10,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  memberNameText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  selfBadgePill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  selfBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#1E40AF',
  },
  cardPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  batchBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  batchBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  passingYearBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  passingYearBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  expandToggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  expandToggleBtnActive: {
    borderColor: '#0B3B82',
    backgroundColor: '#EFF6FF',
  },

  /* CONTACT DETAILS BOX */
  contactDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    marginTop: 10,
    gap: 4,
  },
  contactLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactText: {
    fontSize: 12,
    color: '#475569',
  },

  /* EXPANDED DETAILS */
  expandedDetailsContainer: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    gap: 6,
  },
  detailItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  detailIcon: {
    marginRight: 6,
    marginTop: 2,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0284C7',
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 1,
  },

  /* CARD ACTION ROW */
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* TABLE VIEW STYLES */
  scrollHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 8,
  },
  scrollHintText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
  },
  horizontalTableScroll: {
    paddingBottom: 6,
  },
  tableInnerWrapper: {
    minWidth: 960,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: '800',
    color: '#334155',
    letterSpacing: 0.5,
  },
  tableDataRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  tableDataRowEven: {
    backgroundColor: '#FAFCFF',
  },
  tableDataCell: {
    paddingHorizontal: 4,
  },
  tableExpandCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  tableExpandCircleActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B3B82',
  },
  tableAvatarImg: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  tableAvatarFallback: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableAvatarText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tableFullNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  selfTableBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  selfTableBadgeText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#1E40AF',
  },
  tableBatchText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  tablePassingYearText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  tableEmailText: {
    fontSize: 12,
    color: '#0B3B82',
  },
  tableMobileText: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '500',
  },
  tableActionIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* TABLE EXPANDED DETAILS ROW */
  tableExpandedDetailsRow: {
    backgroundColor: '#F0F9FF',
    borderBottomWidth: 1,
    borderBottomColor: '#BAE6FD',
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  tableExpandedContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  tableExpandedItem: {
    fontSize: 11.5,
    color: '#0F172A',
  },
  tableExpandedItemLabel: {
    fontWeight: '700',
    color: '#0284C7',
  },

  /* EMPTY STATES */
  emptyCardState: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  emptyTableStateRow: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyTableText: {
    fontSize: 13,
    color: '#64748B',
  },

  /* TABLE FOOTER */
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 8,
  },
  showingEntriesText: {
    fontSize: 11.5,
    color: '#64748B',
  },
  paginationRow: {
    flexDirection: 'row',
    gap: 4,
  },
  pageNavBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  pageNavBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  pageNavBtnDisabled: {
    opacity: 0.5,
    backgroundColor: '#F8FAFC',
  },
  pageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  pageNavBtnTextActive: {
    color: '#FFFFFF',
  },
});
