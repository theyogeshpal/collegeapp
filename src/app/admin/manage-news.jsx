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
import { NEWS_STATUS_OPTIONS } from '../../constants/manageNewsData';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageNewsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [articlesList, setArticlesList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [tagsList, setTagsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const loadNewsData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [newsRes, catsRes, tagsRes] = await Promise.allSettled([
        adminDashboardApi.getAdminNews(),
        adminDashboardApi.getAdminNewsCategories(),
        adminDashboardApi.getAdminNewsTags(),
      ]);

      if (newsRes.status === 'fulfilled') {
        const raw = newsRes.value?.data || newsRes.value || [];
        setArticlesList(Array.isArray(raw) ? raw : (raw?.data || []));
      } else {
        setArticlesList([]);
      }

      if (catsRes.status === 'fulfilled') {
        const rawCats = catsRes.value?.data || catsRes.value || [];
        setCategoriesList(Array.isArray(rawCats) ? rawCats : (rawCats?.data || []));
      } else {
        setCategoriesList([]);
      }

      if (tagsRes.status === 'fulfilled') {
        const rawTags = tagsRes.value?.data || tagsRes.value || [];
        setTagsList(Array.isArray(rawTags) ? rawTags : (rawTags?.data || []));
      } else {
        setTagsList([]);
      }
    } catch (err) {
      console.log('Error loading news data:', err);
      setArticlesList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNewsData();
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Research and Innovation',
    status: 'Published',
    description: '',
    image: null,
  });
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  // Filter articles by search
  const filteredArticles = useMemo(() => {
    if (!searchQuery.trim()) return articlesList;
    const q = searchQuery.toLowerCase().trim();
    return articlesList.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q) ||
        a.status.toLowerCase().includes(q) ||
        (a.description && a.description.toLowerCase().includes(q))
    );
  }, [articlesList, searchQuery]);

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

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      category: categoriesList[0]?.name || 'Research and Innovation',
      status: 'Published',
      description: '',
      image: null,
    });
    setCategoryDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      category: item.category,
      status: item.status,
      description: item.description,
      image: item.image,
    });
    setCategoryDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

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
        news_category_id: catId,
        status: formData.status === 'Published' ? 1 : 0,
      };

      if (editingItem && editingItem.id && typeof editingItem.id === 'number') {
        await adminDashboardApi.updateAdminNews(editingItem.id, payload);
        Alert.alert('Success', 'News article updated successfully.');
      } else {
        await adminDashboardApi.storeAdminNews(payload);
        Alert.alert('Success', 'New article published successfully.');
      }

      setModalVisible(false);
      loadNewsData();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to save news article');
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete News',
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (item.id && typeof item.id === 'number') {
                await adminDashboardApi.deleteAdminNews(item.id);
                Alert.alert('Deleted', 'News article deleted successfully.');
                loadNewsData();
              } else {
                setArticlesList((prev) => prev.filter((a) => a.id !== item.id));
              }
            } catch (err) {
              Alert.alert('Error', err?.message || 'Failed to delete news article');
            }
          },
        },
      ]
    );
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Published' ? 'Draft' : 'Published';
    try {
      if (item.id && typeof item.id === 'number') {
        await adminDashboardApi.updateAdminNews(item.id, {
          title: item.title,
          details: item.details || item.description || '',
          news_category_id: item.category_id || 1,
          status: nextStatus === 'Published' ? 1 : 0,
        });
        loadNewsData();
      }
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update status');
    }
  };

  const handleViewDetails = (item) => {
    router.push({
      pathname: '/admin/news-details',
      params: { id: item.id },
    });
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
            <Text style={styles.headerTitle}>Manage News</Text>
            <Text style={styles.headerSub}>Articles, Categories & Tags</Text>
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
          <RefreshControl refreshing={refreshing} onRefresh={() => loadNewsData(true)} tintColor="#0B3B82" />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>News</Text>
            <Text style={styles.pageSubTitle}>Manage institutional news and press releases</Text>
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
            <Ionicons name="newspaper" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Articles ({articlesList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-news-categories')}
            activeOpacity={0.8}
          >
            <Ionicons name="folder-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Categories ({categoriesList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-news-tags')}
            activeOpacity={0.8}
          >
            <Ionicons name="pricetags-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Tags ({tagsList.length})
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.controlsRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search news by title, category, author..."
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
                  <Text style={[styles.thCell, { width: 280 }]}>TITLE</Text>
                  <Text style={[styles.thCell, { width: 170 }]}>CATEGORY</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>STATUS</Text>
                  <Text style={[styles.thCell, { width: 150 }]}>NAME</Text>
                  <Text style={[styles.thCell, { width: 120, textAlign: 'center' }]}>ACTION</Text>
                </View>

                
                {filteredArticles.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredArticles.slice(0, entriesPerPage).map((item, index) => (
                    <View
                      key={item.id}
                      style={[styles.tableRow, index % 2 === 1 && styles.tableRowEven]}
                    >
                      
                      <View style={[styles.tdCell, { width: 75 }]}>
                        <TouchableOpacity
                          style={styles.imageThumbBox}
                          onPress={() => handleViewDetails(item)}
                          activeOpacity={0.8}
                        >
                          {item.image ? (
                            <Image source={{ uri: item.image }} style={styles.imageThumb} />
                          ) : (
                            <Ionicons name="newspaper-outline" size={20} color="#94A3B8" />
                          )}
                        </TouchableOpacity>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 280 }]}>
                        <TouchableOpacity onPress={() => handleViewDetails(item)}>
                          <Text style={styles.newsTitleTableText} numberOfLines={2}>
                            {item.title}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 170 }]}>
                        <View style={styles.categoryPill}>
                          <Text style={styles.categoryPillText} numberOfLines={1}>
                            {item.category}
                          </Text>
                        </View>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <TouchableOpacity
                          style={[
                            styles.statusBadge,
                            item.status === 'Published'
                              ? styles.statusBadgePublished
                              : styles.statusBadgeDraft,
                          ]}
                          onPress={() => handleToggleStatus(item)}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.statusBadgeText,
                              item.status === 'Published'
                                ? styles.statusBadgeTextPublished
                                : styles.statusBadgeTextDraft,
                            ]}
                          >
                            {item.status}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 150 }]}>
                        <Text style={styles.authorText} numberOfLines={1}>
                          {item.author}
                        </Text>
                      </View>

                      
                      <View
                        style={[
                          styles.tdCell,
                          {
                            width: 120,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleViewDetails(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye-outline" size={15} color="#0B3B82" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenEditModal(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={15} color="#475569" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleDelete(item)}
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
            {filteredArticles.length === 0 ? (
              <View style={styles.emptyCardState}>
                <Ionicons name="newspaper-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No News Articles Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your search criteria.</Text>
              </View>
            ) : (
              filteredArticles.slice(0, entriesPerPage).map((item) => (
                <View key={item.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <TouchableOpacity
                      style={styles.cardThumbBox}
                      onPress={() => handleViewDetails(item)}
                      activeOpacity={0.8}
                    >
                      {item.image ? (
                        <Image source={{ uri: item.image }} style={styles.cardThumbImage} />
                      ) : (
                        <Ionicons name="newspaper-outline" size={24} color="#94A3B8" />
                      )}
                    </TouchableOpacity>

                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.cardTitleText} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <View style={styles.cardMetaRow}>
                        <View style={styles.categoryPillSmall}>
                          <Text style={styles.categoryPillSmallText} numberOfLines={1}>
                            {item.category}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={[
                            styles.statusBadgeSmall,
                            item.status === 'Published'
                              ? styles.statusBadgePublished
                              : styles.statusBadgeDraft,
                          ]}
                          onPress={() => handleToggleStatus(item)}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.statusBadgeTextSmall,
                              item.status === 'Published'
                                ? styles.statusBadgeTextPublished
                                : styles.statusBadgeTextDraft,
                            ]}
                          >
                            {item.status}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>

                  {item.description ? (
                    <Text style={styles.cardDescriptionText} numberOfLines={3}>
                      {item.description}
                    </Text>
                  ) : null}

                  <View style={styles.cardAuthorRow}>
                    <Ionicons name="person-circle-outline" size={14} color="#64748B" />
                    <Text style={styles.cardAuthorText}>{item.author}</Text>
                    <Text style={styles.cardDateDot}>•</Text>
                    <Text style={styles.cardDateText}>{item.date}</Text>
                  </View>

                  <View style={styles.cardFooterRow}>
                    <TouchableOpacity
                      style={styles.cardFooterViewBtn}
                      onPress={() => handleViewDetails(item)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="eye-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.cardFooterViewBtnText}>View Details</Text>
                    </TouchableOpacity>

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
            Showing {filteredArticles.length === 0 ? 0 : 1} to{' '}
            {Math.min(filteredArticles.length, entriesPerPage)} of {filteredArticles.length} entries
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
                {editingItem ? 'Edit News' : 'Add New'}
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
                    <Text style={styles.formSelectText} numberOfLines={1}>
                      {formData.category}
                    </Text>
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
                    {NEWS_STATUS_OPTIONS.map((st) => (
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
                <Text style={styles.formLabel}>Upload Image (jpg,jpeg,png) *</Text>
                <TouchableOpacity
                  style={styles.uploadDropzone}
                  onPress={handlePickImage}
                  activeOpacity={0.7}
                >
                  {formData.image ? (
                    <View style={styles.uploadedPreviewBox}>
                      <Image source={{ uri: formData.image }} style={styles.uploadedThumb} />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.uploadedFileTitle}>Featured Image Selected</Text>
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
    gap: 5,
  },
  tabBtnActive: {
    backgroundColor: '#0B3B82',
  },
  tabBtnText: {
    fontSize: 11.5,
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
  newsTitleTableText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  categoryPill: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#92400E',
  },
  authorText: {
    fontSize: 12,
    color: '#475569',
  },
  emptyTableState: {
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    width: 700,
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
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    maxWidth: 130,
  },
  categoryPillSmallText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#92400E',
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
  cardAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardAuthorText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  cardDateDot: {
    fontSize: 11,
    color: '#CBD5E1',
  },
  cardDateText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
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

  // Editor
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
});
