import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ALL_ALUMNI_LIST,
  ALUMNI_DEPARTMENTS,
  ALUMNI_PASSING_YEARS,
} from '../../constants/manageAlumniData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageAlumniAllScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [alumniList, setAlumniList] = useState(ALL_ALUMNI_LIST);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedYear, setSelectedYear] = useState('All Passing Years');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  // Filter with Advance Filters
  const filteredList = useMemo(() => {
    let result = alumniList;

    if (selectedDept !== 'All Departments') {
      result = result.filter((item) => item.department === selectedDept);
    }

    if (selectedYear !== 'All Passing Years') {
      result = result.filter((item) => item.passingYear === selectedYear);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          (item.mobile && item.mobile.includes(q)) ||
          (item.idNumber && item.idNumber.toLowerCase().includes(q)) ||
          (item.company && item.company.toLowerCase().includes(q))
      );
    }

    return result;
  }, [alumniList, selectedDept, selectedYear, searchQuery]);

  const handleViewProfile = (item) => {
    router.push({
      pathname: '/alumni-profile',
      params: {
        id: item.id,
        name: item.name,
        batch: item.batch,
        college: item.college,
        designation: item.designation,
        company: item.company,
        avatar: item.avatar,
        email: item.email,
        mobile: item.mobile,
      },
    });
  };

  const handleEditAlumni = (item) => {
    Alert.alert(
      'Edit Alumni Profile',
      `Modify administrative credentials and institutional data for "${item.name}".`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'View Profile',
          onPress: () => handleViewProfile(item),
        },
      ]
    );
  };

  const handleChangeStatus = (item) => {
    Alert.alert(
      'Change Alumni Status',
      `Select status for ${item.name}:`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate / Mark Inactive',
          style: 'destructive',
          onPress: () => {
            setAlumniList((prev) =>
              prev.map((a) => (a.id === item.id ? { ...a, status: 'Inactive' } : a))
            );
            Alert.alert('Status Updated', `${item.name} is now marked Inactive.`);
          },
        },
        {
          text: 'Mark Active / Approved',
          onPress: () => {
            setAlumniList((prev) =>
              prev.map((a) => (a.id === item.id ? { ...a, status: 'Approved' } : a))
            );
            Alert.alert('Status Updated', `${item.name} is now Approved.`);
          },
        },
      ]
    );
  };

  const resetFilters = () => {
    setSelectedDept('All Departments');
    setSelectedYear('All Passing Years');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedDept !== 'All Departments' ||
    selectedYear !== 'All Passing Years' ||
    searchQuery.trim().length > 0;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      {/* Top App Bar */}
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
          <Text style={styles.topBarSubtitle}>ADMIN CONSOLE • MANAGE ALUMNI</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/admin/manage-alumni-pending')}
          activeOpacity={0.7}
        >
          <View style={styles.pendingBadgePill}>
            <Text style={styles.pendingBadgeNum}>4</Text>
          </View>
          <Ionicons name="people-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>Alumni List</Text>
            <Text style={styles.pageSubtitle}>alumni.vcsguuhf.ac.in/admin/alumni-list-with-search</Text>
          </View>

          <TouchableOpacity
            style={styles.pendingNavBtn}
            onPress={() => router.push('/admin/manage-alumni-pending')}
            activeOpacity={0.8}
          >
            <Ionicons name="time-outline" size={15} color="#D97706" style={{ marginRight: 4 }} />
            <Text style={styles.pendingNavBtnText}>Pending (4)</Text>
          </TouchableOpacity>
        </View>

        {/* Advance Filter Card */}
        <View style={styles.filterCard}>
          <View style={styles.filterCardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="filter" size={16} color="#0B3B82" style={{ marginRight: 6 }} />
              <Text style={styles.filterCardTitle}>Advance Filter</Text>
            </View>
            {hasActiveFilters && (
              <TouchableOpacity onPress={resetFilters} activeOpacity={0.7}>
                <Text style={styles.resetFilterText}>Reset Filters</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Department Filter Dropdown */}
          <View style={styles.filterRow}>
            <View style={{ flex: 1, marginRight: 6 }}>
              <Text style={styles.filterLabel}>Department</Text>
              <TouchableOpacity
                style={styles.filterSelectBtn}
                onPress={() => {
                  setShowDeptDropdown(!showDeptDropdown);
                  setShowYearDropdown(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.filterSelectText} numberOfLines={1}>
                  {selectedDept}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Passing Year Filter Dropdown */}
            <View style={{ flex: 1, marginLeft: 6 }}>
              <Text style={styles.filterLabel}>Passing Year</Text>
              <TouchableOpacity
                style={styles.filterSelectBtn}
                onPress={() => {
                  setShowYearDropdown(!showYearDropdown);
                  setShowDeptDropdown(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.filterSelectText} numberOfLines={1}>
                  {selectedYear}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Dept Dropdown Menu Popover */}
          {showDeptDropdown && (
            <View style={styles.dropdownModalBox}>
              <ScrollView style={{ maxHeight: 180 }} showsVerticalScrollIndicator={true}>
                {ALUMNI_DEPARTMENTS.map((dept) => (
                  <TouchableOpacity
                    key={dept}
                    style={[
                      styles.dropdownOptionRow,
                      selectedDept === dept && styles.dropdownOptionRowActive,
                    ]}
                    onPress={() => {
                      setSelectedDept(dept);
                      setShowDeptDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownOptionText,
                        selectedDept === dept && styles.dropdownOptionTextActive,
                      ]}
                    >
                      {dept}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Year Dropdown Menu Popover */}
          {showYearDropdown && (
            <View style={styles.dropdownModalBox}>
              <ScrollView style={{ maxHeight: 180 }} showsVerticalScrollIndicator={true}>
                {ALUMNI_PASSING_YEARS.map((yr) => (
                  <TouchableOpacity
                    key={yr}
                    style={[
                      styles.dropdownOptionRow,
                      selectedYear === yr && styles.dropdownOptionRowActive,
                    ]}
                    onPress={() => {
                      setSelectedYear(yr);
                      setShowYearDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownOptionText,
                        selectedYear === yr && styles.dropdownOptionTextActive,
                      ]}
                    >
                      {yr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Card Container for Data Table */}
        <View style={styles.cardContainer}>
          {/* Controls Bar: Search & Show Entries */}
          <View style={styles.controlsRow}>
            {/* Search Box */}
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search name, email, ID..."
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

            {/* Entries Selector */}
            <View style={styles.entriesWrapper}>
              <Text style={styles.entriesLabel}>Show</Text>
              <TouchableOpacity
                style={styles.entriesSelector}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.entriesValue}>{entriesPerPage}</Text>
                <Ionicons name="chevron-down" size={13} color="#64748B" />
              </TouchableOpacity>
              <Text style={styles.entriesLabel}>entries</Text>
            </View>
          </View>

          {/* Entries Dropdown */}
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

          {/* View Mode Switcher Pill */}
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

          {/* DUAL VIEW: CARDS OR TABLE */}
          {viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="people-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Alumni Found</Text>
                  <Text style={styles.emptyCardSubtitle}>No data available in table matching your filter criteria.</Text>
                </View>
              ) : (
                filteredList.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.alumniCard}>
                    {/* Header Row: Avatar, Name, Badges */}
                    <View style={styles.cardHeaderRow}>
                      <Image source={{ uri: item.avatar }} style={styles.avatarImg} />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Text style={styles.cardAlumniName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <View
                            style={[
                              styles.statusBadge,
                              item.status === 'Approved' ? styles.statusApproved : styles.statusInactive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.statusBadgeText,
                                item.status === 'Approved' ? styles.statusApprovedText : styles.statusInactiveText,
                              ]}
                            >
                              {item.status}
                            </Text>
                          </View>
                        </View>

                        <Text style={styles.cardDesignation} numberOfLines={1}>
                          {item.designation || 'Alumnus'} • {item.company || 'VCSG UUHF'}
                        </Text>
                      </View>
                    </View>

                    {/* Metadata Pills */}
                    <View style={styles.metaPillsRow}>
                      <View style={styles.metaPill}>
                        <Ionicons name="book-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.metaPillText}>{item.department}</Text>
                      </View>

                      <View style={styles.metaPill}>
                        <Ionicons name="school-outline" size={12} color="#B45309" style={{ marginRight: 4 }} />
                        <Text style={styles.metaPillText}>Class of {item.passingYear}</Text>
                      </View>

                      {item.idNumber && (
                        <View style={styles.metaPill}>
                          <Ionicons name="card-outline" size={12} color="#475569" style={{ marginRight: 4 }} />
                          <Text style={styles.metaPillText}>ID: {item.idNumber}</Text>
                        </View>
                      )}
                    </View>

                    {/* Contact Details */}
                    <View style={styles.contactDetailsBox}>
                      <View style={styles.contactItemRow}>
                        <Ionicons name="mail-outline" size={13} color="#64748B" style={{ marginRight: 6 }} />
                        <Text style={styles.contactItemText} numberOfLines={1}>
                          {item.email}
                        </Text>
                      </View>
                      {item.mobile && (
                        <View style={styles.contactItemRow}>
                          <Ionicons name="call-outline" size={13} color="#64748B" style={{ marginRight: 6 }} />
                          <Text style={styles.contactItemText}>{item.mobile}</Text>
                        </View>
                      )}
                    </View>

                    {/* Card Actions */}
                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        onPress={() => handleViewProfile(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="eye-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.cardActionBtnText}>View Profile</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionBtn, { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' }]}
                        onPress={() => handleEditAlumni(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="create-outline" size={14} color="#475569" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionBtnText, { color: '#475569' }]}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionBtn, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}
                        onPress={() => handleChangeStatus(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="swap-horizontal-outline" size={14} color="#D97706" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionBtnText, { color: '#D97706' }]}>Status</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          ) : (
            <>
              {/* Horizontal Scroll Hint Badge */}
              <View style={styles.scrollHintBadge}>
                <Ionicons name="swap-horizontal" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.scrollHintText}>Swipe horizontally to view all columns</Text>
              </View>

              {/* Horizontal Scrollable Table */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                persistentScrollbar={true}
                contentContainerStyle={styles.horizontalTableScroll}
              >
                <View style={styles.tableInnerWrapper}>
                  {/* Table Header */}
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, { width: 70, textAlign: 'center' }]}>Image</Text>
                    <Text style={[styles.tableHeaderCell, { width: 200 }]}>Name & Email</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Department</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110, textAlign: 'center' }]}>Passing Year</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 130, textAlign: 'center' }]}>Action</Text>
                  </View>

                  {/* Table Body */}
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
                        {/* Image Column */}
                        <View style={[styles.tableDataCell, { width: 70, alignItems: 'center' }]}>
                          <Image source={{ uri: item.avatar }} style={styles.tableAvatarImg} />
                        </View>

                        {/* Name & Email Column */}
                        <View style={[styles.tableDataCell, { width: 200 }]}>
                          <Text style={styles.tableAlumniName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text style={styles.tableAlumniEmail} numberOfLines={1}>
                            {item.email}
                          </Text>
                          {item.idNumber && (
                            <Text style={styles.tableAlumniId}>ID: {item.idNumber}</Text>
                          )}
                        </View>

                        {/* Department Column */}
                        <View style={[styles.tableDataCell, { width: 150 }]}>
                          <Text style={styles.tableDeptText} numberOfLines={2}>
                            {item.department}
                          </Text>
                        </View>

                        {/* Passing Year Column */}
                        <View style={[styles.tableDataCell, { width: 110, alignItems: 'center' }]}>
                          <View style={styles.yearPill}>
                            <Text style={styles.yearPillText}>{item.passingYear}</Text>
                          </View>
                        </View>

                        {/* Status Column */}
                        <View style={[styles.tableDataCell, { width: 100, alignItems: 'center' }]}>
                          <View
                            style={[
                              styles.statusBadge,
                              item.status === 'Approved' ? styles.statusApproved : styles.statusInactive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.statusBadgeText,
                                item.status === 'Approved' ? styles.statusApprovedText : styles.statusInactiveText,
                              ]}
                            >
                              {item.status}
                            </Text>
                          </View>
                        </View>

                        {/* Action Column */}
                        <View style={[styles.tableDataCell, { width: 130, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}>
                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#EFF6FF' }]}
                            onPress={() => handleViewProfile(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="eye-outline" size={15} color="#0B3B82" />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#F8FAFC' }]}
                            onPress={() => handleEditAlumni(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="create-outline" size={15} color="#475569" />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={[styles.tableActionIconBtn, { backgroundColor: '#FFFBEB' }]}
                            onPress={() => handleChangeStatus(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="swap-horizontal-outline" size={15} color="#D97706" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              </ScrollView>
            </>
          )}

          {/* Table Footer */}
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
    position: 'relative',
  },
  pendingBadgePill: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: '#EF4444',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    zIndex: 10,
  },
  pendingBadgeNum: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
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
    marginBottom: 14,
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
  pendingNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  pendingNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  filterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  filterCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  resetFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4,
  },
  filterSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  filterSelectText: {
    fontSize: 12,
    color: '#0F172A',
    flex: 1,
  },
  dropdownModalBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    marginTop: 8,
    paddingVertical: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  dropdownOptionRow: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownOptionRowActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownOptionText: {
    fontSize: 12,
    color: '#334155',
  },
  dropdownOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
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
    textAlign: 'center',
  },
  alumniCard: {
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
  avatarImg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E2E8F0',
  },
  cardAlumniName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardDesignation: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusApproved: {
    backgroundColor: '#DCFCE7',
  },
  statusApprovedText: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: '700',
  },
  statusInactive: {
    backgroundColor: '#F1F5F9',
  },
  statusInactiveText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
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
  contactDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 6,
    padding: 8,
    gap: 4,
    marginBottom: 10,
  },
  contactItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactItemText: {
    fontSize: 12,
    color: '#475569',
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
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#EFF6FF',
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
    minWidth: 760,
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
  tableAvatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  tableAlumniName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  tableAlumniEmail: {
    fontSize: 11,
    color: '#64748B',
  },
  tableAlumniId: {
    fontSize: 10,
    color: '#0B3B82',
    fontWeight: '600',
  },
  tableDeptText: {
    fontSize: 12,
    color: '#334155',
  },
  yearPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  yearPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  tableActionIconBtn: {
    width: 32,
    height: 32,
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
