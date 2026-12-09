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
import { adminDashboardApi } from '../../services/api/adminDashboardApi';
import {
  INITIAL_VISIT_CAMPUS_PENDING,
  INITIAL_VISIT_CAMPUS_APPROVED,
  INITIAL_VISIT_CAMPUS_REJECTED,
} from '../../constants/visitCampusData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const UNIVERSITY_COLLEGES = [
  'College of Horticulture, Bharsar',
  'College of Forestry, Ranichauri',
  'College of Hill Agriculture, Chirbatiya',
];

const VISIT_PURPOSES = [
  'Department Interaction & Lab Tour',
  'Alumni Reunion',
  'Campus Nostalgia / Visit',
  'Guest Lecture / Academic Interaction',
  'Official Work',
  'Other',
];

export default function AdminVisitCampusPendingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [records, setRecords] = useState(INITIAL_VISIT_CAMPUS_PENDING || []);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formCollegeName, setFormCollegeName] = useState(UNIVERSITY_COLLEGES[0]);
  const [showCollegeDropdown, setShowCollegeDropdown] = useState(false);
  const [formPurpose, setFormPurpose] = useState('--- Select ---');
  const [showPurposeDropdown, setShowPurposeDropdown] = useState(false);
  const [formOther, setFormOther] = useState('');
  const [formFromDate, setFormFromDate] = useState('');
  const [formToDate, setFormToDate] = useState('');
  const [formComments, setFormComments] = useState('');
  const [formCreatedBy, setFormCreatedBy] = useState('Self (Alumni)');
  const [formStatus, setFormStatus] = useState('Pending');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  // Fetch live requests on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await adminDashboardApi.getCampusVisitRequests(2);
        if (isMounted && res?.success && Array.isArray(res.data)) {
          const mapped = res.data.map((item, idx) => ({
            id: String(item.id || `vc-${idx}`),
            collegeName: item.college_name || item.college?.college_name || 'College of Horticulture',
            createdBy: item.user?.name || item.username || 'Alumni Member',
            purposeOfVisit: item.purpose_of_visit || 'Department Interaction & Lab Tour',
            other: item.other_text || '',
            fromDate: item.from_date_of_visit || 'N/A',
            toDate: item.to_date_of_visit || 'N/A',
            additionalComments: item.additional_comment || '',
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
    setFormPurpose(VISIT_PURPOSES[0]);
    setShowPurposeDropdown(false);
    setFormOther('');
    setFormFromDate('');
    setFormToDate('');
    setFormComments('');
    setFormCreatedBy('Self (Alumni)');
    setFormStatus('Pending');
    setShowStatusDropdown(false);
    setModalVisible(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormCollegeName(item.collegeName || UNIVERSITY_COLLEGES[0]);
    setShowCollegeDropdown(false);
    setFormCreatedBy(item.createdBy || 'Alumni Member');
    setFormPurpose(item.purposeOfVisit || VISIT_PURPOSES[0]);
    setShowPurposeDropdown(false);
    setFormOther(item.other || '');
    setFormFromDate(item.fromDate || '');
    setFormToDate(item.toDate || '');
    setFormComments(item.additionalComments || '');
    setFormStatus(item.status || 'Pending');
    setShowStatusDropdown(false);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formCollegeName || formCollegeName === 'Select College Name') {
      Alert.alert('Required Field', 'Please select College Name.');
      return;
    }
    if (!formPurpose || formPurpose === '--- Select ---') {
      Alert.alert('Required Field', 'Please select Purpose of Visit.');
      return;
    }
    if (formPurpose === 'Other' && !formOther.trim()) {
      Alert.alert('Required Field', 'Please enter Other Details for Purpose of Visit.');
      return;
    }
    if (!formFromDate.trim()) {
      Alert.alert('Required Field', 'Please enter From Date of Visit (dd-mm-yyyy).');
      return;
    }
    if (!formToDate.trim()) {
      Alert.alert('Required Field', 'Please enter To Date of Visit (dd-mm-yyyy).');
      return;
    }
    if (!formComments.trim()) {
      Alert.alert('Required Field', 'Please enter Additional Comment.');
      return;
    }

    if (editingItem) {
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === editingItem?.id
            ? {
                ...rec,
                collegeName: formCollegeName,
                createdBy: formCreatedBy.trim() || 'Alumni Member',
                purposeOfVisit: formPurpose,
                other: formOther.trim(),
                fromDate: formFromDate.trim(),
                toDate: formToDate.trim(),
                additionalComments: formComments.trim(),
                status: formStatus,
              }
            : rec
        )
      );
      setModalVisible(false);
      Alert.alert('Success', 'Campus visit request updated successfully.');
      return;
    }

    // Add New Flow
    setIsSubmitting(true);
    try {
      const payload = {
        college_id: formCollegeName.includes('Forestry') ? 2 : formCollegeName.includes('Chirbatiya') ? 3 : 1,
        purpose_of_visit: formPurpose,
        other_text: formOther.trim(),
        from_date_of_visit: formFromDate.trim(),
        to_date_of_visit: formToDate.trim(),
        additional_comment: formComments.trim(),
      };

      const res = await adminDashboardApi.createCampusVisitRequest(payload);
      const newEntry = {
        id: res?.data?.id ? String(res.data.id) : `vc-${Date.now()}`,
        collegeName: formCollegeName,
        createdBy: formCreatedBy.trim() || 'Self (Alumni)',
        purposeOfVisit: formPurpose,
        other: formOther.trim(),
        fromDate: formFromDate.trim(),
        toDate: formToDate.trim(),
        additionalComments: formComments.trim(),
        status: 'Pending',
        reason: null,
      };
      setRecords((prev) => [newEntry, ...prev]);
      setModalVisible(false);
      Alert.alert('Success', 'Campus visit request submitted successfully.');
    } catch (err) {
      Alert.alert('Error', 'Failed to submit campus visit request to server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Visit Request',
      `Are you sure you want to delete the campus visit request submitted by "${item.createdBy}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setRecords((prev) => prev.filter((r) => r.id !== item.id));
            Alert.alert('Deleted', 'Campus visit request removed.');
          },
        },
      ]
    );
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(
      (item) =>
        (item.collegeName && item.collegeName.toLowerCase().includes(q)) ||
        (item.createdBy && item.createdBy.toLowerCase().includes(q)) ||
        (item.purposeOfVisit && item.purposeOfVisit.toLowerCase().includes(q)) ||
        (item.additionalComments && item.additionalComments.toLowerCase().includes(q))
    );
  }, [records, searchQuery]);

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
          <Text style={styles.topBarSubtitle}>VISIT CAMPUS PORTAL</Text>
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
          <Text style={styles.pageTitle}>Visit the Campus</Text>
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
            onPress={() => router.replace('/admin/visit-campus-approved')}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Approved ({INITIAL_VISIT_CAMPUS_APPROVED.length})</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/visit-campus-rejected')}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Rejected ({INITIAL_VISIT_CAMPUS_REJECTED.length})</Text>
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
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="map-outline" size={42} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Data Available</Text>
                  <Text style={styles.emptyCardSubtitle}>No campus visit requests available in table</Text>
                </View>
              ) : (
                filteredList.map((item) => (
                  <View key={item.id} style={styles.visitCard}>
                    
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.cardIconWrap}>
                        <Ionicons name="business" size={18} color="#0B3B82" />
                      </View>
                      <View style={{ flex: 1, paddingLeft: 12 }}>
                        <Text style={styles.cardUserName}>{item.createdBy}</Text>
                        <Text style={styles.cardCollegeText}>{item.collegeName}</Text>
                      </View>
                      <View style={styles.statusPendingBadge}>
                        <Text style={styles.statusPendingText}>{item.status}</Text>
                      </View>
                    </View>

                    
                    <View style={styles.metaDetailsBox}>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Purpose of Visit: </Text>
                        <Text style={styles.metaValue}>
                          {item.purposeOfVisit}
                          {item.other ? ` (${item.other})` : ''}
                        </Text>
                      </View>

                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>From Date: </Text>
                        <Text style={[styles.metaValue, { fontWeight: '700', color: '#0F172A' }]}>
                          {item.fromDate}
                        </Text>
                      </View>

                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>To Date: </Text>
                        <Text style={[styles.metaValue, { fontWeight: '700', color: '#0F172A' }]}>
                          {item.toDate}
                        </Text>
                      </View>

                      {item.additionalComments ? (
                        <View style={styles.metaRow}>
                          <Text style={styles.metaLabel}>Comments: </Text>
                          <Text style={styles.metaValue}>{item.additionalComments}</Text>
                        </View>
                      ) : null}
                    </View>

                    
                    <View style={styles.cardActionsRow}>
                      <TouchableOpacity
                        style={styles.cardActionEditBtn}
                        onPress={() => handleEdit(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="create-outline" size={15} color="#0B3B82" />
                        <Text style={styles.cardActionEditText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.cardActionDeleteBtn}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="trash-outline" size={15} color="#DC2626" />
                        <Text style={styles.cardActionDeleteText}>Delete</Text>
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
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>College Name</Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Created By</Text>
                    <Text style={[styles.tableHeaderCell, { width: 180 }]}>Purpose of Visit</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>From Date</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>To Date</Text>
                    <Text style={[styles.tableHeaderCell, { width: 220 }]}>Additional Comments</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 90, textAlign: 'center' }]}>Action</Text>
                  </View>

                  
                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableStateRow}>
                      <Text style={styles.emptyTableText}>No data available in table</Text>
                    </View>
                  ) : (
                    filteredList.map((item, index) => (
                      <View
                        key={item.id}
                        style={[
                          styles.tableDataRow,
                          index % 2 === 1 && styles.tableDataRowEven,
                        ]}
                      >
                        <View style={[styles.tableDataCell, { width: 140 }]}>
                          <Text style={styles.tableRegularText}>{item.collegeName}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 140 }]}>
                          <Text style={styles.tableUserLinkText}>{item.createdBy}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 180 }]}>
                          <Text style={styles.tableRegularText}>
                            {item.purposeOfVisit}
                            {item.other ? ` (${item.other})` : ''}
                          </Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 120 }]}>
                          <Text style={styles.tableRegularText}>{item.fromDate}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 120 }]}>
                          <Text style={styles.tableRegularText}>{item.toDate}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 220 }]}>
                          <Text style={styles.tableRegularText}>{item.additionalComments || '-'}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 100, alignItems: 'center' }]}>
                          <View style={styles.statusPendingBadge}>
                            <Text style={styles.statusPendingText}>{item.status}</Text>
                          </View>
                        </View>
                        <View style={[styles.tableDataCell, { width: 90, flexDirection: 'row', justifyContent: 'center', gap: 8 }]}>
                          <TouchableOpacity onPress={() => handleEdit(item)}>
                            <Ionicons name="create-outline" size={17} color="#0B3B82" />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handleDelete(item)}>
                            <Ionicons name="trash-outline" size={17} color="#DC2626" />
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
              Showing {filteredList.length > 0 ? 1 : 0} to {filteredList.length} of {filteredList.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageBtn} disabled={true}>
                <Text style={styles.pageBtnText}>«</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pageBtn} disabled={true}>
                <Text style={styles.pageBtnText}>»</Text>
              </TouchableOpacity>
            </View>
          </View>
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
              <Text style={styles.modalTitleText}>
                {editingItem ? 'Edit Visit Request' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            
            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false}>
              
              <View style={styles.formRowTwoCol}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>
                    College Name <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.formSelectTrigger}
                    onPress={() => setShowCollegeDropdown(!showCollegeDropdown)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectVal}>{formCollegeName || 'Select College Name'}</Text>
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

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>
                    Purpose of Visit <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.formSelectTrigger}
                    onPress={() => setShowPurposeDropdown(!showPurposeDropdown)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectVal}>{formPurpose || '--- Select ---'}</Text>
                    <Ionicons
                      name={showPurposeDropdown ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#475569"
                    />
                  </TouchableOpacity>

                  {showPurposeDropdown && (
                    <ScrollView style={[styles.statusDropdownOptions, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {VISIT_PURPOSES.map((purp) => (
                        <TouchableOpacity
                          key={purp}
                          style={[
                            styles.statusOptionItem,
                            formPurpose === purp && styles.statusOptionItemActive,
                          ]}
                          onPress={() => {
                            setFormPurpose(purp);
                            setShowPurposeDropdown(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.statusOptionText,
                              formPurpose === purp && styles.statusOptionTextActive,
                            ]}
                          >
                            {purp}
                          </Text>
                          {formPurpose === purp && (
                            <Ionicons name="checkmark" size={15} color="#0B3B82" />
                          )}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              </View>

              
              {formPurpose === 'Other' && (
                <View style={[styles.formGroup, { marginTop: -4 }]}>
                  <Text style={styles.formLabel}>
                    Other Details <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Please specify purpose of visit"
                    placeholderTextColor="#94A3B8"
                    value={formOther}
                    onChangeText={setFormOther}
                  />
                </View>
              )}

              
              <View style={styles.formRowTwoCol}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>
                    From Date of Visit <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.dateInputWrapper}>
                    <TextInput
                      style={[styles.formInput, { flex: 1, borderWidth: 0 }]}
                      placeholder="dd-mm-yyyy --:--"
                      placeholderTextColor="#94A3B8"
                      value={formFromDate}
                      onChangeText={setFormFromDate}
                    />
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color="#64748B"
                      style={{ paddingRight: 10 }}
                    />
                  </View>
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>
                    To Date of Visit <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.dateInputWrapper}>
                    <TextInput
                      style={[styles.formInput, { flex: 1, borderWidth: 0 }]}
                      placeholder="dd-mm-yyyy --:--"
                      placeholderTextColor="#94A3B8"
                      value={formToDate}
                      onChangeText={setFormToDate}
                    />
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color="#64748B"
                      style={{ paddingRight: 10 }}
                    />
                  </View>
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Additional Comment <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, { minHeight: 80, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Enter details of your campus visit request"
                  placeholderTextColor="#94A3B8"
                  value={formComments}
                  onChangeText={setFormComments}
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
                    {editingItem ? 'Update' : 'Save'}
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
  visitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardUserName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B3B82',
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
    borderRadius: 6,
  },
  statusPendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706',
  },
  metaDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  metaValue: {
    fontSize: 12,
    color: '#1E293B',
    flex: 1,
  },
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardActionEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cardActionEditText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
  },
  cardActionDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cardActionDeleteText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  horizontalTableScroll: {
    paddingBottom: 6,
  },
  tableInnerWrapper: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 1100,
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
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  tableDataRowEven: {
    backgroundColor: '#FAFAFA',
  },
  tableDataCell: {
    paddingRight: 8,
  },
  tableUserLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  tableRegularText: {
    fontSize: 12,
    color: '#334155',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxHeight: '92%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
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
  },
  modalTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalCloseCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFormScroll: {
    marginTop: 12,
  },
  formGroup: {
    marginBottom: 12,
  },
  formRowTwoCol: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#DC2626',
    fontWeight: '800',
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
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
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
    paddingHorizontal: 22,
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
