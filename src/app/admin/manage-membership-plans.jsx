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
import { adminDashboardApi } from '../../services/api/adminDashboardApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageMembershipPlansScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [plansList, setPlansList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const loadPlans = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await adminDashboardApi.getMembershipPlans();
      const data = res?.data || res || [];
      const list = Array.isArray(data) ? data : (data?.data || []);
      setPlansList(list.map((p, idx) => ({
        id: p.id || `plan-${idx}`,
        title: p.title || 'Plan',
        price: p.price_formatted || (p.price != null ? `₹${p.price}` : '₹0.00'),
        rawPrice: p.price != null ? String(p.price) : '0',
        duration: p.duration_label || (p.duration ? `${p.duration} Year` : '1 Year'),
        rawDuration: p.duration != null ? String(p.duration) : '1',
        rawDurationType: p.duration_type || 3,
        status: p.status_label || (p.status === 1 ? 'Active' : 'Deactivate'),
        rawStatus: p.status != null ? p.status : 1,
        image: p.badge_url || null,
        createdAt: p.created_at || '',
      })));
    } catch (err) {
      console.log('Error loading membership plans:', err);
      setPlansList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    price: '₹5000.00',
    duration: '100 Year',
    status: 'Active',
    image: null,
  });
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  // Filter plans by search
  const filteredPlans = useMemo(() => {
    if (!searchQuery.trim()) return plansList;
    const q = searchQuery.toLowerCase().trim();
    return plansList.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.price.toLowerCase().includes(q) ||
        p.duration.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
    );
  }, [plansList, searchQuery]);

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
      price: '₹5000.00',
      duration: '100 Year',
      status: 'Active',
      image: null,
    });
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      price: item.price,
      duration: item.duration,
      status: item.status,
      image: item.image,
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      Alert.alert('Validation Error', 'Title is required.');
      return;
    }

    try {
      const cleanPrice = formData.price.replace(/[^0-9.]/g, '') || '0';
      const cleanDuration = formData.duration.replace(/[^0-9]/g, '') || '1';
      const durationType = formData.duration.toLowerCase().includes('month') ? 2 : (formData.duration.toLowerCase().includes('day') ? 1 : 3);

      const payload = {
        title: formData.title.trim(),
        price: cleanPrice,
        duration: cleanDuration,
        duration_type: durationType,
        status: formData.status === 'Active' ? 1 : 0,
      };

      if (editingItem && editingItem.id && typeof editingItem.id === 'number') {
        await adminDashboardApi.updateMembershipPlan(editingItem.id, payload);
        Alert.alert('Success', 'Membership plan updated successfully.');
      } else {
        await adminDashboardApi.storeMembershipPlan(payload);
        Alert.alert('Success', 'New membership plan created successfully.');
      }

      setModalVisible(false);
      loadPlans();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to save membership plan');
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Plan',
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (item.id && typeof item.id === 'number') {
                await adminDashboardApi.deleteMembershipPlan(item.id);
                Alert.alert('Deleted', 'Membership plan deleted successfully.');
                loadPlans();
              } else {
                setPlansList((prev) => prev.filter((p) => p.id !== item.id));
              }
            } catch (err) {
              Alert.alert('Error', err?.message || 'Failed to delete membership plan');
            }
          },
        },
      ]
    );
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 'Deactivate' : 'Active';
    try {
      if (item.id && typeof item.id === 'number') {
        await adminDashboardApi.updateMembershipPlan(item.id, {
          title: item.title,
          price: item.rawPrice || '0',
          duration: item.rawDuration || '1',
          duration_type: item.rawDurationType || 3,
          status: nextStatus === 'Active' ? 1 : 0,
        });
        loadPlans();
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
            <Text style={styles.headerTitle}>Manage Membership</Text>
            <Text style={styles.headerSub}>Association Plans & Directory</Text>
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
          <RefreshControl refreshing={refreshing} onRefresh={() => loadPlans(true)} tintColor="#0B3B82" />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Membership Plan</Text>
            <Text style={styles.pageSubTitle}>Manage association membership tiers and pricing</Text>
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
            <Ionicons name="card-outline" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Plans ({plansList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-membership-list')}
            activeOpacity={0.8}
          >
            <Ionicons name="people-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Member List</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-membership-guidelines')}
            activeOpacity={0.8}
          >
            <Ionicons name="document-text-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Guidelines</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.controlsRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search plans by title, price..."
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
                  <Text style={[styles.thCell, { width: 70 }]}>Image</Text>
                  <Text style={[styles.thCell, { width: 280 }]}>Title</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>Price</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>Duration</Text>
                  <Text style={[styles.thCell, { width: 100 }]}>Status</Text>
                  <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>Action</Text>
                </View>

                
                {filteredPlans.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredPlans.slice(0, entriesPerPage).map((plan, index) => (
                    <View
                      key={plan.id}
                      style={[styles.tableRow, index % 2 === 1 && styles.tableRowEven]}
                    >
                      
                      <View style={[styles.tdCell, { width: 70 }]}>
                        <View style={styles.planImageThumbWrap}>
                          {plan.image ? (
                            <Image source={{ uri: plan.image }} style={styles.planImageThumb} />
                          ) : (
                            <Ionicons name="ribbon-outline" size={20} color="#D97706" />
                          )}
                        </View>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 280 }]}>
                        <Text style={styles.planTitleText} numberOfLines={2}>
                          {plan.title}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <Text style={styles.planPriceText}>{plan.price}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <Text style={styles.planDurationText}>{plan.duration}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 100 }]}>
                        <TouchableOpacity
                          style={[
                            styles.statusBadge,
                            plan.status === 'Active' ? styles.statusBadgeActive : styles.statusBadgeInactive,
                          ]}
                          onPress={() => handleToggleStatus(plan)}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.statusBadgeText,
                              plan.status === 'Active' ? styles.statusBadgeTextActive : styles.statusBadgeTextInactive,
                            ]}
                          >
                            {plan.status}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      
                      <View
                        style={[
                          styles.tdCell,
                          {
                            width: 100,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenEditModal(plan)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={15} color="#475569" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleDelete(plan)}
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
            {filteredPlans.length === 0 ? (
              <View style={styles.emptyCardState}>
                <Ionicons name="card-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Membership Plans Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your query.</Text>
              </View>
            ) : (
              filteredPlans.slice(0, entriesPerPage).map((plan) => (
                <View key={plan.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.planImageThumbWrap}>
                      {plan.image ? (
                        <Image source={{ uri: plan.image }} style={styles.planImageThumb} />
                      ) : (
                        <Ionicons name="ribbon-outline" size={20} color="#D97706" />
                      )}
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.cardTitleText}>{plan.title}</Text>
                      <Text style={styles.cardPriceSubText}>
                        {plan.price} • {plan.duration}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.statusBadge,
                        plan.status === 'Active' ? styles.statusBadgeActive : styles.statusBadgeInactive,
                      ]}
                      onPress={() => handleToggleStatus(plan)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          plan.status === 'Active' ? styles.statusBadgeTextActive : styles.statusBadgeTextInactive,
                        ]}
                      >
                        {plan.status}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.cardInfoGrid}>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Price:</Text>
                      <Text style={styles.cardInfoValue}>{plan.price}</Text>
                    </View>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Duration:</Text>
                      <Text style={styles.cardInfoValue}>{plan.duration}</Text>
                    </View>
                    <View style={styles.cardInfoItem}>
                      <Text style={styles.cardInfoLabel}>Status:</Text>
                      <Text style={styles.cardInfoValue}>{plan.status}</Text>
                    </View>
                  </View>

                  
                  <View style={styles.cardActionsBar}>
                    <TouchableOpacity
                      style={styles.cardActionItem}
                      onPress={() => handleOpenEditModal(plan)}
                    >
                      <Ionicons name="create-outline" size={15} color="#475569" />
                      <Text style={styles.cardActionText}>Edit Plan</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.cardActionItem}
                      onPress={() => handleDelete(plan)}
                    >
                      <Ionicons name="trash-outline" size={15} color="#EF4444" />
                      <Text style={[styles.cardActionText, { color: '#EF4444' }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        
        <View style={styles.paginationRow}>
          <Text style={styles.paginationText}>
            Showing 1 to {Math.min(entriesPerPage, filteredPlans.length)} of {filteredPlans.length} entries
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

        <View style={{ height: 36 }} />
      </ScrollView>

      
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalCard} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>{editingItem ? 'Edit Plan' : 'Add New Plan'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 440 }}>
              <View style={styles.formRowGroup}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Title *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Life Membership"
                    placeholderTextColor="#94A3B8"
                    value={formData.title}
                    onChangeText={(text) => setFormData((prev) => ({ ...prev, title: text }))}
                  />
                </View>

                <View style={styles.formColSmall}>
                  <Text style={styles.formLabel}>Status *</Text>
                  <TouchableOpacity
                    style={styles.formDropdownBtn}
                    onPress={() => setStatusDropdownOpen(!statusDropdownOpen)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formDropdownBtnText}>{formData.status}</Text>
                    <Ionicons name="chevron-down" size={14} color="#64748B" />
                  </TouchableOpacity>

                  {statusDropdownOpen && (
                    <ScrollView style={[styles.statusDropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {['Active', 'Inactive'].map((st) => (
                        <TouchableOpacity
                          key={st}
                          style={styles.statusDropdownMenuItem}
                          onPress={() => {
                            setFormData((prev) => ({ ...prev, status: st }));
                            setStatusDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.statusDropdownMenuText,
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
              </View>

              <View style={[styles.formRowGroup, { marginTop: 14 }]}>
                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Price (₹) *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="₹5000.00"
                    placeholderTextColor="#94A3B8"
                    value={formData.price}
                    onChangeText={(text) => setFormData((prev) => ({ ...prev, price: text }))}
                  />
                </View>

                <View style={styles.formCol}>
                  <Text style={styles.formLabel}>Duration *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. 100 Year"
                    placeholderTextColor="#94A3B8"
                    value={formData.duration}
                    onChangeText={(text) => setFormData((prev) => ({ ...prev, duration: text }))}
                  />
                </View>
              </View>

              
              <View style={{ marginTop: 14 }}>
                <Text style={styles.formLabel}>Upload Image (jpg,jpeg,png) *</Text>
                <TouchableOpacity
                  style={styles.uploadDropzone}
                  onPress={handlePickImage}
                  activeOpacity={0.7}
                >
                  {formData.image ? (
                    <View style={styles.uploadedImagePreviewBox}>
                      <Image source={{ uri: formData.image }} style={styles.uploadedImageThumb} />
                      <Text style={styles.changeImageText}>Tap to change image</Text>
                    </View>
                  ) : (
                    <>
                      <Ionicons name="cloud-upload-outline" size={38} color="#0B3B82" />
                      <Text style={styles.dropzoneText}>Drag & drop files here</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity style={styles.savePrimaryBtn} onPress={handleSave} activeOpacity={0.85}>
                <Text style={styles.savePrimaryBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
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

  // Controls Row: Search Box
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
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

  // View Mode Toggle Bar (Cards vs Table)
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
    justifyContent: 'center',
  },
  planImageThumbWrap: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  planImageThumb: {
    width: 38,
    height: 38,
  },
  planTitleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    paddingRight: 10,
  },
  planPriceText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  planDurationText: {
    fontSize: 13,
    color: '#475569',
  },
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
    backgroundColor: '#F1F5F9',
  },
  statusBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  statusBadgeTextActive: {
    color: '#15803D',
  },
  statusBadgeTextInactive: {
    color: '#64748B',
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
    minWidth: 700,
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
  },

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
  cardTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardPriceSubText: {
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
    gap: 16,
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
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 6,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  formRowGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  formCol: {
    flex: 1,
  },
  formColSmall: {
    width: 110,
    position: 'relative',
  },
  formLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  formDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  formDropdownBtnText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },
  statusDropdownMenu: {
    position: 'absolute',
    top: 65,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    elevation: 5,
    zIndex: 99,
    maxHeight: 180,
  },
  statusDropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  statusDropdownMenuText: {
    fontSize: 12.5,
    color: '#334155',
  },
  uploadDropzone: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAFCFF',
  },
  dropzoneText: {
    fontSize: 13,
    color: '#0B3B82',
    fontWeight: '500',
    marginTop: 8,
  },
  uploadedImagePreviewBox: {
    alignItems: 'center',
    gap: 6,
  },
  uploadedImageThumb: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  changeImageText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  savePrimaryBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 8,
  },
  savePrimaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
