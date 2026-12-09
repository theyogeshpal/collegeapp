import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { settingsApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageBatchSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [batches, setBatches] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [isLoading, setIsLoading] = useState(true);

  // Fetch live batches from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getBatches().then((res) => {
      if (!isMounted) return;
      if (res?.data && Array.isArray(res.data)) {
        setBatches(res.data);
      } else if (Array.isArray(res)) {
        setBatches(res);
      } else {
        setBatches([]);
      }
    }).catch((err) => {
      console.error('Error fetching batches:', err);
      if (isMounted) setBatches([]);
    }).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [batchName, setBatchName] = useState('');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setBatchName('');
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setBatchName(item.name);
    setModalVisible(true);
  };

  const handleSaveBatch = () => {
    if (!batchName.trim()) {
      Alert.alert('Validation Error', 'Batch name is required.');
      return;
    }

    if (editingItem) {
      settingsApi.updateBatch(editingItem.id, { name: batchName.trim() });
      setBatches((prev) =>
        prev.map((b) => (b.id === editingItem.id ? { ...b, name: batchName.trim() } : b))
      );
      Alert.alert('Success', 'Batch updated successfully!');
    } else {
      settingsApi.storeBatch({ name: batchName.trim() });
      const newBatch = {
        id: `batch-${Date.now()}`,
        sl: batches.length + 1,
        name: batchName.trim(),
      };
      setBatches((prev) => [newBatch, ...prev]);
      Alert.alert('Success', 'New batch added successfully!');
    }

    setModalVisible(false);
  };

  const handleDelete = (item) => {
    Alert.alert('Delete Batch', `Are you sure you want to delete batch ${item.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          settingsApi.deleteBatch(item.id);
          setBatches((prev) => prev.filter((b) => b.id !== item.id));
        },
      },
    ]);
  };

  // Filter list
  const filteredList = batches.filter((b) =>
    b.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              Batch Setting
            </Text>
            <Text style={styles.headerSub}>Admin Panel / Application Settings</Text>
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
        style={styles.mainScrollView}
        contentContainerStyle={styles.scrollBodyContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardContainer}>
          
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionTitle}>Batch Setting</Text>
            <TouchableOpacity
              style={styles.btnAddGreen}
              onPress={handleOpenAddModal}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.btnAddGreenText}>+ Add New</Text>
            </TouchableOpacity>
          </View>

          
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search event"
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            ) : null}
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
                <View style={{ minWidth: 500 }}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.thCell, { width: 80 }]}>SL#</Text>
                    <Text style={[styles.thCell, { width: 300 }]}>Name</Text>
                    <Text style={[styles.thCell, { width: 120, textAlign: 'center' }]}>Action</Text>
                  </View>

                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Text style={styles.emptyTableText}>No batches found</Text>
                    </View>
                  ) : (
                    filteredList.map((item, index) => (
                      <View
                        key={item.id}
                        style={[
                          styles.tableRow,
                          index % 2 === 1 && styles.tableRowEven,
                        ]}
                      >
                        <Text style={[styles.tdCell, { width: 80, fontWeight: '600' }]}>
                          {item.sl}
                        </Text>

                        <Text
                          style={[
                            styles.tdCell,
                            { width: 300, fontWeight: '600', color: '#1E293B', fontSize: 13 },
                          ]}
                          numberOfLines={1}
                        >
                          {item.name}
                        </Text>

                        <View
                          style={[
                            styles.tdCell,
                            {
                              width: 120,
                              flexDirection: 'row',
                              justifyContent: 'center',
                              gap: 12,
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
            /* CARDS VIEW FOR MOBILE */
            <View style={styles.cardListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyTableState}>
                  <Text style={styles.emptyTableText}>No batches found</Text>
                </View>
              ) : (
                filteredList.map((item) => (
                  <View key={item.id} style={styles.batchCard}>
                    <View style={styles.batchCardHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        <View style={styles.batchIconBox}>
                          <Ionicons name="calendar-outline" size={18} color="#0B3B82" />
                        </View>
                        <View>
                          <Text style={styles.batchCardName}>Batch {item.name}</Text>
                          <Text style={styles.batchCardSl}>SL #{item.sl}</Text>
                        </View>
                      </View>

                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                          style={styles.btnCardActionEdit}
                          onPress={() => handleOpenEditModal(item)}
                        >
                          <Ionicons name="create-outline" size={15} color="#0B3B82" />
                          <Text style={styles.btnCardActionEditText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.btnCardActionDelete}
                          onPress={() => handleDelete(item)}
                        >
                          <Ionicons name="trash-outline" size={15} color="#EF4444" />
                          <Text style={styles.btnCardActionDeleteText}>Delete</Text>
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
              Showing 1 to {filteredList.length} of {filteredList.length} entries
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
        </View>
      </ScrollView>

      
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit Batch' : 'Add Batch'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Name <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={batchName}
                placeholder="Name"
                placeholderTextColor="#94A3B8"
                autoFocus
                keyboardType="numeric"
                onChangeText={setBatchName}
              />
            </View>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalSaveGreen}
                onPress={handleSaveBatch}
                activeOpacity={0.85}
              >
                <Text style={styles.btnModalSaveGreenText}>Save</Text>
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
    letterSpacing: 0.2,
  },
  headerSub: {
    fontSize: 12,
    color: '#93C5FD',
    marginTop: 2,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1E40AF',
    gap: 4,
  },
  adminBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  /* MAIN BODY */
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  btnAddGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
  },
  btnAddGreenText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* SEARCH BOX */
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#071D3F',
    padding: 0,
  },

  /* VIEW MODE TOGGLE PILL BAR */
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

  /* TABLE CARD */
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 16,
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
    paddingHorizontal: 12,
  },
  thCell: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  tableRowEven: {
    backgroundColor: '#FAFCFF',
  },
  tdCell: {
    fontSize: 12,
    color: '#334155',
  },
  actionIconBtn: {
    padding: 4,
  },

  /* CARDS VIEW FOR MOBILE */
  cardListContainer: {
    gap: 10,
    marginBottom: 16,
  },
  batchCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  batchCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  batchIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  batchCardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  batchCardSl: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  btnCardActionEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  btnCardActionEditText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#0B3B82',
  },
  btnCardActionDelete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  btnCardActionDeleteText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#EF4444',
  },
  emptyTableState: {
    padding: 30,
    alignItems: 'center',
  },
  emptyTableText: {
    fontSize: 12,
    color: '#94A3B8',
  },

  /* PAGINATION */
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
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
    width: 28,
    height: 28,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  pageNumberActive: {
    width: 28,
    height: 28,
    borderRadius: 5,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActiveText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },

  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  formGroup: {
    marginBottom: 14,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#EF4444',
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  btnModalSaveGreen: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 22,
    paddingVertical: 9,
    borderRadius: 6,
  },
  btnModalSaveGreenText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
