import React, { useState, useMemo, useEffect } from 'react';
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
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GUEST_HOUSE_NOTE_1,
  GUEST_HOUSE_NOTE_2,
} from '../../constants/guestHouseData';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const UNIVERSITY_COLLEGES = [
  'College of Horticulture, Bharsar',
  'College of Forestry, Ranichauri',
  'College of Hill Agriculture, Chirbatiya',
];

export default function AdminGuestHousePendingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form Fields
  const [formCollegeName, setFormCollegeName] = useState(UNIVERSITY_COLLEGES[0]);
  const [showCollegeDropdown, setShowCollegeDropdown] = useState(false);
  const [formCreatedBy, setFormCreatedBy] = useState('');
  const [formCheckIn, setFormCheckIn] = useState('');
  const [formCheckOut, setFormCheckOut] = useState('');
  const [formAdult, setFormAdult] = useState('1');
  const [formChildren, setFormChildren] = useState('0');
  const [formRooms, setFormRooms] = useState('1');
  const [formPurposeOfStay, setFormPurposeOfStay] = useState('');
  const [formAdditionalRequests, setFormAdditionalRequests] = useState('');
  const [formStatus, setFormStatus] = useState('Pending');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  // Fetch live requests on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await adminDashboardApi.getGuestHouseRequests(2);
        if (isMounted && res?.success && Array.isArray(res.data)) {
          const mapped = res.data.map((item, idx) => ({
            id: String(item.id || `gh-${idx}`),
            collegeName: item.college_name || item.college?.college_name || 'College of Horticulture',
            createdBy: item.user?.name || item.username || 'Alumni Member',
            checkIn: item.check_in || 'N/A',
            checkOut: item.check_out || 'N/A',
            adult: item.adult ?? 1,
            children: item.children ?? 0,
            rooms: item.rooms ?? 1,
            purposeOfStay: item.purpose_of_stay || '',
            additionalRequests: item.additional_requests || '',
            status: item.status == 1 ? 'Approved' : item.status == 2 ? 'Pending' : 'Rejected',
            reason: item.reason || null,
          }));
          setRecords(mapped);
        } else if (isMounted) {
          setRecords([]);
        }
      } catch {
        if (isMounted) setRecords([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenAddNew = () => {
    setEditingItem(null);
    setFormCollegeName(UNIVERSITY_COLLEGES[0]);
    setShowCollegeDropdown(false);
    setFormCreatedBy('Self (Alumni)');
    setFormCheckIn('');
    setFormCheckOut('');
    setFormAdult('1');
    setFormChildren('0');
    setFormRooms('1');
    setFormPurposeOfStay('');
    setFormAdditionalRequests('');
    setFormStatus('Pending');
    setShowStatusDropdown(false);
    setModalVisible(true);
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(
      (item) =>
        item.collegeName.toLowerCase().includes(q) ||
        item.createdBy.toLowerCase().includes(q) ||
        item.purposeOfStay.toLowerCase().includes(q)
    );
  }, [records, searchQuery]);

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormCollegeName(item.collegeName || '');
    setFormCreatedBy(item.createdBy || '');
    setFormCheckIn(item.checkIn || '');
    setFormCheckOut(item.checkOut || '');
    setFormAdult(String(item.adult ?? 1));
    setFormChildren(String(item.children ?? 0));
    setFormRooms(String(item.rooms ?? 1));
    setFormPurposeOfStay(item.purposeOfStay || '');
    setFormAdditionalRequests(item.additionalRequests || '');
    setFormStatus(item.status || 'Pending');
    setShowStatusDropdown(false);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formCollegeName.trim()) {
      Alert.alert('Required Field', 'Please select or enter College Name.');
      return;
    }
    if (!formCheckIn.trim()) {
      Alert.alert('Required Field', 'Please enter Check In date (e.g. DD-MM-YYYY).');
      return;
    }
    if (!formCheckOut.trim()) {
      Alert.alert('Required Field', 'Please enter Check Out date (e.g. DD-MM-YYYY).');
      return;
    }
    if (!formPurposeOfStay.trim()) {
      Alert.alert('Required Field', 'Please enter Purpose of Stay.');
      return;
    }

    if (editingItem) {
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === editingItem?.id
            ? {
                ...rec,
                collegeName: formCollegeName.trim(),
                createdBy: formCreatedBy.trim() || 'Alumni Member',
                checkIn: formCheckIn.trim(),
                checkOut: formCheckOut.trim(),
                adult: parseInt(formAdult, 10) || 1,
                children: parseInt(formChildren, 10) || 0,
                rooms: parseInt(formRooms, 10) || 1,
                purposeOfStay: formPurposeOfStay.trim(),
                additionalRequests: formAdditionalRequests.trim(),
                status: formStatus,
              }
            : rec
        )
      );
      setModalVisible(false);
      Alert.alert('Success', 'Guest house booking request updated successfully.');
      return;
    }

    // Add New Flow
    setIsSubmitting(true);
    try {
      const payload = {
        college_id: formCollegeName.includes('Forestry') ? 2 : formCollegeName.includes('Chirbatiya') ? 3 : 1,
        college_name: formCollegeName.trim(),
        check_in: formCheckIn.trim(),
        check_out: formCheckOut.trim(),
        adult: parseInt(formAdult, 10) || 1,
        children: parseInt(formChildren, 10) || 0,
        rooms: parseInt(formRooms, 10) || 1,
        purpose_of_stay: formPurposeOfStay.trim(),
        additional_requests: formAdditionalRequests.trim(),
      };

      const res = await adminDashboardApi.createGuestHouseRequest(payload);
      const newEntry = {
        id: res?.data?.id ? String(res.data.id) : `gh-${Date.now()}`,
        collegeName: formCollegeName.trim(),
        createdBy: formCreatedBy.trim() || 'Self (Alumni)',
        checkIn: formCheckIn.trim(),
        checkOut: formCheckOut.trim(),
        adult: parseInt(formAdult, 10) || 1,
        children: parseInt(formChildren, 10) || 0,
        rooms: parseInt(formRooms, 10) || 1,
        purposeOfStay: formPurposeOfStay.trim(),
        additionalRequests: formAdditionalRequests.trim(),
        status: 'Pending',
        reason: null,
      };
      setRecords((prev) => [newEntry, ...prev]);
      setModalVisible(false);
      Alert.alert('Success', 'Guest house booking request submitted successfully.');
    } catch (err) {
      Alert.alert('Error', 'Failed to submit guest house booking request to server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Booking',
      `Are you sure you want to delete the booking request from "${item.createdBy}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setRecords((prev) => prev.filter((r) => r.id !== item.id));
            Alert.alert('Deleted', 'Guest house booking removed.');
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
          <Text style={styles.topBarSubtitle}>GUEST HOUSE PORTAL</Text>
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
          <Text style={styles.pageTitle}>Book the Guest House</Text>
          <TouchableOpacity
            style={styles.addNewButton}
            onPress={handleOpenAddNew}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addNewButtonText}>Add New</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="time" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Create/Pending ({records.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/guest-house-approved')}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Approved (0)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/guest-house-rejected')}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Rejected (0)</Text>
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
              {filteredList.map((item) => (
                <View key={item.id} style={styles.bookingCard}>
                  
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="business" size={20} color="#0B3B82" />
                    </View>
                    <View style={{ flex: 1, paddingLeft: 12 }}>
                      <Text style={styles.cardUserName}>{item.createdBy}</Text>
                      <Text style={styles.cardCollegeText}>{item.collegeName}</Text>
                    </View>
                    <View style={styles.statusPendingBadge}>
                      <Text style={styles.statusPendingText}>{item.status}</Text>
                    </View>
                  </View>

                  
                  <View style={styles.datesBox}>
                    <View style={styles.dateCol}>
                      <Text style={styles.dateLabel}>Check In</Text>
                      <Text style={styles.dateValue}>{item.checkIn}</Text>
                    </View>
                    <Ionicons name="arrow-forward" size={16} color="#94A3B8" />
                    <View style={styles.dateCol}>
                      <Text style={styles.dateLabel}>Check Out</Text>
                      <Text style={styles.dateValue}>{item.checkOut}</Text>
                    </View>
                  </View>

                  
                  <View style={styles.metaRowWrap}>
                    <View style={styles.metaBadge}>
                      <Text style={styles.metaBadgeLabel}>Adult: </Text>
                      <Text style={styles.metaBadgeVal}>{item.adult}</Text>
                    </View>
                    <View style={styles.metaBadge}>
                      <Text style={styles.metaBadgeLabel}>Children: </Text>
                      <Text style={styles.metaBadgeVal}>{item.children || 0}</Text>
                    </View>
                    <View style={styles.metaBadge}>
                      <Text style={styles.metaBadgeLabel}>Rooms: </Text>
                      <Text style={styles.metaBadgeVal}>{item.rooms}</Text>
                    </View>
                  </View>

                  <View style={styles.detailsRow}>
                    <Text style={styles.detailLabel}>Purpose of Stay: </Text>
                    <Text style={styles.detailVal}>{item.purposeOfStay}</Text>
                  </View>

                  {item.additionalRequests ? (
                    <View style={styles.detailsRow}>
                      <Text style={styles.detailLabel}>Additional Requests: </Text>
                      <Text style={styles.detailVal}>{item.additionalRequests}</Text>
                    </View>
                  ) : null}

                  <View style={styles.cardDivider} />

                  
                  <View style={styles.cardActionRow}>
                    <TouchableOpacity
                      style={styles.cardActionPillBtn}
                      onPress={() => handleEdit(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="create-outline" size={15} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.cardActionPillText}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.cardActionPillBtn, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
                      onPress={() => handleDelete(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="trash-outline" size={15} color="#DC2626" style={{ marginRight: 4 }} />
                      <Text style={[styles.cardActionPillText, { color: '#DC2626' }]}>Delete</Text>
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
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>College Name</Text>
                    <Text style={[styles.tableHeaderCell, { width: 130 }]}>Created By</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>Check In</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>Check Out</Text>
                    <Text style={[styles.tableHeaderCell, { width: 80, textAlign: 'center' }]}>Adult</Text>
                    <Text style={[styles.tableHeaderCell, { width: 80, textAlign: 'center' }]}>Children</Text>
                    <Text style={[styles.tableHeaderCell, { width: 80, textAlign: 'center' }]}>Rooms</Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Purpose of Stay</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Additional Requests</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 90, textAlign: 'center' }]}>Action</Text>
                  </View>

                  
                  {filteredList.map((item, index) => (
                    <View
                      key={item.id}
                      style={[
                        styles.tableDataRow,
                        index % 2 === 1 && styles.tableDataRowEven,
                      ]}
                    >
                      <View style={[styles.tableDataCell, { width: 150 }]}>
                        <Text style={styles.tableRegularText}>{item.collegeName}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 130 }]}>
                        <Text style={styles.tableUserLinkText}>{item.createdBy}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 110 }]}>
                        <Text style={styles.tableRegularText}>{item.checkIn}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 110 }]}>
                        <Text style={styles.tableRegularText}>{item.checkOut}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 80, alignItems: 'center' }]}>
                        <Text style={styles.tableRegularText}>{item.adult}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 80, alignItems: 'center' }]}>
                        <Text style={styles.tableRegularText}>{item.children || '-'}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 80, alignItems: 'center' }]}>
                        <Text style={styles.tableRegularText}>{item.rooms}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 140 }]}>
                        <Text style={styles.tableRegularText}>{item.purposeOfStay}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 150 }]}>
                        <Text style={styles.tableRegularText}>{item.additionalRequests || '-'}</Text>
                      </View>

                      <View style={[styles.tableDataCell, { width: 100, alignItems: 'center' }]}>
                        <View style={styles.statusPendingBadge}>
                          <Text style={styles.statusPendingText}>{item.status}</Text>
                        </View>
                      </View>

                      
                      <View style={[styles.tableDataCell, { width: 90, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}>
                        <TouchableOpacity
                          style={styles.tableActionBtn}
                          onPress={() => handleEdit(item)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="create-outline" size={15} color="#475569" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.tableActionBtn, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
                          onPress={() => handleDelete(item)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="trash-outline" size={14} color="#DC2626" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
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

        
        <View style={styles.notesContainer}>
          <Text style={styles.noteTitle}>Note:</Text>
          <Text style={styles.noteText}>1) {GUEST_HOUSE_NOTE_1}</Text>
          <Text style={styles.noteText}>2) {GUEST_HOUSE_NOTE_2}</Text>
        </View>
      </ScrollView>

      
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitleWrap}>
                <Ionicons
                  name={editingItem ? 'create-outline' : 'add-circle-outline'}
                  size={20}
                  color="#0B3B82"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.modalTitleText}>
                  {editingItem ? 'Edit Guest House Booking' : 'Add New'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            
            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false}>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  College Name <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectTrigger}
                  onPress={() => setShowCollegeDropdown(!showCollegeDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectVal}>{formCollegeName || 'Select College'}</Text>
                  <Ionicons
                    name={showCollegeDropdown ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#475569"
                  />
                </TouchableOpacity>

                {showCollegeDropdown && (
                  <ScrollView style={[styles.statusDropdownOptions, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {UNIVERSITY_COLLEGES.map((col) => (
                      <TouchableOpacity
                        key={col}
                        style={[
                          styles.statusOptionItem,
                          formCollegeName === col && styles.statusOptionItemActive,
                        ]}
                        onPress={() => {
                          setFormCollegeName(col);
                          setShowCollegeDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            formCollegeName === col && styles.statusOptionTextActive,
                          ]}
                        >
                          {col}
                        </Text>
                        {formCollegeName === col && (
                          <Ionicons name="checkmark" size={15} color="#0B3B82" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Created By / Guest Name <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Self (Alumni)"
                  placeholderTextColor="#94A3B8"
                  value={formCreatedBy}
                  onChangeText={setFormCreatedBy}
                />
              </View>

              
              <View style={styles.formRowTwoCol}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>
                    Check In <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="DD-MM-YYYY"
                    placeholderTextColor="#94A3B8"
                    value={formCheckIn}
                    onChangeText={setFormCheckIn}
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>
                    Check Out <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="DD-MM-YYYY"
                    placeholderTextColor="#94A3B8"
                    value={formCheckOut}
                    onChangeText={setFormCheckOut}
                  />
                </View>
              </View>

              
              <View style={styles.formRowThreeCol}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.formLabel}>Adult</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="1"
                    placeholderTextColor="#94A3B8"
                    value={formAdult}
                    onChangeText={setFormAdult}
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.formLabel}>Children</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                    value={formChildren}
                    onChangeText={setFormChildren}
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Rooms</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="1"
                    placeholderTextColor="#94A3B8"
                    value={formRooms}
                    onChangeText={setFormRooms}
                  />
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Purpose of Stay <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, { minHeight: 60, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Enter purpose of stay"
                  placeholderTextColor="#94A3B8"
                  value={formPurposeOfStay}
                  onChangeText={setFormPurposeOfStay}
                />
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Additional Requests</Text>
                <TextInput
                  style={[styles.formInput, { minHeight: 60, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Optional requests or instructions"
                  placeholderTextColor="#94A3B8"
                  value={formAdditionalRequests}
                  onChangeText={setFormAdditionalRequests}
                />
              </View>

              
              {editingItem && (
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>
                    Status <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.formSelectTrigger}
                    onPress={() => setShowStatusDropdown(!showStatusDropdown)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectVal}>{formStatus}</Text>
                    <Ionicons
                      name={showStatusDropdown ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#475569"
                    />
                  </TouchableOpacity>

                  {showStatusDropdown && (
                    <ScrollView style={[styles.statusDropdownOptions, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {['Pending', 'Approved', 'Rejected'].map((st) => (
                        <TouchableOpacity
                          key={st}
                          style={[
                            styles.statusOptionItem,
                            formStatus === st && styles.statusOptionItemActive,
                          ]}
                          onPress={() => {
                            setFormStatus(st);
                            setShowStatusDropdown(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.statusOptionText,
                              formStatus === st && styles.statusOptionTextActive,
                            ]}
                          >
                            {st}
                          </Text>
                          {formStatus === st && (
                            <Ionicons name="checkmark" size={15} color="#0B3B82" />
                          )}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              )}
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.8}
                disabled={isSubmitting}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleSave}
                activeOpacity={0.85}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSubmitBtnText}>
                    {editingItem ? 'Update Booking' : 'Save'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
    flex: 1,
  },
  addNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    gap: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#0B3B82',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  addNewButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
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
  bookingCard: {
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
  cardCollegeText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  statusPendingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  statusPendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706',
  },
  datesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingVertical: 10,
    marginBottom: 10,
  },
  dateCol: {
    alignItems: 'center',
  },
  dateLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dateValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  metaRowWrap: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  metaBadge: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  metaBadgeLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  metaBadgeVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  detailsRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  detailVal: {
    fontSize: 12,
    color: '#0F172A',
    flex: 1,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  cardActionPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  cardActionPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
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
  tableActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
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
  notesContainer: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  noteTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  noteText: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 14,
  },
  modalHeaderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitleText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalCloseCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFormScroll: {
    maxHeight: 420,
  },
  formGroup: {
    marginBottom: 12,
  },
  formRowTwoCol: {
    flexDirection: 'row',
  },
  formRowThreeCol: {
    flexDirection: 'row',
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 5,
  },
  requiredStar: {
    color: '#DC2626',
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  formSelectTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  formSelectVal: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  statusDropdownOptions: {
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    overflow: 'hidden',
    maxHeight: 180,
  },
  statusOptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  statusOptionItemActive: {
    backgroundColor: '#EFF6FF',
  },
  statusOptionText: {
    fontSize: 13,
    color: '#334155',
  },
  statusOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalFooterRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  modalSubmitBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
