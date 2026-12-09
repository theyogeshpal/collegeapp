import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  Platform,
  Dimensions,
  TouchableWithoutFeedback,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function EventCategoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Top spacing calculation for status bar
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  // Categories State (Live API only)
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryNameInput, setCategoryNameInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadEventCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminDashboardApi.getEventCategories();
      if (res && res.data) {
        setCategories(Array.isArray(res.data) ? res.data : []);
      } else {
        setCategories([]);
      }
    } catch (err) {
      console.warn('[EventCategory] Fetch error:', err);
      setCategories([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEventCategories();
  }, [loadEventCategories]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadEventCategories();
  }, [loadEventCategories]);

  // Filtered categories
  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return categories;
    return categories.filter((cat) => (cat.name || '').toLowerCase().includes(q));
  }, [categories, searchQuery]);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingCategory(null);
    setCategoryNameInput('');
    setErrorMessage('');
    setModalVisible(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (cat) => {
    setEditingCategory(cat);
    setCategoryNameInput(cat.name || '');
    setErrorMessage('');
    setModalVisible(true);
  };

  // Save (Create or Update) Category
  const handleSaveCategory = async () => {
    const trimmed = categoryNameInput.trim();
    if (!trimmed) {
      setErrorMessage('Category name is required.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await adminDashboardApi.storeEventCategory({ name: trimmed });
      if (res && res.success !== false) {
        Alert.alert('Success', `Event category "${trimmed}" saved successfully.`);
        loadEventCategories();
        setModalVisible(false);
        setCategoryNameInput('');
        setEditingCategory(null);
      } else {
        setErrorMessage(res?.message || 'Failed to save event category.');
      }
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || err?.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Category with Confirmation
  const handleDeleteCategory = (cat) => {
    Alert.alert(
      'Delete Event Category',
      `Are you sure you want to delete "${cat.name}" category? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await adminDashboardApi.deleteEventCategory(cat.id);
              if (res && res.success !== false) {
                Alert.alert('Deleted', `Category "${cat.name}" removed successfully.`);
                loadEventCategories();
              } else {
                Alert.alert('Error', res?.message || 'Failed to delete category.');
              }
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to delete category.');
            }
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
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>EVENT MANAGEMENT</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/admin')}
          activeOpacity={0.7}
        >
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>Event Category</Text>
            <Text style={styles.pageSubtitle}>
              alumni.nccfdemo.com/admin/event/category
            </Text>
          </View>

          
          <TouchableOpacity
            style={styles.addNewBtn}
            onPress={handleOpenAddModal}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.addNewBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.controlsRow}>
            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search event category"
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
                style={styles.entriesPill}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.entriesPillText}>{entriesPerPage}</Text>
                <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 4 }} />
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
                    styles.entriesDropdownItem,
                    entriesPerPage === num && styles.entriesDropdownItemActive,
                  ]}
                  onPress={() => {
                    setEntriesPerPage(num);
                    setShowEntriesDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.entriesDropdownText,
                      entriesPerPage === num && styles.entriesDropdownTextActive,
                    ]}
                  >
                    {num} entries
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Name</Text>
            <Text style={[styles.tableHeaderCell, styles.tableHeaderCellRight]}>Action</Text>
          </View>

          
          {filteredCategories.length === 0 ? (
            <View style={styles.emptyTableState}>
              <Ionicons name="folder-open-outline" size={40} color="#CBD5E1" />
              <Text style={styles.emptyTableTitle}>No event category found</Text>
              <Text style={styles.emptyTableSubtitle}>
                Try adjusting your search query or tap "+ Add New" to create one.
              </Text>
            </View>
          ) : (
            filteredCategories.slice(0, entriesPerPage).map((cat, index) => {
              const isEven = index % 2 === 0;
              return (
                <View
                  key={cat.id}
                  style={[
                    styles.tableDataRow,
                    isEven ? styles.tableRowEven : styles.tableRowOdd,
                  ]}
                >
                  
                  <View style={styles.categoryNameCol}>
                    <Text style={styles.categoryNameText}>{cat.name}</Text>
                  </View>

                  
                  <View style={styles.actionCol}>
                    
                    <TouchableOpacity
                      style={styles.actionIconBtn}
                      onPress={() => handleOpenEditModal(cat)}
                      activeOpacity={0.7}
                      hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                    >
                      <Ionicons name="create-outline" size={17} color="#0B3B82" />
                    </TouchableOpacity>

                    
                    <TouchableOpacity
                      style={[styles.actionIconBtn, { marginLeft: 8 }]}
                      onPress={() => handleDeleteCategory(cat)}
                      activeOpacity={0.7}
                      hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                    >
                      <Ionicons name="trash-outline" size={17} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}

          
          <View style={styles.tableFooterRow}>
            <Text style={styles.footerCountText}>
              Showing 1 to {Math.min(filteredCategories.length, entriesPerPage)} of{' '}
              {filteredCategories.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageBtn} disabled>
                <Ionicons name="play-back-outline" size={13} color="#94A3B8" />
              </TouchableOpacity>

              <View style={styles.activePageBtn}>
                <Text style={styles.activePageText}>1</Text>
              </View>

              <TouchableOpacity style={styles.pageBtn} disabled>
                <Ionicons name="play-forward-outline" size={13} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalBackdrop}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation?.()}>
              <View style={styles.modalCardContainer}>
                
                <View style={styles.modalHeaderRow}>
                  <Text style={styles.modalTitleText}>
                    {editingCategory ? 'Edit Category' : 'Add New'}
                  </Text>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setModalVisible(false)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close" size={19} color="#475569" />
                  </TouchableOpacity>
                </View>

                
                <View style={styles.modalBody}>
                  <Text style={styles.inputLabel}>
                    Name <Text style={styles.redAsterisk}>*</Text>
                  </Text>

                  <TextInput
                    style={[
                      styles.nameTextInput,
                      Boolean(errorMessage) && styles.nameTextInputError,
                    ]}
                    placeholder="Enter category name"
                    placeholderTextColor="#94A3B8"
                    value={categoryNameInput}
                    onChangeText={(text) => {
                      setCategoryNameInput(text);
                      if (errorMessage) setErrorMessage('');
                    }}
                    autoFocus
                  />

                  {Boolean(errorMessage) && (
                    <Text style={styles.errorText}>{errorMessage}</Text>
                  )}
                </View>

                
                <View style={styles.modalFooterRow}>
                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={handleSaveCategory}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.saveBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    color: '#C89933',
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.4,
  },
  topBarHomeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  pageSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  addNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82', // VCSG Official Deep Academic Blue
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#082552',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  addNewBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 18,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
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
    marginBottom: 16,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#0F172A',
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
  entriesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  entriesPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    position: 'absolute',
    top: 60,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    zIndex: 99,
    paddingVertical: 4,
    width: 110,
    elevation: 6,
  },
  entriesDropdownItem: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  entriesDropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesDropdownText: {
    fontSize: 12,
    color: '#334155',
  },
  entriesDropdownTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  // Table
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tableHeaderCell: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  tableHeaderCellRight: {
    width: 70,
    textAlign: 'right',
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tableRowEven: {
    backgroundColor: '#FFFFFF',
  },
  tableRowOdd: {
    backgroundColor: '#FCFDFF',
  },
  categoryNameCol: {
    flex: 1,
  },
  categoryNameText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  actionCol: {
    width: 70,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  actionIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyTableState: {
    alignItems: 'center',
    paddingVertical: 36,
  },
  emptyTableTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
    marginTop: 8,
  },
  emptyTableSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },

  // Table Footer
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    marginTop: 6,
  },
  footerCountText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activePageBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activePageText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCardContainer: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingTop: 22,
    paddingBottom: 22,
    paddingHorizontal: 22,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.18,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
  },
  modalTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    paddingVertical: 12,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  redAsterisk: {
    color: '#EF4444',
  },
  nameTextInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    color: '#0F172A',
  },
  nameTextInputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 11.5,
    color: '#EF4444',
    marginTop: 6,
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 14,
  },
  saveBtn: {
    backgroundColor: '#0B3B82', // VCSG Official Deep Academic Blue
    paddingVertical: 10,
    paddingHorizontal: 26,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
