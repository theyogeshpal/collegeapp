import React, { useState, useMemo, useEffect } from 'react';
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
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { NOTICE_STATUS_OPTIONS } from '../../constants/noticeData';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageNoticeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [noticesList, setNoticesList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const loadNoticesData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [noticesRes, catsRes] = await Promise.allSettled([
        adminDashboardApi.getAdminNotices(),
        adminDashboardApi.getAdminNoticeCategories(),
      ]);

      if (noticesRes.status === 'fulfilled') {
        const raw = noticesRes.value?.data || noticesRes.value || [];
        setNoticesList(Array.isArray(raw) ? raw : (raw?.data || []));
      } else {
        setNoticesList([]);
      }

      if (catsRes.status === 'fulfilled') {
        const rawCats = catsRes.value?.data || catsRes.value || [];
        setCategoriesList(Array.isArray(rawCats) ? rawCats : (rawCats?.data || []));
      } else {
        setCategoriesList([]);
      }
    } catch (err) {
      console.log('Error loading notice data:', err);
      setNoticesList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNoticesData();
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Information',
    status: 'Published',
    description: '',
    image: null,
    files: [],
  });
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const filteredNotices = useMemo(() => {
    if (!searchQuery.trim()) return noticesList;
    const q = searchQuery.toLowerCase().trim();
    return noticesList.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        n.status.toLowerCase().includes(q) ||
        (n.description && n.description.toLowerCase().includes(q))
    );
  }, [noticesList, searchQuery]);

  // Image Picker
  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Gallery access is needed to select an image.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFormData((prev) => ({ ...prev, image: result.assets[0].uri }));
      }
    } catch (e) {
      Alert.alert('Error', 'Unable to pick image: ' + (e.message || ''));
    }
  };

  // Add / Attach File
  const handleAddAttachment = () => {
    Alert.alert(
      'Attach Notice Document',
      'Select a sample file format to simulate document attachment:',
      [
        {
          text: 'PDF Document (.pdf)',
          onPress: () => {
            const newFile = {
              id: `file-${Date.now()}`,
              name: `notice-document-${Date.now().toString().slice(-4)}.pdf`,
              size: '1.8 MB',
              type: 'application/pdf',
            };
            setFormData((prev) => ({ ...prev, files: [...prev.files, newFile] }));
          },
        },
        {
          text: 'Word Document (.docx)',
          onPress: () => {
            const newFile = {
              id: `file-${Date.now()}`,
              name: `official-notice-${Date.now().toString().slice(-4)}.docx`,
              size: '950 KB',
              type: 'application/docx',
            };
            setFormData((prev) => ({ ...prev, files: [...prev.files, newFile] }));
          },
        },
        {
          text: 'Excel Sheet (.xlsx)',
          onPress: () => {
            const newFile = {
              id: `file-${Date.now()}`,
              name: `schedule-list-${Date.now().toString().slice(-4)}.xlsx`,
              size: '640 KB',
              type: 'application/xlsx',
            };
            setFormData((prev) => ({ ...prev, files: [...prev.files, newFile] }));
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleRemoveFile = (fileId) => {
    setFormData((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.id !== fileId),
    }));
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      category: categoriesList[0]?.name || 'Information',
      status: 'Published',
      description: '',
      image: null,
      files: [],
    });
    setCategoryDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      category: item.category,
      status: item.status,
      description: item.description || '',
      image: item.image,
      files: item.files || [],
    });
    setCategoryDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Save
  const handleSave = async () => {
    if (!formData.title.trim()) {
      Alert.alert('Validation Error', 'Title is required.');
      return;
    }
    if (!formData.description.trim()) {
      Alert.alert('Validation Error', 'Description is required.');
      return;
    }

    try {
      const selectedCat = categoriesList.find((c) => c.name === formData.category);
      const catId = selectedCat ? selectedCat.id : 1;

      const payload = {
        title: formData.title.trim(),
        details: formData.description.trim(),
        notice_category_id: catId,
        status: formData.status === 'Published' ? 1 : 0,
      };

      if (editingItem && editingItem.id && typeof editingItem.id === 'number') {
        await adminDashboardApi.updateAdminNotice(editingItem.id, payload);
        Alert.alert('Success', 'Notice updated successfully.');
      } else {
        await adminDashboardApi.storeAdminNotice(payload);
        Alert.alert('Success', 'New notice created successfully.');
      }

      setModalVisible(false);
      loadNoticesData();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to save notice');
    }
  };

  // Delete
  const handleDelete = (item) => {
    Alert.alert(
      'Delete Notice',
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (item.id && typeof item.id === 'number') {
                await adminDashboardApi.deleteAdminNotice(item.id);
                Alert.alert('Deleted', 'Notice removed successfully.');
                loadNoticesData();
              } else {
                setNoticesList((prev) => prev.filter((n) => n.id !== item.id));
              }
            } catch (err) {
              Alert.alert('Error', err?.message || 'Failed to delete notice');
            }
          },
        },
      ]
    );
  };

  // Status Toggle
  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Published' ? 'Draft' : 'Published';
    try {
      if (item.id && typeof item.id === 'number') {
        await adminDashboardApi.updateAdminNotice(item.id, {
          title: item.title,
          details: item.details || item.description || '',
          notice_category_id: item.category_id || 1,
          status: nextStatus === 'Published' ? 1 : 0,
        });
        loadNoticesData();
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
            <Text style={styles.headerTitle}>Manage Notice</Text>
            <Text style={styles.headerSub}>Campus Announcements & Categories</Text>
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
          <RefreshControl refreshing={refreshing} onRefresh={() => loadNoticesData(true)} tintColor="#0B3B82" />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Notice</Text>
            <Text style={styles.pageSubTitle}>Publish and manage official campus notices</Text>
          </View>
          <TouchableOpacity
            style={styles.primaryAddBtn}
            onPress={handleOpenAddModal}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.primaryAddBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="megaphone" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Notices ({noticesList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-notice-categories')}
            activeOpacity={0.8}
          >
            <Ionicons name="folder-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Categories ({categoriesList.length})
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.controlsRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search notice by title, category..."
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
                  <Text style={[styles.thCell, { width: 75 }]}>IMAGE</Text>
                  <Text style={[styles.thCell, { width: 260 }]}>TITLE</Text>
                  <Text style={[styles.thCell, { width: 140 }]}>CATEGORY</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>STATUS</Text>
                  <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>ACTION</Text>
                </View>

                
                {filteredNotices.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredNotices.slice(0, entriesPerPage).map((notice, index) => (
                    <View
                      key={notice.id}
                      style={[styles.tableRow, index % 2 === 1 && styles.tableRowEven]}
                    >
                      
                      <View style={[styles.tdCell, { width: 75 }]}>
                        <TouchableOpacity
                          style={styles.imageThumbBox}
                          onPress={() => {
                            setSelectedNotice(notice);
                            setDetailModalVisible(true);
                          }}
                          activeOpacity={0.8}
                        >
                          {notice.image ? (
                            <Image source={{ uri: notice.image }} style={styles.imageThumb} />
                          ) : (
                            <Ionicons name="image-outline" size={20} color="#94A3B8" />
                          )}
                        </TouchableOpacity>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 260 }]}>
                        <TouchableOpacity
                          onPress={() => {
                            setSelectedNotice(notice);
                            setDetailModalVisible(true);
                          }}
                        >
                          <Text style={styles.noticeTitleTableText} numberOfLines={2}>
                            {notice.title}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 140 }]}>
                        <View style={styles.categoryPill}>
                          <Text style={styles.categoryPillText}>{notice.category}</Text>
                        </View>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <TouchableOpacity
                          style={[
                            styles.statusBadge,
                            notice.status === 'Published'
                              ? styles.statusBadgePublished
                              : styles.statusBadgeDraft,
                          ]}
                          onPress={() => handleToggleStatus(notice)}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.statusBadgeText,
                              notice.status === 'Published'
                                ? styles.statusBadgeTextPublished
                                : styles.statusBadgeTextDraft,
                            ]}
                          >
                            {notice.status}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      
                      <View
                        style={[
                          styles.tdCell,
                          {
                            width: 110,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => {
                            setSelectedNotice(notice);
                            setDetailModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye-outline" size={15} color="#0B3B82" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenEditModal(notice)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={15} color="#475569" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleDelete(notice)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="trash-outline" size={15} color="#EF4444" />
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
            {filteredNotices.length === 0 ? (
              <View style={styles.emptyCardState}>
                <Ionicons name="megaphone-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Notices Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your search criteria.</Text>
              </View>
            ) : (
              filteredNotices.slice(0, entriesPerPage).map((notice) => (
                <View key={notice.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <TouchableOpacity
                      style={styles.cardThumbBox}
                      onPress={() => {
                        setSelectedNotice(notice);
                        setDetailModalVisible(true);
                      }}
                      activeOpacity={0.8}
                    >
                      {notice.image ? (
                        <Image source={{ uri: notice.image }} style={styles.cardThumbImage} />
                      ) : (
                        <Ionicons name="image-outline" size={24} color="#94A3B8" />
                      )}
                    </TouchableOpacity>

                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.cardTitleText} numberOfLines={2}>
                        {notice.title}
                      </Text>
                      <View style={styles.cardMetaRow}>
                        <View style={styles.categoryPillSmall}>
                          <Text style={styles.categoryPillSmallText}>{notice.category}</Text>
                        </View>
                        <TouchableOpacity
                          style={[
                            styles.statusBadgeSmall,
                            notice.status === 'Published'
                              ? styles.statusBadgePublished
                              : styles.statusBadgeDraft,
                          ]}
                          onPress={() => handleToggleStatus(notice)}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.statusBadgeTextSmall,
                              notice.status === 'Published'
                                ? styles.statusBadgeTextPublished
                                : styles.statusBadgeTextDraft,
                            ]}
                          >
                            {notice.status}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>

                  {notice.description ? (
                    <Text style={styles.cardDescriptionText} numberOfLines={3}>
                      {notice.description}
                    </Text>
                  ) : null}

                  {notice.files && notice.files.length > 0 && (
                    <View style={styles.cardFilesPreviewRow}>
                      <Ionicons name="attach" size={13} color="#0B3B82" />
                      <Text style={styles.cardFilesPreviewText}>
                        {notice.files.length} attached document{notice.files.length > 1 ? 's' : ''}
                      </Text>
                    </View>
                  )}

                  <View style={styles.cardFooterRow}>
                    <TouchableOpacity
                      style={styles.cardFooterViewBtn}
                      onPress={() => {
                        setSelectedNotice(notice);
                        setDetailModalVisible(true);
                      }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="eye-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.cardFooterViewBtnText}>View Notice</Text>
                    </TouchableOpacity>

                    <View style={styles.cardFooterActions}>
                      <TouchableOpacity
                        style={styles.cardActionIconBtn}
                        onPress={() => handleOpenEditModal(notice)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="create-outline" size={15} color="#475569" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.cardActionIconBtn}
                        onPress={() => handleDelete(notice)}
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
            Showing {filteredNotices.length === 0 ? 0 : 1} to{' '}
            {Math.min(filteredNotices.length, entriesPerPage)} of {filteredNotices.length} entries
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
                {editingItem ? 'Edit Notice' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={{ maxHeight: SCREEN_WIDTH * 1.3 }}
              contentContainerStyle={styles.modalBody}
              showsVerticalScrollIndicator={false}
            >
              
              <View style={styles.formRowWrap}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Title *</Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="Title"
                    placeholderTextColor="#94A3B8"
                    value={formData.title}
                    onChangeText={(t) => setFormData((prev) => ({ ...prev, title: t }))}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Category *</Text>
                  <TouchableOpacity
                    style={styles.formSelectBox}
                    onPress={() => {
                      setCategoryDropdownOpen(!categoryDropdownOpen);
                      setStatusDropdownOpen(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectText}>{formData.category}</Text>
                    <Ionicons
                      name={categoryDropdownOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {categoryDropdownOpen && (
                    <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {categoriesList.map((cat) => (
                        <TouchableOpacity
                          key={cat.id}
                          style={[
                            styles.dropdownMenuItem,
                            formData.category === cat.name && styles.dropdownMenuItemActive,
                          ]}
                          onPress={() => {
                            setFormData((prev) => ({ ...prev, category: cat.name }));
                            setCategoryDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownMenuText,
                              formData.category === cat.name && { color: '#0B3B82', fontWeight: '700' },
                            ]}
                          >
                            {cat.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              </View>

              
              <View style={{ marginTop: 14 }}>
                <Text style={styles.formLabel}>Status *</Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => {
                    setStatusDropdownOpen(!statusDropdownOpen);
                    setCategoryDropdownOpen(false);
                  }}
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
                    {NOTICE_STATUS_OPTIONS.map((st) => (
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
                            styles.dropdownMenuText,
                            formData.status === st && { color: '#0B3B82', fontWeight: '700' },
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              
              <View style={{ marginTop: 14 }}>
                <Text style={styles.formLabel}>Description *</Text>
                
                <View style={styles.editorToolbar}>
                  <TouchableOpacity style={styles.editorToolBtn}>
                    <Text style={styles.editorToolBtnTextBold}>B</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.editorToolBtn}>
                    <Text style={styles.editorToolBtnTextItalic}>I</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.editorToolBtn}>
                    <Text style={styles.editorToolBtnTextUnderline}>U</Text>
                  </TouchableOpacity>
                  <View style={styles.editorToolDivider} />
                  <TouchableOpacity style={styles.editorToolBtn}>
                    <Ionicons name="list-outline" size={15} color="#475569" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.editorToolBtn}>
                    <Ionicons name="reorder-three-outline" size={16} color="#475569" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.editorToolBtn}>
                    <Ionicons name="chatbox-ellipses-outline" size={14} color="#475569" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.editorToolBtn}>
                    <Ionicons name="link-outline" size={15} color="#475569" />
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={styles.editorTextArea}
                  placeholder="Write description..."
                  placeholderTextColor="#94A3B8"
                  value={formData.description}
                  onChangeText={(d) => setFormData((prev) => ({ ...prev, description: d }))}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              
              <View style={{ marginTop: 14 }}>
                <Text style={styles.formLabel}>Upload Image (jpg,jpeg,png)</Text>
                <TouchableOpacity
                  style={styles.uploadDropzone}
                  onPress={handlePickImage}
                  activeOpacity={0.7}
                >
                  {formData.image ? (
                    <View style={styles.uploadedPreviewBox}>
                      <Image source={{ uri: formData.image }} style={styles.uploadedThumb} />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.uploadedFileTitle}>Cover Image Selected</Text>
                        <Text style={styles.changeFileText}>Tap to change image</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => setFormData((prev) => ({ ...prev, image: null }))}
                        style={styles.removeFileBtn}
                      >
                        <Ionicons name="close-circle" size={20} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.dropzonePlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={36} color="#0B3B82" />
                      <Text style={styles.dropzoneText}>Drag & drop files here</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              
              <View style={{ marginTop: 14 }}>
                <Text style={styles.formLabel}>Upload Files (pdf,doc,docx,xls,xlsx)</Text>
                <TouchableOpacity
                  style={styles.uploadDropzone}
                  onPress={handleAddAttachment}
                  activeOpacity={0.7}
                >
                  <View style={styles.dropzonePlaceholder}>
                    <Ionicons name="cloud-upload-outline" size={36} color="#0B3B82" />
                    <Text style={styles.dropzoneText}>Drag & drop files here</Text>
                  </View>
                </TouchableOpacity>

                
                {formData.files && formData.files.length > 0 && (
                  <View style={styles.attachedFilesList}>
                    {formData.files.map((file) => (
                      <View key={file.id} style={styles.attachedFileItem}>
                        <Ionicons name="document-text" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.attachedFileName} numberOfLines={1}>
                            {file.name}
                          </Text>
                          <Text style={styles.attachedFileSize}>{file.size}</Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => handleRemoveFile(file.id)}
                          style={styles.removeAttachmentBtn}
                        >
                          <Ionicons name="close" size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.savePrimaryBtn}
                onPress={handleSave}
                activeOpacity={0.85}
              >
                <Text style={styles.savePrimaryBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={detailModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDetailModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            {selectedNotice && (
              <>
                <View style={styles.modalHeaderRow}>
                  <Text style={styles.modalHeaderTitle} numberOfLines={1}>
                    Notice Details
                  </Text>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setDetailModalVisible(false)}
                  >
                    <Ionicons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={{ maxHeight: SCREEN_WIDTH * 1.3 }}
                  contentContainerStyle={styles.modalBody}
                  showsVerticalScrollIndicator={false}
                >
                  {selectedNotice.image && (
                    <Image
                      source={{ uri: selectedNotice.image }}
                      style={styles.detailCoverImage}
                      resizeMode="cover"
                    />
                  )}

                  <Text style={styles.detailNoticeTitle}>{selectedNotice.title}</Text>

                  <View style={styles.detailMetaRow}>
                    <View style={styles.categoryPill}>
                      <Text style={styles.categoryPillText}>{selectedNotice.category}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        selectedNotice.status === 'Published'
                          ? styles.statusBadgePublished
                          : styles.statusBadgeDraft,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          selectedNotice.status === 'Published'
                            ? styles.statusBadgeTextPublished
                            : styles.statusBadgeTextDraft,
                        ]}
                      >
                        {selectedNotice.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.detailSectionLabel}>Description</Text>
                  <Text style={styles.detailDescriptionText}>{selectedNotice.description}</Text>

                  {selectedNotice.files && selectedNotice.files.length > 0 && (
                    <View style={{ marginTop: 16 }}>
                      <Text style={styles.detailSectionLabel}>Attached Documents</Text>
                      {selectedNotice.files.map((file) => (
                        <View key={file.id} style={styles.detailFileRow}>
                          <Ionicons name="document-attach" size={18} color="#0B3B82" />
                          <View style={{ flex: 1, marginLeft: 8 }}>
                            <Text style={styles.detailFileName}>{file.name}</Text>
                            <Text style={styles.detailFileSize}>{file.size}</Text>
                          </View>
                          <TouchableOpacity
                            style={styles.downloadIconBtn}
                            onPress={() => Alert.alert('Download', `Downloading ${file.name}...`)}
                          >
                            <Ionicons name="download-outline" size={16} color="#0B3B82" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </ScrollView>

                <View style={styles.modalFooterRow}>
                  <TouchableOpacity
                    style={styles.modalCloseFooterBtn}
                    onPress={() => setDetailModalVisible(false)}
                  >
                    <Text style={styles.modalCloseFooterBtnText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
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

  // Academic Header
  header: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
  },

  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  topBarBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },

  // Main Scroll
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // Page Header Row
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
  pageSubTitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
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

  primaryAddBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  primaryAddBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 0,
  },

  // View Mode Toggle (Cards vs Table)
  viewToggleBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 2,
    marginBottom: 14,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 6,
    gap: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#F1F5F9',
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

  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    marginBottom: 16,
  },
  tableScrollHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  tableScrollHintText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1.5,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  thCell: {
    fontSize: 11,
    fontWeight: '800',
    color: '#071D3F',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tableRowEven: {
    backgroundColor: '#FBFDFF',
  },
  tdCell: {
    justifyContent: 'center',
    paddingRight: 8,
  },
  imageThumbBox: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  imageThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noticeTitleTableText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  categoryPill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E40AF',
  },
  emptyTableState: {
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    width: 600,
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
  },

  // Status Badges
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusBadgePublished: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  statusBadgeDraft: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadgeTextPublished: {
    color: '#166534',
  },
  statusBadgeTextDraft: {
    color: '#B45309',
  },

  // Action Icon Buttons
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
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardThumbBox: {
    width: 58,
    height: 58,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardThumbImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryPillSmall: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryPillSmallText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1E40AF',
  },
  statusBadgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusBadgeTextSmall: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardDescriptionText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
    marginTop: 10,
  },
  cardFilesPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardFilesPreviewText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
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
  cardFooterViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardFooterViewBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  cardFooterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardActionIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },

  // Pagination
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  paginationText: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pageBtnDisabled: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNumberActive: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNumberActiveText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    padding: 20,
  },
  formRowWrap: {
    gap: 12,
  },
  formCol: {
    flex: 1,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  formTextInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  formSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  formSelectText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    marginTop: 4,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownMenuText: {
    fontSize: 13,
    color: '#334155',
  },

  // Rich Text Editor Simulation
  editorToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderBottomWidth: 0,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  editorToolBtn: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 4,
  },
  editorToolBtnTextBold: {
    fontSize: 13,
    fontWeight: '900',
    color: '#334155',
  },
  editorToolBtnTextItalic: {
    fontSize: 13,
    fontStyle: 'italic',
    fontWeight: '700',
    color: '#334155',
  },
  editorToolBtnTextUnderline: {
    fontSize: 13,
    textDecorationLine: 'underline',
    fontWeight: '700',
    color: '#334155',
  },
  editorToolDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 4,
  },
  editorTextArea: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
    minHeight: 110,
  },

  // Dropzone
  uploadDropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#93C5FD',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzonePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzoneText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginTop: 6,
  },
  uploadedPreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  uploadedThumb: {
    width: 50,
    height: 50,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
  },
  uploadedFileTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  changeFileText: {
    fontSize: 11,
    color: '#0B3B82',
    marginTop: 2,
  },
  removeFileBtn: {
    padding: 6,
  },

  // Attached files
  attachedFilesList: {
    marginTop: 8,
    gap: 6,
  },
  attachedFileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  attachedFileName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
  },
  attachedFileSize: {
    fontSize: 10,
    color: '#64748B',
  },
  removeAttachmentBtn: {
    padding: 4,
  },

  // Modal Footer
  modalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  savePrimaryBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 22,
    paddingVertical: 9,
    borderRadius: 8,
  },
  savePrimaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Detail Modal Specific
  detailCoverImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 14,
  },
  detailNoticeTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  detailSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  detailDescriptionText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
  },
  detailFileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 6,
  },
  detailFileName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
  },
  detailFileSize: {
    fontSize: 10,
    color: '#64748B',
  },
  downloadIconBtn: {
    padding: 6,
  },
  modalCloseFooterBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },
  modalCloseFooterBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
});
