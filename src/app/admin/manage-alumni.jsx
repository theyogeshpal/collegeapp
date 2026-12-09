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
  Modal,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ALL_ALUMNI_LIST,
  ALUMNI_BATCHES,
  ALUMNI_PASSING_YEARS,
  ALUMNI_COLLEGES,
} from '../../constants/manageAlumniData';
import { alumniApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageAlumniAllScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [alumniList, setAlumniList] = useState(ALL_ALUMNI_LIST);

  useEffect(() => {
    alumniApi.getAdminAlumniList({}, ALL_ALUMNI_LIST).then((res) => {
      if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
        setAlumniList(res.data);
      }
    });
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('All Batches');
  const [selectedYear, setSelectedYear] = useState('All Passing Years');
  const [selectedCollege, setSelectedCollege] = useState('All Colleges');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'table' | 'cards'

  // Modals for Actions
  const [viewProfileItem, setViewProfileItem] = useState(null);
  const [statusChangeItem, setStatusChangeItem] = useState(null);
  const [editAlumniItem, setEditAlumniItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', batch: '', passingYear: '', college: '', location: '' });

  const hasActiveFilters =
    selectedBatch !== 'All Batches' ||
    selectedYear !== 'All Passing Years' ||
    selectedCollege !== 'All Colleges';

  const resetFilters = () => {
    setSelectedBatch('All Batches');
    setSelectedYear('All Passing Years');
    setSelectedCollege('All Colleges');
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  // Filter Logic
  const filteredList = useMemo(() => {
    let result = alumniList;

    if (selectedBatch !== 'All Batches') {
      result = result.filter((item) => item.batch === selectedBatch);
    }

    if (selectedYear !== 'All Passing Years') {
      result = result.filter((item) => item.passingYear === selectedYear);
    }

    if (selectedCollege !== 'All Colleges') {
      result = result.filter((item) => item.college === selectedCollege);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.batch.toLowerCase().includes(q) ||
          item.passingYear.toLowerCase().includes(q) ||
          item.college.toLowerCase().includes(q) ||
          (item.email && item.email.toLowerCase().includes(q)) ||
          (item.mobile && item.mobile.includes(q))
      );
    }

    return result;
  }, [alumniList, selectedBatch, selectedYear, selectedCollege, searchQuery]);

  // Actions
  const handleCall = (item) => {
    if (item.mobile && item.mobile !== '-') {
      Linking.openURL(`tel:${item.mobile}`).catch(() => {
        Alert.alert('Call Error', `Unable to dial ${item.mobile}`);
      });
    } else {
      Alert.alert('Phone Unavailable', `No phone number registered for ${item.name}.`);
    }
  };

  const handleEmail = (item) => {
    if (item.email && item.email !== '-') {
      Linking.openURL(`mailto:${item.email}`).catch(() => {
        Alert.alert('Email Error', `Unable to open mail client for ${item.email}`);
      });
    } else {
      Alert.alert('Email Unavailable', `No email address registered for ${item.name}.`);
    }
  };

  const handleView = (item) => {
    router.push({
      pathname: '/alumni-profile',
      params: {
        id: item.userId ? String(item.userId) : item.id,
        name: item.name,
        batch: item.batch,
        passingYear: item.passingYear,
        college: item.college,
        email: item.email,
        mobile: item.mobile,
      },
    });
  };

  const handleEdit = (item) => {
    setEditAlumniItem(item);
    setEditForm({
      name: item.name,
      batch: item.batch,
      passingYear: item.passingYear,
      college: item.college,
      location: item.location,
    });
  };

  const handleSaveEdit = () => {
    if (!editForm.name.trim()) {
      Alert.alert('Validation Error', 'Full Name is required.');
      return;
    }
    setAlumniList((prev) =>
      prev.map((alumni) =>
        alumni.id === editAlumniItem.id ? { ...alumni, ...editForm } : alumni
      )
    );
    setEditAlumniItem(null);
    Alert.alert('Success', 'Alumni record updated successfully.');
  };

  const handleUpdateStatus = (newStatus) => {
    if (!statusChangeItem) return;
    const currentId = statusChangeItem.id;
    setStatusChangeItem(null);
    setAlumniList((prev) =>
      prev.map((alumni) =>
        alumni.id === currentId ? { ...alumni, status: newStatus } : alumni
      )
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Manage Alumni
            </Text>
            <Text style={styles.headerSub}>All List (alumni.nccfdemo.com)</Text>
          </View>
          <TouchableOpacity
            style={styles.adminBadge}
            onPress={() => router.replace('/admin')}
            activeOpacity={0.8}
          >
            <Ionicons name="shield-checkmark" size={13} color="#FFFFFF" />
            <Text style={styles.adminBadgeText}>ADMIN</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.controlsBar}>
          
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Alumni"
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

            
            <TouchableOpacity
              style={[styles.filterIconBtn, hasActiveFilters && styles.filterIconBtnActive]}
              onPress={() => setFilterModalVisible(true)}
              activeOpacity={0.75}
            >
              <Ionicons
                name="options-outline"
                size={20}
                color={hasActiveFilters ? '#FFFFFF' : '#475569'}
              />
              {hasActiveFilters && <View style={styles.filterActiveBadge} />}
            </TouchableOpacity>
          </View>

          
          <View style={styles.entriesRow}>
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
                  <Text style={[styles.thCell, { width: 170 }]}>Full Name</Text>
                  <Text style={[styles.thCell, { width: 95 }]}>Batch</Text>
                  <Text style={[styles.thCell, { width: 115 }]}>Passing Year</Text>
                  <Text style={[styles.thCell, { width: 180 }]}>College Name</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>Location</Text>
                  <Text style={[styles.thCell, { width: 130 }]}>Change status</Text>
                  <Text style={[styles.thCell, { width: 155, textAlign: 'center' }]}>Action</Text>
                </View>

                
                {filteredList.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredList.slice(0, entriesPerPage).map((item, index) => (
                    <View
                      key={item.id}
                      style={[styles.tableRow, index % 2 === 1 && styles.tableRowEven]}
                    >
                      
                      <View style={[styles.tdCell, { width: 170, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                        <View style={styles.avatarCircleSmall}>
                          <Ionicons name="image-outline" size={16} color="#94A3B8" />
                        </View>
                        <Text style={styles.alumniNameText} numberOfLines={1}>
                          {item.name}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 95 }]}>
                        <Text style={styles.tdText}>{item.batch}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 115 }]}>
                        <Text style={styles.tdText}>{item.passingYear}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 180 }]}>
                        <Text style={styles.tdText} numberOfLines={2}>
                          {item.college || '-'}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <Text style={styles.tdText}>{item.location || '-'}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 130 }]}>
                        <TouchableOpacity
                          style={styles.statusDropdownBtn}
                          onPress={() => setStatusChangeItem(item)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.statusDropdownText}>{item.status}</Text>
                          <Ionicons name="chevron-down" size={12} color="#64748B" />
                        </TouchableOpacity>
                      </View>

                      
                      <View
                        style={[
                          styles.tdCell,
                          {
                            width: 155,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                          },
                        ]}
                      >
                        
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleCall(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="call" size={15} color="#10B981" />
                        </TouchableOpacity>

                        
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleEmail(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="mail-outline" size={15} color="#64748B" />
                        </TouchableOpacity>

                        
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleView(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye-outline" size={15} color="#64748B" />
                        </TouchableOpacity>

                        
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleEdit(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={15} color="#64748B" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          </View>
        ) : (
          
          <View style={styles.cardsContainer}>
            {filteredList.length === 0 ? (
              <View style={styles.emptyCardState}>
                <Ionicons name="people-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Alumni Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your search query.</Text>
              </View>
            ) : (
              filteredList.slice(0, entriesPerPage).map((item) => (
                <View key={item.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardAvatarCircle}>
                      <Ionicons name="image-outline" size={22} color="#94A3B8" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.cardAlumniName}>{item.name}</Text>
                      <Text style={styles.cardCollegeSub}>
                        {item.college !== '-' ? item.college : 'College Not Specified'}
                      </Text>
                    </View>

                    
                    <TouchableOpacity
                      style={styles.statusDropdownBtn}
                      onPress={() => setStatusChangeItem(item)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.statusDropdownText}>{item.status}</Text>
                      <Ionicons name="chevron-down" size={11} color="#64748B" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.cardInfoGrid}>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Batch:</Text>
                      <Text style={styles.cardInfoValue}>{item.batch}</Text>
                    </View>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Passing Year:</Text>
                      <Text style={styles.cardInfoValue}>{item.passingYear}</Text>
                    </View>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Location:</Text>
                      <Text style={styles.cardInfoValue}>{item.location}</Text>
                    </View>
                  </View>

                  
                  <View style={styles.cardActionsBar}>
                    <TouchableOpacity
                      style={styles.cardActionItem}
                      onPress={() => handleCall(item)}
                    >
                      <Ionicons name="call" size={15} color="#10B981" />
                      <Text style={[styles.cardActionText, { color: '#10B981' }]}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.cardActionItem}
                      onPress={() => handleEmail(item)}
                    >
                      <Ionicons name="mail-outline" size={15} color="#64748B" />
                      <Text style={styles.cardActionText}>Email</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.cardActionItem}
                      onPress={() => handleView(item)}
                    >
                      <Ionicons name="eye-outline" size={15} color="#0B3B82" />
                      <Text style={[styles.cardActionText, { color: '#0B3B82' }]}>View</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.cardActionItem}
                      onPress={() => handleEdit(item)}
                    >
                      <Ionicons name="create-outline" size={15} color="#475569" />
                      <Text style={styles.cardActionText}>Edit</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        
        <View style={styles.paginationRow}>
          <Text style={styles.paginationText}>
            Showing 1 to {Math.min(entriesPerPage, filteredList.length)} of {filteredList.length} entries
          </Text>
          <View style={styles.paginationBtns}>
            <View style={styles.pageBtn}>
              <Ionicons name="chevron-back" size={14} color="#64748B" />
            </View>
            <View style={[styles.pageBtn, styles.pageBtnActive]}>
              <Text style={styles.pageBtnTextActive}>1</Text>
            </View>
            <View style={styles.pageBtn}>
              <Ionicons name="chevron-forward" size={14} color="#64748B" />
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="none"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setFilterModalVisible(false)}
        >
          <View style={styles.filterModalCard} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>Filter Alumni</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            
            <Text style={styles.filterModalLabel}>Batch</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {ALUMNI_BATCHES.map((b) => (
                  <TouchableOpacity
                    key={b}
                    style={[styles.filterChip, selectedBatch === b && styles.filterChipActive]}
                    onPress={() => setSelectedBatch(b)}
                  >
                    <Text style={[styles.filterChipText, selectedBatch === b && styles.filterChipTextActive]}>
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            
            <Text style={styles.filterModalLabel}>Passing Year</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {ALUMNI_PASSING_YEARS.map((y) => (
                  <TouchableOpacity
                    key={y}
                    style={[styles.filterChip, selectedYear === y && styles.filterChipActive]}
                    onPress={() => setSelectedYear(y)}
                  >
                    <Text style={[styles.filterChipText, selectedYear === y && styles.filterChipTextActive]}>
                      {y}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            
            <Text style={styles.filterModalLabel}>College Name</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {ALUMNI_COLLEGES.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.filterChip, selectedCollege === c && styles.filterChipActive]}
                    onPress={() => setSelectedCollege(c)}
                  >
                    <Text style={[styles.filterChipText, selectedCollege === c && styles.filterChipTextActive]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalResetBtn}
                onPress={() => {
                  resetFilters();
                  setFilterModalVisible(false);
                }}
              >
                <Text style={styles.modalResetBtnText}>Reset</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalApplyBtn}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.modalApplyBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={!!statusChangeItem}
        transparent
        animationType="none"
        onRequestClose={() => setStatusChangeItem(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setStatusChangeItem(null)}
        >
          <View style={styles.statusModalCard} onStartShouldSetResponder={() => true}>
            <Text style={styles.statusModalTitle}>Change Status</Text>
            <Text style={styles.statusModalSub}>
              Update verification status for{' '}
              <Text style={{ fontWeight: '700', color: '#0F172A' }}>
                {statusChangeItem?.name}
              </Text>
            </Text>

            <View style={styles.statusOptionsList}>
              {['Approved', 'Pending', 'Rejected'].map((st) => (
                <TouchableOpacity
                  key={st}
                  style={[
                    styles.statusOptionBtn,
                    statusChangeItem?.status === st && styles.statusOptionBtnSelected,
                  ]}
                  onPress={() => handleUpdateStatus(st)}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      statusChangeItem?.status === st && styles.statusOptionTextSelected,
                    ]}
                  >
                    {st}
                  </Text>
                  {statusChangeItem?.status === st && (
                    <Ionicons name="checkmark-circle" size={18} color="#0B3B82" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.statusCloseBtn}
              onPress={() => setStatusChangeItem(null)}
            >
              <Text style={styles.statusCloseBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={!!viewProfileItem}
        transparent
        animationType="none"
        onRequestClose={() => setViewProfileItem(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setViewProfileItem(null)}
        >
          <View style={styles.viewModalCard} onStartShouldSetResponder={() => true}>
            {viewProfileItem && (
              <>
                <View style={styles.modalHeaderRow}>
                  <Text style={styles.modalHeaderTitle}>Alumni Details</Text>
                  <TouchableOpacity onPress={() => setViewProfileItem(null)}>
                    <Ionicons name="close" size={22} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <View style={styles.viewProfileAvatarRow}>
                  <View style={styles.viewProfileAvatarCircle}>
                    <Ionicons name="image-outline" size={32} color="#94A3B8" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.viewProfileName}>{viewProfileItem.name}</Text>
                    <View style={styles.viewProfileStatusBadge}>
                      <Text style={styles.viewProfileStatusText}>{viewProfileItem.status}</Text>
                    </View>
                  </View>
                </View>

                <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
                  <Text style={styles.modalSectionTitle}>Profile Bio</Text>
                  <View style={styles.viewDetailsTable}>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Full Name :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.name}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Nick Name :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.nickName || '-'}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Email :</Text>
                      <Text style={[styles.viewDetailValue, { color: '#0B3B82' }]}>
                        {viewProfileItem.email}
                      </Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Phone :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.mobile}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Batch :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.batch}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Course / Degree :</Text>
                      <Text style={styles.viewDetailValue}>
                        {viewProfileItem.courseDegree || viewProfileItem.course || 'Bachelors of Science (B.Sc.) / B.Sc. (Hons.)'}
                      </Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Discipline :</Text>
                      <Text style={styles.viewDetailValue}>
                        {viewProfileItem.discipline || 'Horticulture'}
                      </Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Passing Year :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.passingYear}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>College Name :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.college || '-'}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>ID Number :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.idNumber || '-'}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Date of Birth :</Text>
                      <Text style={styles.viewDetailValue}>
                        {viewProfileItem.dateOfBirth || viewProfileItem.dob || '-'}
                      </Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Gender :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.gender || '-'}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>City :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.city || viewProfileItem.location || '-'}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>State :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.state || '-'}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Country :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.country || '-'}</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Pin Code :</Text>
                      <Text style={styles.viewDetailValue}>{viewProfileItem.pinCode || '-'}</Text>
                    </View>
                  </View>

                  <Text style={[styles.modalSectionTitle, { marginTop: 14 }]}>Educational Info</Text>
                  <View style={styles.viewDetailsTable}>
                    <Text style={{ fontSize: 13, color: '#94A3B8' }}>No Educational Info Found</Text>
                  </View>

                  <Text style={[styles.modalSectionTitle, { marginTop: 14 }]}>Professional Info</Text>
                  <View style={styles.viewDetailsTable}>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Company Name :</Text>
                      <Text style={styles.viewDetailValue}>-</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Designation :</Text>
                      <Text style={styles.viewDetailValue}>-</Text>
                    </View>
                    <View style={styles.viewDetailRow}>
                      <Text style={styles.viewDetailLabel}>Office Address :</Text>
                      <Text style={styles.viewDetailValue}>-</Text>
                    </View>
                  </View>
                </ScrollView>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <TouchableOpacity
                    style={[styles.viewCloseBtn, { flex: 1, backgroundColor: '#0B3B82' }]}
                    onPress={() => {
                      const item = viewProfileItem;
                      setViewProfileItem(null);
                      router.push({
                        pathname: '/alumni-profile',
                        params: {
                          id: item.userId ? String(item.userId) : item.id,
                          name: item.name,
                          batch: item.batch,
                          passingYear: item.passingYear,
                          college: item.college,
                          email: item.email,
                          mobile: item.mobile,
                        },
                      });
                    }}
                  >
                    <Text style={[styles.viewCloseBtnText, { color: '#FFFFFF' }]}>Open Full Profile</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.viewCloseBtn, { flex: 0.8 }]}
                    onPress={() => setViewProfileItem(null)}
                  >
                    <Text style={styles.viewCloseBtnText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={!!editAlumniItem}
        transparent
        animationType="none"
        onRequestClose={() => setEditAlumniItem(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setEditAlumniItem(null)}
        >
          <View style={styles.editModalCard} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>Edit Alumni Record</Text>
              <TouchableOpacity onPress={() => setEditAlumniItem(null)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <View style={styles.editFormGroup}>
                <Text style={styles.editInputLabel}>Full Name *</Text>
                <TextInput
                  style={styles.editTextInput}
                  value={editForm.name}
                  onChangeText={(val) => setEditForm((p) => ({ ...p, name: val }))}
                  placeholder="Full Name"
                />
              </View>

              <View style={styles.editFormGroup}>
                <Text style={styles.editInputLabel}>Batch</Text>
                <TextInput
                  style={styles.editTextInput}
                  value={editForm.batch}
                  onChangeText={(val) => setEditForm((p) => ({ ...p, batch: val }))}
                  placeholder="e.g. 2013"
                />
              </View>

              <View style={styles.editFormGroup}>
                <Text style={styles.editInputLabel}>Passing Year</Text>
                <TextInput
                  style={styles.editTextInput}
                  value={editForm.passingYear}
                  onChangeText={(val) => setEditForm((p) => ({ ...p, passingYear: val }))}
                  placeholder="e.g. 2017"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.editFormGroup}>
                <Text style={styles.editInputLabel}>College Name</Text>
                <TextInput
                  style={styles.editTextInput}
                  value={editForm.college}
                  onChangeText={(val) => setEditForm((p) => ({ ...p, college: val }))}
                  placeholder="e.g. College of Horticulture"
                />
              </View>

              <View style={styles.editFormGroup}>
                <Text style={styles.editInputLabel}>Location</Text>
                <TextInput
                  style={styles.editTextInput}
                  value={editForm.location}
                  onChangeText={(val) => setEditForm((p) => ({ ...p, location: val }))}
                  placeholder="e.g. Dehradun or -"
                />
              </View>
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalResetBtn}
                onPress={() => setEditAlumniItem(null)}
              >
                <Text style={styles.modalResetBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalApplyBtn} onPress={handleSaveEdit}>
                <Text style={styles.modalApplyBtnText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  header: {
    backgroundColor: '#071D3F',
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#0E2E5C',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 1,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3B82F6',
    gap: 4,
  },
  adminBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 32,
  },
  // Controls Bar
  controlsBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#0F172A',
    paddingVertical: 0,
  },
  filterIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterIconBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  filterActiveBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  entriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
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
    paddingVertical: 4,
    gap: 4,
  },
  entriesValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    position: 'absolute',
    right: 12,
    bottom: -110,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    zIndex: 99,
    width: 120,
    overflow: 'hidden',
  },
  entriesOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  entriesOptionActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesOptionText: {
    fontSize: 12,
    color: '#475569',
  },
  entriesOptionTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  // View Toggle Bar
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
  // Table View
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
  alumniNameText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  tdText: {
    fontSize: 13,
    color: '#334155',
  },
  statusDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 4,
  },
  statusDropdownText: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '600',
  },
  actionIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 900,
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  // Card View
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
  cardAvatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  cardAlumniName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardCollegeSub: {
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
    gap: 12,
    marginBottom: 10,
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
  cardActionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  cardActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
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
  pageBtnTextActive: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  // Modal Common
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  modalResetBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalResetBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  modalApplyBtn: {
    flex: 1.5,
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalApplyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Filter Modal
  filterModalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    elevation: 8,
  },
  filterModalLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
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
  // Status Modal
  statusModalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  statusModalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  statusModalSub: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
  },
  statusOptionsList: {
    width: '100%',
    gap: 8,
    marginBottom: 14,
  },
  statusOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  statusOptionBtnSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B3B82',
  },
  statusOptionText: {
    fontSize: 13.5,
    color: '#334155',
    fontWeight: '600',
  },
  statusOptionTextSelected: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  statusCloseBtn: {
    paddingVertical: 6,
  },
  statusCloseBtnText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  // View Details Modal
  viewModalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
  },
  viewProfileAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewProfileAvatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  viewProfileName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  viewProfileStatusBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  viewProfileStatusText: {
    fontSize: 11,
    color: '#15803D',
    fontWeight: '700',
  },
  modalSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#071D3F',
    marginBottom: 6,
  },
  viewDetailsTable: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    marginBottom: 16,
  },
  viewDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  viewDetailLabel: {
    width: 110,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  viewDetailValue: {
    flex: 1,
    fontSize: 12.5,
    color: '#0F172A',
    fontWeight: '600',
  },
  viewCloseBtn: {
    backgroundColor: '#0B3B82',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewCloseBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Edit Record Modal
  editModalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
  },
  editFormGroup: {
    marginBottom: 12,
  },
  editInputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 4,
  },
  editTextInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
});
