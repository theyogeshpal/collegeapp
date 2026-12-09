import React, { useState, useMemo, useEffect, useCallback } from 'react';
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
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  MANAGEMENT_COLLEGES,
  MANAGEMENT_TYPES,
  MANAGEMENT_STATUSES,
  AVAILABLE_ALUMNI_FOR_MANAGEMENT,
} from '../../constants/managementData';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TAB_TYPES = [
  'All',
  'Executive Committee',
  'Life Member',
  'General Body',
  'Advisory Board',
];

export default function ManageManagementScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [membersList, setMembersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(25);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [expandedRows, setExpandedRows] = useState({ 'mgmt-1': true });

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    collegeName: MANAGEMENT_COLLEGES[0],
    alumniName: '',
    batchName: '',
    designation: '',
    managementType: 'Executive Committee',
    status: 'Active',
    image: '',
    email: '',
    phone: '',
  });

  // Dropdown open states inside modal
  const [collegeDropdownOpen, setCollegeDropdownOpen] = useState(false);
  const [alumniDropdownOpen, setAlumniDropdownOpen] = useState(false);
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const loadMembers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminDashboardApi.getAdminManagementMembers(activeTab);
      if (res && res.data) {
        setMembersList(Array.isArray(res.data) ? res.data : []);
      } else {
        setMembersList([]);
      }
    } catch (err) {
      console.warn('[ManageManagement] Fetch error:', err);
      setMembersList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadMembers();
  }, [loadMembers]);

  // Toggle row expand in table view
  const toggleRowExpand = (id) => {
    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return membersList.filter((m) => {
      if (activeTab !== 'All' && m.managementType !== activeTab) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = m.alumniName.toLowerCase().includes(q);
        const matchCollege = m.collegeName.toLowerCase().includes(q);
        const matchDesignation = m.designation.toLowerCase().includes(q);
        const matchBatch = (m.batchName || '').toLowerCase().includes(q);
        const matchType = m.managementType.toLowerCase().includes(q);
        const matchStatus = m.status.toLowerCase().includes(q);
        if (!matchName && !matchCollege && !matchDesignation && !matchBatch && !matchType && !matchStatus) {
          return false;
        }
      }
      return true;
    });
  }, [membersList, activeTab, searchQuery]);

  const getTabCount = (tabName) => {
    if (tabName === 'All') return membersList.length;
    return membersList.filter((m) => m.managementType === tabName).length;
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      collegeName: MANAGEMENT_COLLEGES[0],
      alumniName: '',
      batchName: '',
      designation: '',
      managementType: 'Executive Committee',
      status: 'Active',
      image: '',
      email: '',
      phone: '',
    });
    setCollegeDropdownOpen(false);
    setAlumniDropdownOpen(false);
    setTypeDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      collegeName: item.collegeName,
      alumniName: item.alumniName,
      batchName: item.batchName || '',
      designation: item.designation,
      managementType: item.managementType,
      status: item.status,
      image: item.image || '',
      email: item.email || '',
      phone: item.phone || '',
    });
    setCollegeDropdownOpen(false);
    setAlumniDropdownOpen(false);
    setTypeDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Selecting an Alumni in Add Modal
  const handleSelectAlumni = (alumni) => {
    setFormData((prev) => ({
      ...prev,
      alumniName: alumni.name,
      collegeName: alumni.college,
      batchName: alumni.batch,
      designation: prev.designation || alumni.designation,
      image: alumni.image,
    }));
    setAlumniDropdownOpen(false);
  };

  // Save Member
  const handleSave = async () => {
    if (!formData.alumniName.trim() && !editingItem) {
      Alert.alert('Validation Error', 'Alumni Name is required.');
      return;
    }
    if (!formData.designation.trim()) {
      Alert.alert('Validation Error', 'Designation is required.');
      return;
    }

    try {
      const payload = {
        designation: formData.designation.trim(),
        management_type: formData.managementType,
        status: formData.status === 'Active' ? 1 : 0,
      };

      if (editingItem) {
        const res = await adminDashboardApi.updateAdminManagementMember(editingItem.id, payload);
        if (res && res.success !== false) {
          Alert.alert('Success', 'Management member updated successfully.');
          loadMembers();
          setModalVisible(false);
        } else {
          Alert.alert('Error', res?.message || 'Failed to update member.');
        }
      } else {
        const res = await adminDashboardApi.storeAdminManagementMember(payload);
        if (res && res.success !== false) {
          Alert.alert('Success', 'New management member added.');
          loadMembers();
          setModalVisible(false);
        } else {
          Alert.alert('Error', res?.message || 'Failed to add member.');
        }
      }
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Operation failed.');
    }
  };

  // Delete Member
  const handleDelete = (item) => {
    Alert.alert(
      'Delete Member',
      `Are you sure you want to remove "${item.name || item.alumniName}" from management?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await adminDashboardApi.deleteAdminManagementMember(item.id);
              if (res && res.success !== false) {
                Alert.alert('Deleted', 'Management member removed.');
                loadMembers();
              } else {
                Alert.alert('Error', res?.message || 'Failed to remove member.');
              }
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to remove member.');
            }
          },
        },
      ]
    );
  };

  // Toggle Status
  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 0 : 1;
    try {
      await adminDashboardApi.updateAdminManagementMember(item.id, {
        designation: item.designation,
        management_type: item.management_type || item.managementType,
        status: nextStatus,
      });
      loadMembers();
    } catch (err) {
      console.warn('Status toggle error:', err);
    }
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
            <Text style={styles.headerTitle}>Manage Management</Text>
            <Text style={styles.headerSub}>Executive Committee & Alumni Office Bearers</Text>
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
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Management</Text>
            <Text style={styles.pageSubTitle}>Office bearers, council members & alumni leaders</Text>
          </View>
          <TouchableOpacity
            style={styles.primaryAddBtn}
            onPress={handleOpenAddModal}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.primaryAddBtnText}>+ Add New Management</Text>
          </TouchableOpacity>
        </View>

        
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScrollContent}
          style={styles.tabsContainer}
        >
          {TAB_TYPES.map((tab) => {
            const isActive = activeTab === tab;
            const count = getTabCount(tab);
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.85}
              >
                <Text style={[styles.tabBtnText, isActive && styles.tabBtnTextActive]}>
                  {tab} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        
        <View style={styles.controlsRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, college, designation..."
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
                styles.viewToggleBtnText,
                viewMode === 'cards' && styles.viewToggleBtnTextActive,
              ]}
            >
              Cards View
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
            onPress={() => setViewMode('table')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="list-outline"
              size={14}
              color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
            />
            <Text
              style={[
                styles.viewToggleBtnText,
                viewMode === 'table' && styles.viewToggleBtnTextActive,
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
                  <Text style={[styles.thCell, { width: 44, textAlign: 'center' }]}>+/-</Text>
                  <Text style={[styles.thCell, { width: 70, textAlign: 'center' }]}>IMAGE</Text>
                  <Text style={[styles.thCell, { width: 180 }]}>COLLEGE NAME</Text>
                  <Text style={[styles.thCell, { width: 170 }]}>ALUMNI NAME</Text>
                  <Text style={[styles.thCell, { width: 100 }]}>BATCH NAME</Text>
                  <Text style={[styles.thCell, { width: 160 }]}>DESIGNATION</Text>
                  <Text style={[styles.thCell, { width: 150 }]}>MANAGEMENT TYPE</Text>
                  <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>ACTION</Text>
                </View>

                
                {filteredMembers.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredMembers.slice(0, entriesPerPage).map((item, index) => {
                    const isExpanded = !!expandedRows[item.id];
                    return (
                      <View key={item.id}>
                        <View
                          style={[
                            styles.tableRow,
                            index % 2 === 1 && styles.tableRowEven,
                            isExpanded && styles.tableRowExpanded,
                          ]}
                        >
                          
                          <View style={[styles.tdCell, { width: 44, alignItems: 'center' }]}>
                            <TouchableOpacity
                              style={styles.expandToggleBtn}
                              onPress={() => toggleRowExpand(item.id)}
                              activeOpacity={0.7}
                            >
                              <Ionicons
                                name={isExpanded ? 'remove-circle' : 'add-circle'}
                                size={18}
                                color={isExpanded ? '#64748B' : '#0B3B82'}
                              />
                            </TouchableOpacity>
                          </View>

                          
                          <View style={[styles.tdCell, { width: 70, alignItems: 'center' }]}>
                            <Image
                              source={{ uri: item.image }}
                              style={styles.tableAvatarImg}
                              resizeMode="cover"
                            />
                          </View>

                          
                          <View style={[styles.tdCell, { width: 180 }]}>
                            <Text style={styles.tdText} numberOfLines={2}>
                              {item.collegeName}
                            </Text>
                          </View>

                          
                          <View style={[styles.tdCell, { width: 170 }]}>
                            <Text style={styles.alumniNameBold} numberOfLines={2}>
                              {item.alumniName}
                            </Text>
                          </View>

                          
                          <View style={[styles.tdCell, { width: 100 }]}>
                            <Text style={styles.tdText}>{item.batchName || '-'}</Text>
                          </View>

                          
                          <View style={[styles.tdCell, { width: 160 }]}>
                            <Text style={styles.tdText} numberOfLines={2}>
                              {item.designation}
                            </Text>
                          </View>

                          
                          <View style={[styles.tdCell, { width: 150 }]}>
                            <Text style={styles.tdText}>{item.managementType}</Text>
                          </View>

                          
                          <View
                            style={[
                              styles.tdCell,
                              {
                                width: 110,
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 10,
                              },
                            ]}
                          >
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleOpenEditModal(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="create-outline" size={17} color="#64748B" />
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleDelete(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="trash-outline" size={17} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>

                        
                        {isExpanded && (
                          <View style={styles.expandedSubRow}>
                            <View style={styles.expandedSubContent}>
                              <Text style={styles.expandedStatusLabel}>Status</Text>
                              <TouchableOpacity
                                style={[
                                  styles.statusBadge,
                                  item.status === 'Active'
                                    ? styles.statusBadgeActive
                                    : styles.statusBadgeInactive,
                                ]}
                                onPress={() => handleToggleStatus(item)}
                                activeOpacity={0.8}
                              >
                                <Text
                                  style={[
                                    styles.statusBadgeText,
                                    item.status === 'Active'
                                      ? styles.statusBadgeTextActive
                                      : styles.statusBadgeTextInactive,
                                  ]}
                                >
                                  {item.status}
                                </Text>
                              </TouchableOpacity>

                              {item.email ? (
                                <View style={styles.expandedMetaPill}>
                                  <Ionicons name="mail-outline" size={12} color="#64748B" />
                                  <Text style={styles.expandedMetaText}>{item.email}</Text>
                                </View>
                              ) : null}

                              {item.phone ? (
                                <View style={styles.expandedMetaPill}>
                                  <Ionicons name="call-outline" size={12} color="#64748B" />
                                  <Text style={styles.expandedMetaText}>{item.phone}</Text>
                                </View>
                              ) : null}
                            </View>
                          </View>
                        )}
                      </View>
                    );
                  })
                )}
              </View>
            </ScrollView>
          </View>
        ) : (
          
          <View style={styles.cardsContainer}>
            {filteredMembers.length === 0 ? (
              <View style={styles.emptyCardState}>
                <Ionicons name="people-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Management Members Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your query.</Text>
              </View>
            ) : (
              filteredMembers.slice(0, entriesPerPage).map((item) => (
                <View key={item.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.cardAvatarImg}
                      resizeMode="cover"
                    />

                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.cardNameTitle}>{item.alumniName}</Text>
                      <Text style={styles.cardDesignationText}>{item.designation}</Text>
                      <Text style={styles.cardCollegeText} numberOfLines={1}>
                        {item.collegeName}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.statusBadge,
                        item.status === 'Active'
                          ? styles.statusBadgeActive
                          : styles.statusBadgeInactive,
                      ]}
                      onPress={() => handleToggleStatus(item)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          item.status === 'Active'
                            ? styles.statusBadgeTextActive
                            : styles.statusBadgeTextInactive,
                        ]}
                      >
                        {item.status}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardBadgesRow}>
                    <View style={styles.typeBadgePill}>
                      <Ionicons name="ribbon-outline" size={12} color="#0B3B82" />
                      <Text style={styles.typeBadgePillText}>{item.managementType}</Text>
                    </View>

                    {item.batchName ? (
                      <View style={styles.batchBadgePill}>
                        <Ionicons name="school-outline" size={12} color="#64748B" />
                        <Text style={styles.batchBadgePillText}>Batch: {item.batchName}</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.cardFooterRow}>
                    <View style={styles.cardContactCol}>
                      {item.email ? (
                        <Text style={styles.cardContactText} numberOfLines={1}>
                          {item.email}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.cardFooterActions}>
                      <TouchableOpacity
                        style={styles.cardActionIconBtn}
                        onPress={() => handleOpenEditModal(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="create-outline" size={15} color="#475569" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.cardActionIconBtn}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="trash-outline" size={15} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        
        <View style={styles.paginationRow}>
          <Text style={styles.paginationText}>
            Showing {filteredMembers.length === 0 ? 0 : 1} to{' '}
            {Math.min(filteredMembers.length, entriesPerPage)} of {filteredMembers.length} entries
          </Text>
          <View style={styles.paginationControls}>
            <TouchableOpacity style={styles.pageBtnDisabled} disabled>
              <Ionicons name="chevron-back" size={13} color="#94A3B8" />
            </TouchableOpacity>
            <View style={styles.pageNumberActive}>
              <Text style={styles.pageNumberActiveText}>1</Text>
            </View>
            <TouchableOpacity style={styles.pageBtnDisabled} disabled>
              <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      
      
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>
                {editingItem ? 'Edit Management Member' : 'Add New Management'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollBody} showsVerticalScrollIndicator={false}>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>College Name *</Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => setCollegeDropdownOpen(!collegeDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectText}>{formData.collegeName}</Text>
                  <Ionicons
                    name={collegeDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {collegeDropdownOpen && (
                  <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {MANAGEMENT_COLLEGES.map((col) => (
                      <TouchableOpacity
                        key={col}
                        style={[
                          styles.dropdownMenuItem,
                          formData.collegeName === col && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => {
                          setFormData((prev) => ({ ...prev, collegeName: col }));
                          setCollegeDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            formData.collegeName === col && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {col}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Alumni Name *</Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => setAlumniDropdownOpen(!alumniDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectText}>
                    {formData.alumniName || 'Select an alumni or enter custom name'}
                  </Text>
                  <Ionicons
                    name={alumniDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {alumniDropdownOpen && (
                  <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {AVAILABLE_ALUMNI_FOR_MANAGEMENT.map((alm) => (
                      <TouchableOpacity
                        key={alm.id}
                        style={[
                          styles.dropdownMenuItem,
                          formData.alumniName === alm.name && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => handleSelectAlumni(alm)}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Image
                            source={{ uri: alm.image }}
                            style={{ width: 24, height: 24, borderRadius: 12, marginRight: 8 }}
                          />
                          <View>
                            <Text style={styles.dropdownMenuItemText}>{alm.name}</Text>
                            <Text style={{ fontSize: 11, color: '#94A3B8' }}>
                              {alm.college} • {alm.batch}
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}

                
                <TextInput
                  style={[styles.formTextInput, { marginTop: 6 }]}
                  placeholder="Or enter Alumni Name directly"
                  placeholderTextColor="#94A3B8"
                  value={formData.alumniName}
                  onChangeText={(val) => setFormData((prev) => ({ ...prev, alumniName: val }))}
                />
              </View>

              
              <View style={styles.formRowWrap}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Batch Name</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="e.g. 2013"
                    placeholderTextColor="#94A3B8"
                    value={formData.batchName}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, batchName: val }))}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Designation *</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="e.g. Assistant Professor"
                    placeholderTextColor="#94A3B8"
                    value={formData.designation}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, designation: val }))}
                  />
                </View>
              </View>

              
              <View style={styles.formRowWrap}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Management Type *</Text>
                  <TouchableOpacity
                    style={styles.formSelectBox}
                    onPress={() => setTypeDropdownOpen(!typeDropdownOpen)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectText} numberOfLines={1}>
                      {formData.managementType}
                    </Text>
                    <Ionicons
                      name={typeDropdownOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {typeDropdownOpen && (
                    <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {MANAGEMENT_TYPES.map((t) => (
                        <TouchableOpacity
                          key={t}
                          style={[
                            styles.dropdownMenuItem,
                            formData.managementType === t && styles.dropdownMenuItemActive,
                          ]}
                          onPress={() => {
                            setFormData((prev) => ({ ...prev, managementType: t }));
                            setTypeDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownMenuItemText,
                              formData.managementType === t && styles.dropdownMenuItemTextActive,
                            ]}
                          >
                            {t}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Status *</Text>
                  <TouchableOpacity
                    style={styles.formSelectBox}
                    onPress={() => setStatusDropdownOpen(!statusDropdownOpen)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectText}>{formData.status}</Text>
                    <Ionicons
                      name={statusDropdownOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {statusDropdownOpen && (
                    <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {MANAGEMENT_STATUSES.map((st) => (
                        <TouchableOpacity
                          key={st}
                          style={[
                            styles.dropdownMenuItem,
                            formData.status === st && styles.dropdownMenuItemActive,
                          ]}
                          onPress={() => {
                            setFormData((prev) => ({ ...prev, status: st }));
                            setStatusDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownMenuItemText,
                              formData.status === st && styles.dropdownMenuItemTextActive,
                            ]}
                          >
                            {st}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              </View>

              
              <View style={styles.formRowWrap}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Email</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="email@example.com"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={formData.email}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, email: val }))}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Phone</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="+91..."
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    value={formData.phone}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, phone: val }))}
                  />
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Profile Photo URL</Text>
                <TextInput
                  style={styles.formTextInput}
                  placeholder="https://images.unsplash.com/..."
                  placeholderTextColor="#94A3B8"
                  value={formData.image}
                  onChangeText={(val) => setFormData((prev) => ({ ...prev, image: val }))}
                />
              </View>
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSave}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  header: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 2,
  },
  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200,153,51,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C89933',
    gap: 4,
  },
  topBarBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FBBF24',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 36,
  },
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 10,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  pageSubTitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  primaryAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    shadowColor: '#0B3B82',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  primaryAddBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* Visit the Campus Style Tabs */
  tabsContainer: {
    marginBottom: 14,
  },
  tabsScrollContent: {
    gap: 8,
    paddingRight: 16,
  },
  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
  },

  /* Controls Row */
  controlsRow: {
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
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

  /* View Mode Toggle Bar */
  viewToggleBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 3,
    marginBottom: 14,
    alignSelf: 'flex-start',
    gap: 4,
  },
  viewToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 7,
    gap: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#E0E7FF',
  },
  viewToggleBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleBtnTextActive: {
    color: '#0B3B82',
  },

  
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tableScrollHint: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#DBEAFE',
    gap: 6,
  },
  tableScrollHintText: {
    fontSize: 11,
    color: '#1E40AF',
    fontWeight: '500',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  thCell: {
    fontSize: 11,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    paddingHorizontal: 6,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: '#FFFFFF',
  },
  tableRowEven: {
    backgroundColor: '#FAFCFF',
  },
  tableRowExpanded: {
    backgroundColor: '#F0F7FF',
  },
  tdCell: {
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  tdText: {
    fontSize: 12,
    color: '#334155',
  },
  alumniNameBold: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  expandToggleBtn: {
    padding: 2,
  },
  tableAvatarImg: {
    width: 38,
    height: 38,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
  },
  actionIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedSubRow: {
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  expandedSubContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  expandedStatusLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  expandedMetaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  expandedMetaText: {
    fontSize: 11,
    color: '#475569',
  },
  emptyTableState: {
    padding: 24,
    alignItems: 'center',
  },
  emptyTableText: {
    fontSize: 12,
    color: '#94A3B8',
  },

  /* Status Badges */
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusBadgeActive: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgeInactive: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadgeTextActive: {
    color: '#15803D',
  },
  statusBadgeTextInactive: {
    color: '#B91C1C',
  },

  
  cardsContainer: {
    gap: 12,
    marginBottom: 16,
  },
  cardItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardAvatarImg: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
  },
  cardNameTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardDesignationText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
    marginTop: 1,
  },
  cardCollegeText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  cardBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  typeBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  typeBadgePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
  },
  batchBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  batchBadgePillText: {
    fontSize: 11,
    color: '#475569',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardContactCol: {
    flex: 1,
  },
  cardContactText: {
    fontSize: 11,
    color: '#64748B',
  },
  cardFooterActions: {
    flexDirection: 'row',
    gap: 8,
  },
  cardActionIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCardState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 32,
    alignItems: 'center',
  },
  emptyCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },

  /* Pagination */
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  paginationText: {
    fontSize: 11,
    color: '#64748B',
  },
  paginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtnDisabled: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActive: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActiveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalScrollBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  formGroup: {
    marginBottom: 12,
  },
  formRowWrap: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  formCol: {
    flex: 1,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 5,
  },
  formTextInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  formSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 38,
  },
  formSelectText: {
    fontSize: 13,
    color: '#0F172A',
    flex: 1,
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginTop: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    maxHeight: 180,
  },
  dropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownMenuItemText: {
    fontSize: 12,
    color: '#334155',
  },
  dropdownMenuItemTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 10,
    backgroundColor: '#F8FAFC',
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  modalCancelBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  modalSaveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 7,
    backgroundColor: '#0B3B82',
  },
  modalSaveBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
