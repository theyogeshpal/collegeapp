import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Alert,
  Platform,
  Linking,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { ALUMNI_DIRECTORY_DATA, DIRECTORY_FILTER_OPTIONS } from '../constants/directoryData';
import { useAuth } from '../context/AuthContext';
import ContactCardModal from '../components/common/ContactCardModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AlumniDirectoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('All Colleges');
  const [selectedBatch, setSelectedBatch] = useState('All Batches');
  const [selectedPassingYear, setSelectedPassingYear] = useState('All Passing Years');
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Expanded Row State (for mobile card collapse/expand like screenshot's (+) icon)
  const [expandedIds, setExpandedIds] = useState({});

  // Profile Detail Modal
  const [selectedProfile, setSelectedProfile] = useState(null);

  // Contact Modal (Matching Screenshots 1 & 2)
  const [contactCard, setContactCard] = useState({
    visible: false,
    type: 'call',
    name: '',
    value: '',
  });

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filtered Alumni List
  const filteredAlumni = useMemo(() => {
    return ALUMNI_DIRECTORY_DATA.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.mobile.includes(q) ||
        item.batch.includes(q) ||
        item.passingYear.includes(q) ||
        item.college.toLowerCase().includes(q);

      const matchesCollege =
        selectedCollege === 'All Colleges' || item.college === selectedCollege;

      const matchesBatch =
        selectedBatch === 'All Batches' || item.batch === selectedBatch;

      const matchesPassingYear =
        selectedPassingYear === 'All Passing Years' ||
        item.passingYear === selectedPassingYear;

      return matchesSearch && matchesCollege && matchesBatch && matchesPassingYear;
    });
  }, [searchQuery, selectedCollege, selectedBatch, selectedPassingYear]);

  const activeFiltersCount =
    (selectedCollege !== 'All Colleges' ? 1 : 0) +
    (selectedBatch !== 'All Batches' ? 1 : 0) +
    (selectedPassingYear !== 'All Passing Years' ? 1 : 0);

  const handleExportExcel = () => {
    Alert.alert(
      'Export Full Excel',
      `Generate and export spreadsheet for ${filteredAlumni.length} verified alumni records?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Download Excel (.xlsx)',
          onPress: () => {
            Alert.alert(
              'Export Completed',
              `Alumni_Directory_Report_${new Date().toISOString().slice(0, 10)}.xlsx generated successfully.`
            );
          },
        },
      ]
    );
  };

  const handleCall = (item) => {
    const name = typeof item === 'object' ? item.name : 'Alumni';
    const mobile = typeof item === 'object' ? item.mobile : item;
    setContactCard({
      visible: true,
      type: 'call',
      name: name,
      value: mobile,
    });
  };

  const handleEmail = (item) => {
    const name = typeof item === 'object' ? item.name : 'Alumni';
    const email = typeof item === 'object' ? item.email : item;
    setContactCard({
      visible: true,
      type: 'mail',
      name: name,
      value: email,
    });
  };

  const handleChat = (item) => {
    router.push({
      pathname: '/chat',
      params: {
        receiverId: item.id || '86',
        name: item.name,
        avatar: item.avatar,
      },
    });
  };

  return (
    <View style={styles.screen}>
      {/* ========================================================
          1. TOP APP BAR
          ======================================================== */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Alumni Directory</Text>
          <Text style={styles.topBarSub}>alumni/list-search-with-filter</Text>
        </View>

        <TouchableOpacity
          style={styles.homeShortcutButton}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.7}
        >
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* ========================================================
          2. SEARCH & ACTION HEADER STRIP (Matching Screenshot)
          ======================================================== */}
      <View style={styles.controlHeaderSection}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Alumni (Name, Batch, College)..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
                <Ionicons name="close-circle" size={16} color="#CBD5E1" />
              </TouchableOpacity>
            )}
          </View>

          {/* Filter Toggle Button */}
          <TouchableOpacity
            style={[styles.filterToggleBtn, activeFiltersCount > 0 && styles.filterToggleBtnActive]}
            onPress={() => setFilterModalVisible(true)}
            activeOpacity={0.75}
          >
            <Ionicons
              name="options-outline"
              size={18}
              color={activeFiltersCount > 0 ? '#FFFFFF' : '#0B3B82'}
            />
            {activeFiltersCount > 0 && (
              <View style={styles.filterBadgeCircle}>
                <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Action Row: Export Full Excel + Results Count */}
        <View style={styles.subActionRow}>
          <Text style={styles.resultsCountText}>
            Showing <Text style={{ fontWeight: '800', color: '#0F172A' }}>{filteredAlumni.length}</Text> entries
          </Text>

          <TouchableOpacity
            style={styles.exportExcelBtn}
            onPress={handleExportExcel}
            activeOpacity={0.85}
          >
            <Ionicons name="document-text-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.exportExcelBtnText}>Export Full Excel</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ========================================================
          3. ALUMNI RECORDS LIST (Matching Table Columns in Card Form)
          ======================================================== */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {filteredAlumni.length === 0 ? (
          <View style={styles.emptyStateBox}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyStateTitle}>No Alumni Found</Text>
            <Text style={styles.emptyStateSub}>
              Try adjusting your search terms or clearing active filters.
            </Text>
            <TouchableOpacity
              style={styles.clearFiltersBtn}
              onPress={() => {
                setSearchQuery('');
                setSelectedCollege('All Colleges');
                setSelectedBatch('All Batches');
                setSelectedPassingYear('All Passing Years');
              }}
              activeOpacity={0.75}
            >
              <Text style={styles.clearFiltersBtnText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredAlumni.map((item) => {
            const isExpanded = !!expandedIds[item.id];
            return (
              <View key={item.id} style={styles.alumniCard}>
                {/* Main Card Header */}
                <View style={styles.cardHeaderRow}>
                  {/* Expand toggle (+) / (-) matching screenshot */}
                  <TouchableOpacity
                    style={styles.expandToggleBtn}
                    onPress={() => toggleExpand(item.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={isExpanded ? 'remove-circle' : 'add-circle'}
                      size={20}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {/* Avatar */}
                  <Image source={{ uri: item.avatar }} style={styles.alumniAvatar} />

                  {/* Name & Basic Meta */}
                  <View style={styles.alumniNameCol}>
                    <View style={styles.nameVerifiedRow}>
                      <Text style={styles.alumniNameText} numberOfLines={1}>
                        {item.name}
                      </Text>
                      {item.verified && (
                        <Ionicons name="checkmark-circle" size={15} color="#16A34A" style={{ marginLeft: 4 }} />
                      )}
                    </View>
                    <Text style={styles.alumniCollegeSub} numberOfLines={1}>
                      {item.college}
                    </Text>
                  </View>

                  {/* Batch & Passing Pills */}
                  <View style={styles.batchPillsCol}>
                    <View style={styles.batchPill}>
                      <Text style={styles.batchPillLabel}>Batch:</Text>
                      <Text style={styles.batchPillVal}>{item.batch}</Text>
                    </View>
                    <View style={styles.passingPill}>
                      <Text style={styles.passingPillLabel}>Passing:</Text>
                      <Text style={styles.passingPillVal}>{item.passingYear}</Text>
                    </View>
                  </View>
                </View>

                {/* Contact Information (Email & Mobile) */}
                <View style={styles.contactDetailsStrip}>
                  <TouchableOpacity
                    style={styles.contactInfoRow}
                    onPress={() => handleEmail(item.email)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="mail-outline" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                    <Text style={styles.contactInfoText} numberOfLines={1}>
                      {item.email}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.contactInfoRow}
                    onPress={() => handleCall(item.mobile)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="call-outline" size={14} color="#16A34A" style={{ marginRight: 6 }} />
                    <Text style={styles.contactInfoText} numberOfLines={1}>
                      {item.mobile}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Expandable Extra Details (Department, Address, Profession) */}
                {isExpanded && (
                  <View style={styles.expandedSection}>
                    {item.department && (
                      <View style={styles.expandedItemRow}>
                        <Text style={styles.expandedLabel}>Department:</Text>
                        <Text style={styles.expandedValue}>{item.department}</Text>
                      </View>
                    )}
                    {item.organization && (
                      <View style={styles.expandedItemRow}>
                        <Text style={styles.expandedLabel}>Current Role:</Text>
                        <Text style={styles.expandedValue}>
                          {item.designation} at {item.organization}
                        </Text>
                      </View>
                    )}
                    {item.address && (
                      <View style={styles.expandedItemRow}>
                        <Text style={styles.expandedLabel}>Address:</Text>
                        <Text style={styles.expandedValue}>{item.address}</Text>
                      </View>
                    )}
                  </View>
                )}

                {/* 4 ACTION ICONS (Matching Screenshot Columns: Call, Mail, Chat, Eye View) */}
                <View style={styles.actionToolbarRow}>
                  <TouchableOpacity
                    style={styles.actionCircleBtn}
                    onPress={() => handleCall(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="call" size={16} color="#16A34A" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCircleBtn}
                    onPress={() => handleEmail(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="mail" size={16} color="#0284C7" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionCircleBtn}
                    onPress={() => handleChat(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="chatbubbles" size={16} color="#D97706" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionCircleBtn, styles.actionCircleBtnPrimary]}
                    onPress={() =>
                      router.push({
                        pathname: '/alumni-profile',
                        params: { id: item.id },
                      })
                    }
                    activeOpacity={0.7}
                  >
                    <Ionicons name="eye" size={16} color="#0B3B82" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* ========================================================
          4. FILTER MODAL
          ======================================================== */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.filterModalOverlay}>
          <TouchableOpacity
            style={styles.filterModalBackdrop}
            activeOpacity={1}
            onPress={() => setFilterModalVisible(false)}
          />

          <View style={[styles.filterSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.filterSheetHeader}>
              <View>
                <Text style={styles.filterSheetTitle}>Filter Directory</Text>
                <Text style={styles.filterSheetSub}>Refine by college, batch, or passing year</Text>
              </View>
              <TouchableOpacity
                style={styles.filterCloseBtn}
                onPress={() => setFilterModalVisible(false)}
              >
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* College Filter */}
              <Text style={styles.filterGroupTitle}>College Campus</Text>
              <View style={styles.filterChipsWrap}>
                {DIRECTORY_FILTER_OPTIONS.colleges.map((col) => (
                  <TouchableOpacity
                    key={col}
                    style={[
                      styles.filterChip,
                      selectedCollege === col && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedCollege(col)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedCollege === col && styles.filterChipTextActive,
                      ]}
                    >
                      {col}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Batch Year Filter */}
              <Text style={styles.filterGroupTitle}>Batch Year</Text>
              <View style={styles.filterChipsWrap}>
                {DIRECTORY_FILTER_OPTIONS.batches.map((b) => (
                  <TouchableOpacity
                    key={b}
                    style={[
                      styles.filterChip,
                      selectedBatch === b && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedBatch(b)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedBatch === b && styles.filterChipTextActive,
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Passing Year Filter */}
              <Text style={styles.filterGroupTitle}>Passing Year</Text>
              <View style={styles.filterChipsWrap}>
                {DIRECTORY_FILTER_OPTIONS.passingYears.map((py) => (
                  <TouchableOpacity
                    key={py}
                    style={[
                      styles.filterChip,
                      selectedPassingYear === py && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedPassingYear(py)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedPassingYear === py && styles.filterChipTextActive,
                      ]}
                    >
                      {py}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Filter Actions */}
            <View style={styles.filterFooterRow}>
              <TouchableOpacity
                style={styles.filterResetBtn}
                onPress={() => {
                  setSelectedCollege('All Colleges');
                  setSelectedBatch('All Batches');
                  setSelectedPassingYear('All Passing Years');
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.filterResetBtnText}>Reset All</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.filterApplyBtn}
                onPress={() => setFilterModalVisible(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.filterApplyBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================================
          5. ALUMNI PROFILE DETAILS MODAL
          ======================================================== */}
      {selectedProfile && (
        <Modal
          visible={!!selectedProfile}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedProfile(null)}
        >
          <View style={styles.profileModalOverlay}>
            <View style={styles.profileCardModal}>
              {/* Profile Card Header */}
              <LinearGradient
                colors={['#071D3F', '#0B3B82']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.profileModalGradientHead}
              >
                <TouchableOpacity
                  style={styles.profileModalClose}
                  onPress={() => setSelectedProfile(null)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#FFFFFF" />
                </TouchableOpacity>

                <Image source={{ uri: selectedProfile.avatar }} style={styles.profileModalAvatar} />
                <Text style={styles.profileModalName}>{selectedProfile.name}</Text>
                <Text style={styles.profileModalCollege}>{selectedProfile.college}</Text>
                <View style={styles.profileModalBadgePill}>
                  <Ionicons name="shield-checkmark" size={12} color="#C89933" style={{ marginRight: 4 }} />
                  <Text style={styles.profileModalBadgeText}>Verified University Alumni</Text>
                </View>
              </LinearGradient>

              {/* Profile Body Details */}
              <ScrollView style={styles.profileModalBody} showsVerticalScrollIndicator={false}>
                <View style={styles.modalDetailRow}>
                  <Ionicons name="calendar-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Academic Timeline</Text>
                    <Text style={styles.modalDetailValue}>
                      Batch: {selectedProfile.batch} • Passing Year: {selectedProfile.passingYear}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="school-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Department</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.department || 'N/A'}</Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="briefcase-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Current Position</Text>
                    <Text style={styles.modalDetailValue}>
                      {selectedProfile.designation} at {selectedProfile.organization}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="mail-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Email Address</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.email}</Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="call-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Contact Number</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.mobile}</Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="location-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Corresponding Address</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.address}</Text>
                  </View>
                </View>

                {/* Modal Direct Actions */}
                <View style={styles.modalActionButtonsRow}>
                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: '#16A34A' }]}
                    onPress={() => handleCall(selectedProfile)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="call" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.modalActionBtnText}>Call</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: '#0B3B82' }]}
                    onPress={() => handleEmail(selectedProfile)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="mail" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.modalActionBtnText}>Email</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: '#D97706' }]}
                    onPress={() => handleChat(selectedProfile)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="chatbubbles" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.modalActionBtnText}>Chat</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* CALL / MAIL MODAL POPUP (Matching Screenshots 1 & 2) */}
      <ContactCardModal
        visible={contactCard.visible}
        type={contactCard.type}
        name={contactCard.name}
        value={contactCard.value}
        onClose={() => setContactCard((prev) => ({ ...prev, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // 1. TOP APP BAR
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
    letterSpacing: 0.3,
  },
  topBarSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 1,
  },
  homeShortcutButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 2. CONTROL HEADER SECTION
  controlHeaderSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },
  filterToggleBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EAF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  filterToggleBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  filterBadgeCircle: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  subActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsCountText: {
    fontSize: 12.5,
    color: '#64748B',
  },
  exportExcelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#16A34A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  exportExcelBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 3. ALUMNI RECORDS LIST
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },

  alumniCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expandToggleBtn: {
    paddingRight: 6,
  },
  alumniAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
    backgroundColor: '#E2E8F0',
  },
  alumniNameCol: {
    flex: 1,
  },
  nameVerifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alumniNameText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  alumniCollegeSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  batchPillsCol: {
    alignItems: 'flex-end',
    gap: 3,
  },
  batchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  batchPillLabel: {
    fontSize: 10,
    color: '#64748B',
    marginRight: 2,
  },
  batchPillVal: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B3B82',
  },
  passingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  passingPillLabel: {
    fontSize: 10,
    color: '#64748B',
    marginRight: 2,
  },
  passingPillVal: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
  },

  contactDetailsStrip: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 4,
  },
  contactInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactInfoText: {
    fontSize: 12,
    color: '#334155',
    flex: 1,
  },

  expandedSection: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    gap: 6,
  },
  expandedItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  expandedLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
    width: 95,
  },
  expandedValue: {
    fontSize: 11.5,
    color: '#1E293B',
    flex: 1,
  },

  // ACTION TOOLBAR ROW (Call, Mail, Chat, Eye Profile)
  actionToolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionCircleBtnPrimary: {
    backgroundColor: '#EAF3FF',
    borderColor: '#BFDBFE',
  },

  // Empty State
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyStateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
  },
  emptyStateSub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 260,
  },
  clearFiltersBtn: {
    marginTop: 16,
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  clearFiltersBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 4. FILTER MODAL
  filterModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  filterModalBackdrop: {
    flex: 1,
  },
  filterSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  filterSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  filterSheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
  },
  filterSheetSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  filterCloseBtn: {
    padding: 4,
  },
  filterGroupTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
    marginBottom: 8,
  },
  filterChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  filterChipText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  filterFooterRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  filterResetBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterResetBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  filterApplyBtn: {
    flex: 1.6,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterApplyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 5. PROFILE DETAIL MODAL
  profileModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  profileCardModal: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
  },
  profileModalGradientHead: {
    padding: 20,
    alignItems: 'center',
    position: 'relative',
  },
  profileModalClose: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileModalAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    marginBottom: 10,
  },
  profileModalName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileModalCollege: {
    fontSize: 12,
    color: '#E0E7FF',
    marginTop: 2,
  },
  profileModalBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    marginTop: 8,
  },
  profileModalBadgeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  profileModalBody: {
    padding: 18,
  },
  modalDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalDetailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  modalDetailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  modalActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    marginBottom: 10,
  },
  modalActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 12,
  },
  modalActionBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
