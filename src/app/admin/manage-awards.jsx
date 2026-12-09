import React, { useState, useMemo, useEffect } from 'react';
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
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  AWARD_CATEGORIES,
  AWARD_BATCHES,
  AWARD_STATUSES,
} from '../../constants/awardData';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TAB_TYPES = [
  'All',
  ...AWARD_CATEGORIES,
];

export default function ManageAwardsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [awardsList, setAwardsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(25);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const loadAwards = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await adminDashboardApi.getAdminAwards();
      const raw = res?.data || res || [];
      const list = Array.isArray(raw) ? raw : (raw?.data || []);
      setAwardsList(list.map((a, idx) => ({
        id: a.id || `awd-${idx}`,
        name: a.name || '',
        designation: a.designation || '',
        title: a.title || 'Excellence Award',
        description: a.description || '',
        batchName: a.batch_name || '2025',
        categoryName: a.title || 'Alumni Recognition Award',
        status: a.status || (a.raw_status === 1 ? 'Active' : 'Deactivate'),
        raw_status: a.raw_status != null ? a.raw_status : 1,
        image: a.badge_url || null,
        slug: a.slug || '',
      })));
    } catch (err) {
      console.log('Error loading awards:', err);
      setAwardsList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAwards();
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    designation: '',
    title: '',
    description: '',
    batchName: '2025',
    categoryName: 'Alumni Recognition Award',
    status: 'Active',
    image: '',
  });

  // Dropdowns inside modal
  const [batchDropdownOpen, setBatchDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  // Filter Awards
  const filteredList = useMemo(() => {
    return awardsList.filter((item) => {
      if (activeTab !== 'All' && item.categoryName !== activeTab) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = item.name.toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        const matchTitle = (item.title || '').toLowerCase().includes(q);
        const matchDesig = (item.designation || '').toLowerCase().includes(q);
        const matchCat = item.categoryName.toLowerCase().includes(q);
        const matchBatch = (item.batchName || '').toLowerCase().includes(q);
        const matchStatus = item.status.toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchTitle && !matchDesig && !matchCat && !matchBatch && !matchStatus) {
          return false;
        }
      }
      return true;
    });
  }, [awardsList, activeTab, searchQuery]);

  const getTabCount = (tabName) => {
    if (tabName === 'All') return awardsList.length;
    return awardsList.filter((item) => item.categoryName === tabName).length;
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      designation: '',
      title: '',
      description: '',
      batchName: '2025',
      categoryName: 'Alumni Recognition Award',
      status: 'Active',
      image: '',
    });
    setBatchDropdownOpen(false);
    setCategoryDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      designation: item.designation || '',
      title: item.title || '',
      description: item.description || '',
      batchName: item.batchName || '2025',
      categoryName: item.categoryName,
      status: item.status,
      image: item.image || '',
    });
    setBatchDropdownOpen(false);
    setCategoryDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Pick Image for Modal
  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Permission to access gallery is required to upload photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFormData((prev) => ({ ...prev, image: result.assets[0].uri }));
      }
    } catch {
      Alert.alert('Error', 'Could not open image picker.');
    }
  };

  // Save Award
  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Name is required.');
      return;
    }
    if (!formData.designation.trim()) {
      Alert.alert('Validation Error', 'Designation is required.');
      return;
    }
    if (!formData.description.trim()) {
      Alert.alert('Validation Error', 'Description is required.');
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        designation: formData.designation.trim(),
        title: formData.title.trim() || formData.categoryName || 'Excellence Award',
        description: formData.description.trim(),
        status: formData.status === 'Active' ? 1 : 0,
      };

      if (editingItem && editingItem.id && typeof editingItem.id === 'number') {
        await adminDashboardApi.updateAdminAward(editingItem.id, payload);
        Alert.alert('Success', 'Alumni Award updated successfully.');
      } else {
        await adminDashboardApi.storeAdminAward(payload);
        Alert.alert('Success', 'Alumni Award added successfully.');
      }

      setModalVisible(false);
      loadAwards();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to save award');
    }
  };

  // Delete Item
  const handleDelete = (item) => {
    Alert.alert(
      'Delete Award',
      `Are you sure you want to remove the award for "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (item.id && typeof item.id === 'number') {
                await adminDashboardApi.deleteAdminAward(item.id);
                Alert.alert('Deleted', 'Alumni Award removed.');
                loadAwards();
              } else {
                setAwardsList((prev) => prev.filter((i) => i.id !== item.id));
              }
            } catch (err) {
              Alert.alert('Error', err?.message || 'Failed to delete award');
            }
          },
        },
      ]
    );
  };

  // Toggle Status
  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 'Deactivate' : 'Active';
    try {
      if (item.id && typeof item.id === 'number') {
        await adminDashboardApi.updateAdminAward(item.id, {
          name: item.name,
          designation: item.designation,
          title: item.title,
          description: item.description,
          status: nextStatus === 'Active' ? 1 : 0,
        });
        loadAwards();
      }
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update status');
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
            <Text style={styles.headerTitle}>Manage Awards</Text>
            <Text style={styles.headerSub}>Honoring Excellence & Notable Distinctions</Text>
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
          <RefreshControl refreshing={refreshing} onRefresh={() => loadAwards(true)} tintColor="#0B3B82" />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Awards Alumni</Text>
            <Text style={styles.pageSubTitle}>Recognizing contributions, start-ups & research</Text>
          </View>
          <TouchableOpacity
            style={styles.primaryAddBtn}
            onPress={handleOpenAddModal}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.primaryAddBtnText}>+ Add New Awards</Text>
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
              placeholder="Search by name, category, title, designation..."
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
                  <Text style={[styles.thCell, { width: 70, textAlign: 'center' }]}>IMAGE</Text>
                  <Text style={[styles.thCell, { width: 95 }]}>BATCH NAME</Text>
                  <Text style={[styles.thCell, { width: 180 }]}>CATEGORY NAME</Text>
                  <Text style={[styles.thCell, { width: 150 }]}>NAME</Text>
                  <Text style={[styles.thCell, { width: 150 }]}>DESIGNATION</Text>
                  <Text style={[styles.thCell, { width: 170 }]}>TITLE</Text>
                  <Text style={[styles.thCell, { width: 280 }]}>DESCRIPTION</Text>
                  <Text style={[styles.thCell, { width: 95 }]}>STATUS</Text>
                  <Text style={[styles.thCell, { width: 95, textAlign: 'center' }]}>ACTION</Text>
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
                      
                      <View style={[styles.tdCell, { width: 70, alignItems: 'center' }]}>
                        <Image
                          source={{ uri: item.image }}
                          style={styles.tableAvatarImg}
                          resizeMode="cover"
                        />
                      </View>

                      
                      <View style={[styles.tdCell, { width: 95 }]}>
                        <Text style={styles.tdText}>{item.batchName}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 180 }]}>
                        <Text style={styles.categoryNameText} numberOfLines={2}>
                          {item.categoryName}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 150 }]}>
                        <Text style={styles.nameBoldText} numberOfLines={2}>
                          {item.name}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 150 }]}>
                        <Text style={styles.tdText} numberOfLines={2}>
                          {item.designation}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 170 }]}>
                        <Text style={styles.tdText} numberOfLines={2}>
                          {item.title || '-'}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 280 }]}>
                        <Text style={styles.tdText} numberOfLines={3}>
                          {item.description}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 95 }]}>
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

                      
                      <View
                        style={[
                          styles.tdCell,
                          {
                            width: 95,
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
                  ))
                )}
              </View>
            </ScrollView>
          </View>
        ) : (
          
          <View style={styles.cardsContainer}>
            {filteredList.length === 0 ? (
              <View style={styles.emptyCardState}>
                <Ionicons name="trophy-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Awards Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your query.</Text>
              </View>
            ) : (
              filteredList.slice(0, entriesPerPage).map((item) => (
                <View key={item.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.cardAvatarImg}
                      resizeMode="cover"
                    />

                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.cardNameTitle}>{item.name}</Text>
                      <Text style={styles.cardDesignationText}>{item.designation}</Text>
                      <View style={styles.cardPillsRow}>
                        <View style={styles.catBadgePill}>
                          <Ionicons name="trophy" size={11} color="#C89933" />
                          <Text style={styles.catBadgePillText}>{item.categoryName}</Text>
                        </View>
                        <View style={styles.batchBadgePill}>
                          <Ionicons name="school-outline" size={11} color="#64748B" />
                          <Text style={styles.batchBadgePillText}>Batch: {item.batchName}</Text>
                        </View>
                      </View>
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

                  {item.title ? (
                    <Text style={styles.cardTitleText} numberOfLines={2}>
                      "{item.title}"
                    </Text>
                  ) : null}

                  <Text style={styles.cardDescriptionText} numberOfLines={3}>
                    {item.description}
                  </Text>

                  <View style={styles.cardFooterRow}>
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
            Showing {filteredList.length === 0 ? 0 : 1} to{' '}
            {Math.min(filteredList.length, entriesPerPage)} of {filteredList.length} entries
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
                {editingItem ? 'Edit Award' : 'Add New'}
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
              
              <View style={styles.formRowWrap}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Name *</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="Alumni Name"
                    placeholderTextColor="#94A3B8"
                    value={formData.name}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, name: val }))}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Designation *</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="e.g. Assistant professor"
                    placeholderTextColor="#94A3B8"
                    value={formData.designation}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, designation: val }))}
                  />
                </View>
              </View>

              
              <View style={styles.formRowWrap}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Title *</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="e.g. Founder of Garden Galaxy"
                    placeholderTextColor="#94A3B8"
                    value={formData.title}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, title: val }))}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Description *</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="Award details / Organization"
                    placeholderTextColor="#94A3B8"
                    value={formData.description}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, description: val }))}
                  />
                </View>
              </View>

              
              <View style={styles.formRowWrap}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Batch *</Text>
                  <TouchableOpacity
                    style={styles.formSelectBox}
                    onPress={() => setBatchDropdownOpen(!batchDropdownOpen)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectText}>{formData.batchName}</Text>
                    <Ionicons
                      name={batchDropdownOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {batchDropdownOpen && (
                    <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {AWARD_BATCHES.map((b) => (
                        <TouchableOpacity
                          key={b}
                          style={[
                            styles.dropdownMenuItem,
                            formData.batchName === b && styles.dropdownMenuItemActive,
                          ]}
                          onPress={() => {
                            setFormData((prev) => ({ ...prev, batchName: b }));
                            setBatchDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownMenuItemText,
                              formData.batchName === b && styles.dropdownMenuItemTextActive,
                            ]}
                          >
                            {b}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Category *</Text>
                  <TouchableOpacity
                    style={styles.formSelectBox}
                    onPress={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectText} numberOfLines={1}>
                      {formData.categoryName}
                    </Text>
                    <Ionicons
                      name={categoryDropdownOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {categoryDropdownOpen && (
                    <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {AWARD_CATEGORIES.map((cat) => (
                        <TouchableOpacity
                          key={cat}
                          style={[
                            styles.dropdownMenuItem,
                            formData.categoryName === cat && styles.dropdownMenuItemActive,
                          ]}
                          onPress={() => {
                            setFormData((prev) => ({ ...prev, categoryName: cat }));
                            setCategoryDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownMenuItemText,
                              formData.categoryName === cat && styles.dropdownMenuItemTextActive,
                            ]}
                          >
                            {cat}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              </View>

              
              <View style={[styles.formRowWrap, { maxWidth: '50%' }]}>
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
                      {AWARD_STATUSES.map((st) => (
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

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Upload Image (jpg,jpeg,png) *</Text>
                <TouchableOpacity
                  style={styles.uploadDropZone}
                  onPress={handlePickImage}
                  activeOpacity={0.8}
                >
                  {formData.image ? (
                    <View style={styles.uploadPreviewContainer}>
                      <Image
                        source={{ uri: formData.image }}
                        style={styles.uploadPreviewImg}
                        resizeMode="cover"
                      />
                      <Text style={styles.changePhotoText}>Tap to change photo</Text>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholderCol}>
                      <View style={styles.uploadCloudIconBox}>
                        <Ionicons name="cloud-upload" size={32} color="#64748B" />
                      </View>
                      <Text style={styles.uploadPlaceholderText}>Drag & drop files here</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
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
  tdCell: {
    paddingHorizontal: 6,
    justifyContent: 'center',
  },
  tdText: {
    fontSize: 12,
    color: '#334155',
  },
  nameBoldText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  categoryNameText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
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
    width: 46,
    height: 46,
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
    color: '#0B3B82',
    fontWeight: '600',
    marginTop: 1,
  },
  cardPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  catBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    gap: 3,
  },
  catBadgePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
  },
  batchBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    gap: 3,
  },
  batchBadgePillText: {
    fontSize: 10,
    color: '#475569',
  },
  cardTitleText: {
    fontSize: 12,
    fontStyle: 'italic',
    fontWeight: '600',
    color: '#071D3F',
    marginTop: 8,
  },
  cardDescriptionText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
    marginTop: 6,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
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
    maxWidth: 540,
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
    paddingHorizontal: 18,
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
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  formGroup: {
    marginBottom: 12,
  },
  formRowWrap: {
    flexDirection: 'row',
    gap: 12,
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
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  formSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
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

  
  uploadDropZone: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 110,
  },
  uploadPlaceholderCol: {
    alignItems: 'center',
  },
  uploadCloudIconBox: {
    marginBottom: 6,
  },
  uploadPlaceholderText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  uploadPreviewContainer: {
    alignItems: 'center',
  },
  uploadPreviewImg: {
    width: 72,
    height: 72,
    borderRadius: 8,
    marginBottom: 6,
  },
  changePhotoText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },

  modalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  modalSaveBtn: {
    paddingHorizontal: 24,
    paddingVertical: 9,
    borderRadius: 7,
    backgroundColor: '#0B3B82',
  },
  modalSaveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
