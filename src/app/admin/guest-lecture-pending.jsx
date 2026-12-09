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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const COLLEGE_LEVELS = [
  'Postgraduate Students',
  'PhD Scholars',
  'Undergraduate Students',
  'Postgraduate Students,PhD Scholars',
  'All Students',
];

const TALK_FORMATS = ['Virtual', 'In Person', 'Hybrid'];

export default function AdminGuestLecturePendingScreen() {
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
  const [formTalkTopic, setFormTalkTopic] = useState('');
  const [formAreaDiscussion, setFormAreaDiscussion] = useState('');
  const [formCollegeLevel, setFormCollegeLevel] = useState(COLLEGE_LEVELS[0]);
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);
  const [formTalkFormat, setFormTalkFormat] = useState(TALK_FORMATS[0]);
  const [showFormatDropdown, setShowFormatDropdown] = useState(false);
  const [formAvailability, setFormAvailability] = useState('');
  const [formAdditionalInfo, setFormAdditionalInfo] = useState('');
  const [formCreatedBy, setFormCreatedBy] = useState('Self (Alumni)');
  const [formStatus, setFormStatus] = useState('Pending');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  // Fetch live requests on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await adminDashboardApi.getGuestLectureRequests(2);
        if (isMounted && res?.success && Array.isArray(res.data)) {
          const mapped = res.data.map((item, idx) => ({
            id: String(item.id || `gl-${idx}`),
            createdBy: item.user?.name || item.username || 'Alumni Member',
            talkTopic: item.talk_topic || '',
            areaOfDiscussion: item.area_discussion || '',
            collegeLevel: item.college_level || 'Postgraduate Students',
            talkFormat: item.talk_format || 'Virtual',
            availability: item.availability || 'N/A',
            additionalInformation: item.additional_information || '',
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
    setFormTalkTopic('');
    setFormAreaDiscussion('');
    setFormCollegeLevel(COLLEGE_LEVELS[0]);
    setShowLevelDropdown(false);
    setFormTalkFormat(TALK_FORMATS[0]);
    setShowFormatDropdown(false);
    setFormAvailability('');
    setFormAdditionalInfo('');
    setFormCreatedBy('Self (Alumni)');
    setFormStatus('Pending');
    setShowStatusDropdown(false);
    setModalVisible(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormTalkTopic(item.talkTopic || '');
    setFormAreaDiscussion(item.areaOfDiscussion || '');
    setFormCollegeLevel(item.collegeLevel || COLLEGE_LEVELS[0]);
    setShowLevelDropdown(false);
    setFormTalkFormat(item.talkFormat || TALK_FORMATS[0]);
    setShowFormatDropdown(false);
    setFormAvailability(item.availability || '');
    setFormAdditionalInfo(item.additionalInformation || '');
    setFormCreatedBy(item.createdBy || 'Alumni Member');
    setFormStatus(item.status || 'Pending');
    setShowStatusDropdown(false);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formTalkTopic.trim()) {
      Alert.alert('Required Field', 'Please enter Talk Topic.');
      return;
    }
    if (!formAreaDiscussion.trim()) {
      Alert.alert('Required Field', 'Please enter Area of Discussion.');
      return;
    }
    if (!formAvailability.trim()) {
      Alert.alert('Required Field', 'Please enter Availability (e.g. DD-MM-YYYY HH:MM AM/PM).');
      return;
    }

    if (editingItem) {
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === editingItem?.id
            ? {
                ...rec,
                talkTopic: formTalkTopic.trim(),
                areaOfDiscussion: formAreaDiscussion.trim(),
                collegeLevel: formCollegeLevel,
                talkFormat: formTalkFormat,
                availability: formAvailability.trim(),
                additionalInformation: formAdditionalInfo.trim(),
                status: formStatus,
              }
            : rec
        )
      );
      setModalVisible(false);
      Alert.alert('Success', 'Guest lecture request updated.');
      return;
    }

    // Add New
    setIsSubmitting(true);
    try {
      const payload = {
        talk_topic: formTalkTopic.trim(),
        area_discussion: formAreaDiscussion.trim(),
        college_level: formCollegeLevel,
        talk_format: formTalkFormat,
        availability: formAvailability.trim(),
        additional_information: formAdditionalInfo.trim(),
      };

      const res = await adminDashboardApi.createGuestLectureRequest(payload);
      const newEntry = {
        id: res?.data?.id ? String(res.data.id) : `gl-${Date.now()}`,
        createdBy: formCreatedBy.trim() || 'Self (Alumni)',
        talkTopic: formTalkTopic.trim(),
        areaOfDiscussion: formAreaDiscussion.trim(),
        collegeLevel: formCollegeLevel,
        talkFormat: formTalkFormat,
        availability: formAvailability.trim(),
        additionalInformation: formAdditionalInfo.trim(),
        status: 'Pending',
        reason: null,
      };
      setRecords((prev) => [newEntry, ...prev]);
      setModalVisible(false);
      Alert.alert('Success', 'Guest lecture request submitted successfully.');
    } catch (err) {
      Alert.alert('Error', 'Failed to submit guest lecture request to server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Request',
      `Are you sure you want to delete "${item.talkTopic}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setRecords((prev) => prev.filter((r) => r.id !== item.id));
            Alert.alert('Deleted', 'Guest lecture request removed.');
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
        item.createdBy.toLowerCase().includes(q) ||
        item.talkTopic.toLowerCase().includes(q) ||
        item.areaOfDiscussion.toLowerCase().includes(q)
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
          <Text style={styles.topBarSubtitle}>GUEST LECTURE PORTAL</Text>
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
          <Text style={styles.pageTitle}>Guest Lecture</Text>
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
            onPress={() => router.replace('/admin/guest-lecture-approved')}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Approved (3)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/guest-lecture-rejected')}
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
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="document-text-outline" size={42} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Data Available</Text>
                  <Text style={styles.emptyCardSubtitle}>No guest lecture requests in pending state</Text>
                </View>
              ) : (
                filteredList.map((item) => (
                  <View key={item.id} style={styles.lectureCard}>
                    
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.cardIconWrap}>
                        <Ionicons name="mic" size={18} color="#0B3B82" />
                      </View>
                      <View style={{ flex: 1, paddingLeft: 12 }}>
                        <Text style={styles.cardUserName}>{item.createdBy}</Text>
                        <Text style={styles.cardTopicText}>{item.talkTopic}</Text>
                      </View>
                      <View style={styles.statusPendingBadge}>
                        <Text style={styles.statusPendingText}>{item.status}</Text>
                      </View>
                    </View>

                    
                    <View style={styles.lectureMetaBox}>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Area of Discussion: </Text>
                        <Text style={styles.metaValue}>{item.areaOfDiscussion}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>College Level: </Text>
                        <Text style={styles.metaValue}>{item.collegeLevel}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Talk Format: </Text>
                        <View style={styles.formatPill}>
                          <Text style={styles.formatPillText}>{item.talkFormat}</Text>
                        </View>
                      </View>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Availability: </Text>
                        <Text style={[styles.metaValue, { fontWeight: '700', color: '#0F172A' }]}>
                          {item.availability}
                        </Text>
                      </View>
                      {item.additionalInformation ? (
                        <View style={styles.metaRow}>
                          <Text style={styles.metaLabel}>Additional Info: </Text>
                          <Text style={styles.metaValue}>{item.additionalInformation}</Text>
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
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Created By</Text>
                    <Text style={[styles.tableHeaderCell, { width: 180 }]}>Talk Topic</Text>
                    <Text style={[styles.tableHeaderCell, { width: 220 }]}>Area of Discussion</Text>
                    <Text style={[styles.tableHeaderCell, { width: 180 }]}>College Level</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>Talk Format</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Availability</Text>
                    <Text style={[styles.tableHeaderCell, { width: 200 }]}>Additional Information</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Action</Text>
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
                          <Text style={styles.tableUserLinkText}>{item.createdBy}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 180 }]}>
                          <Text style={styles.tableRegularText}>{item.talkTopic}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 220 }]}>
                          <Text style={styles.tableRegularText}>{item.areaOfDiscussion}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 180 }]}>
                          <Text style={styles.tableRegularText}>{item.collegeLevel}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 110 }]}>
                          <Text style={styles.tableRegularText}>{item.talkFormat}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 150 }]}>
                          <Text style={styles.tableRegularText}>{item.availability}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 200 }]}>
                          <Text style={styles.tableRegularText}>{item.additionalInformation || '-'}</Text>
                        </View>
                        <View style={[styles.tableDataCell, { width: 100, alignItems: 'center' }]}>
                          <View style={styles.statusPendingBadge}>
                            <Text style={styles.statusPendingText}>{item.status}</Text>
                          </View>
                        </View>
                        <View style={[styles.tableDataCell, { width: 100, flexDirection: 'row', justifyContent: 'center', gap: 8 }]}>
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
              <View style={styles.modalHeaderTitleWrap}>
                <Ionicons
                  name={editingItem ? 'create-outline' : 'add-circle-outline'}
                  size={20}
                  color="#0B3B82"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.modalTitleText}>
                  {editingItem ? 'Edit Guest Lecture' : 'Add New'}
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
                  Talk Topic <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Current scenario of research in fiber handicrafts"
                  placeholderTextColor="#94A3B8"
                  value={formTalkTopic}
                  onChangeText={setFormTalkTopic}
                />
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Area of Discussion <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, { minHeight: 60, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Enter detailed area of discussion"
                  placeholderTextColor="#94A3B8"
                  value={formAreaDiscussion}
                  onChangeText={setFormAreaDiscussion}
                />
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  College Level (Target Audience) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectTrigger}
                  onPress={() => setShowLevelDropdown(!showLevelDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectVal}>{formCollegeLevel}</Text>
                  <Ionicons
                    name={showLevelDropdown ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#475569"
                  />
                </TouchableOpacity>

                {showLevelDropdown && (
                  <ScrollView style={[styles.statusDropdownOptions, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {COLLEGE_LEVELS.map((lvl) => (
                      <TouchableOpacity
                        key={lvl}
                        style={[
                          styles.statusOptionItem,
                          formCollegeLevel === lvl && styles.statusOptionItemActive,
                        ]}
                        onPress={() => {
                          setFormCollegeLevel(lvl);
                          setShowLevelDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            formCollegeLevel === lvl && styles.statusOptionTextActive,
                          ]}
                        >
                          {lvl}
                        </Text>
                        {formCollegeLevel === lvl && (
                          <Ionicons name="checkmark" size={15} color="#0B3B82" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              
              <View style={styles.formRowTwoCol}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.formLabel}>
                    Talk Format <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.formSelectTrigger}
                    onPress={() => setShowFormatDropdown(!showFormatDropdown)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectVal}>{formTalkFormat}</Text>
                    <Ionicons
                      name={showFormatDropdown ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#475569"
                    />
                  </TouchableOpacity>

                  {showFormatDropdown && (
                    <ScrollView style={[styles.statusDropdownOptions, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {TALK_FORMATS.map((fmt) => (
                        <TouchableOpacity
                          key={fmt}
                          style={[
                            styles.statusOptionItem,
                            formTalkFormat === fmt && styles.statusOptionItemActive,
                          ]}
                          onPress={() => {
                            setFormTalkFormat(fmt);
                            setShowFormatDropdown(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.statusOptionText,
                              formTalkFormat === fmt && styles.statusOptionTextActive,
                            ]}
                          >
                            {fmt}
                          </Text>
                          {formTalkFormat === fmt && (
                            <Ionicons name="checkmark" size={15} color="#0B3B82" />
                          )}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>
                    Availability <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="DD-MM-YYYY HH:MM AM"
                    placeholderTextColor="#94A3B8"
                    value={formAvailability}
                    onChangeText={setFormAvailability}
                  />
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Additional Information</Text>
                <TextInput
                  style={[styles.formInput, { minHeight: 60, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Optional details or instructions (e.g. Topic can be modified as per student interest)"
                  placeholderTextColor="#94A3B8"
                  value={formAdditionalInfo}
                  onChangeText={setFormAdditionalInfo}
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
                    {editingItem ? 'Update Lecture' : 'Save'}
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
  lectureCard: {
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
  cardTopicText: {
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
  lectureMetaBox: {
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
  formatPill: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  formatPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0284C7',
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
    minWidth: 1300,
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
    maxHeight: '90%',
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
  modalHeaderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitleText: {
    fontSize: 17,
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
    alignItems: 'center',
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
