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

export default function ManagePassingYearSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [passingYears, setPassingYears] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [isLoading, setIsLoading] = useState(true);

  // Fetch live passing years from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getPassingYears().then((res) => {
      if (!isMounted) return;
      if (res?.data && Array.isArray(res.data)) {
        setPassingYears(res.data);
      } else if (Array.isArray(res)) {
        setPassingYears(res);
      } else {
        setPassingYears([]);
      }
    }).catch((err) => {
      console.error('Error fetching passing years:', err);
      if (isMounted) setPassingYears([]);
    }).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [yearValue, setYearValue] = useState('');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setYearValue('');
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setYearValue(item.year);
    setModalVisible(true);
  };

  const handleSavePassingYear = () => {
    if (!yearValue.trim()) {
      Alert.alert('Validation Error', 'Passing Year is required.');
      return;
    }

    if (editingItem) {
      settingsApi.updatePassingYear(editingItem.id, { passing_year: yearValue.trim() });
      setPassingYears((prev) =>
        prev.map((py) => (py.id === editingItem.id ? { ...py, year: yearValue.trim() } : py))
      );
      Alert.alert('Success', 'Passing Year updated successfully!');
    } else {
      settingsApi.storePassingYear({ passing_year: yearValue.trim() });
      const newYear = {
        id: `py-${Date.now()}`,
        sl: passingYears.length + 1,
        year: yearValue.trim(),
      };
      setPassingYears((prev) => [newYear, ...prev]);
      Alert.alert('Success', 'New passing year added successfully!');
    }

    setModalVisible(false);
  };

  const handleDelete = (item) => {
    Alert.alert('Delete Passing Year', `Are you sure you want to delete year ${item.year}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          settingsApi.deletePassingYear(item.id);
          setPassingYears((prev) => prev.filter((py) => py.id !== item.id));
        },
      },
    ]);
  };

  // Filter list
  const filteredList = passingYears.filter((py) =>
    py.year.toLowerCase().includes(searchQuery.toLowerCase())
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
              Passing Year Setting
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
            <Text style={styles.cardSectionTitle}>Passing Year Setting</Text>
            <TouchableOpacity
              style={styles.btnAddGreen}
              onPress={handleOpenAddModal}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.btnAddGreenText}>+ Add Passing Year</Text>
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
              autoCapitalize="none"
              keyboardType="numeric"
              clearButtonMode="while-editing"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          
          <View style={styles.viewToggleBar}>
            <Text style={styles.showingCountText}>
              Showing {filteredList.length} of {passingYears.length} entries
            </Text>
            <View style={styles.toggleBtnGroup}>
              <TouchableOpacity
                style={[styles.toggleBtn, viewMode === 'cards' && styles.toggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="grid-outline"
                  size={14}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.toggleBtnText,
                    viewMode === 'cards' && styles.toggleBtnTextActive,
                  ]}
                >
                  Cards
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, viewMode === 'table' && styles.toggleBtnActive]}
                onPress={() => setViewMode('table')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="list-outline"
                  size={14}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.toggleBtnText,
                    viewMode === 'table' && styles.toggleBtnTextActive,
                  ]}
                >
                  Table
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          
          {filteredList.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="calendar-outline" size={38} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No passing years found</Text>
              <Text style={styles.emptySubtitle}>Try searching with another keyword</Text>
            </View>
          ) : viewMode === 'cards' ? (
            /* CARDS VIEW */
            <View style={styles.cardsWrapper}>
              {filteredList.map((item, idx) => (
                <View key={item.id} style={styles.batchCard}>
                  <View style={styles.batchCardTop}>
                    <View style={styles.slCircle}>
                      <Text style={styles.slCircleText}>{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.batchCardName}>{item.year}</Text>
                    </View>
                    <View style={styles.actionBtnRow}>
                      <TouchableOpacity
                        style={styles.actionBtnSquare}
                        onPress={() => handleOpenEditModal(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="create-outline" size={15} color="#64748B" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtnSquare, { marginLeft: 6 }]}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="trash-outline" size={15} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            /* TABLE VIEW (with horizontal scroll) */
            <View>
              <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.horizontalScroll}>
                <View style={styles.tableBox}>
                  
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableTh, { width: 55 }]}>SL#</Text>
                    <Text style={[styles.tableTh, { width: 320 }]}>Passing Year</Text>
                    <Text style={[styles.tableTh, { width: 85, textAlign: 'center' }]}>Action</Text>
                  </View>

                  
                  {filteredList.map((item, idx) => (
                    <View
                      key={item.id}
                      style={[
                        styles.tableRow,
                        idx % 2 === 1 && { backgroundColor: '#F8FAFC' },
                      ]}
                    >
                      <Text style={[styles.tableTd, { width: 55 }]}>{idx + 1}</Text>
                      <Text style={[styles.tableTd, { width: 320, fontWeight: '600', color: '#0F172A' }]}>
                        {item.year}
                      </Text>
                      <View style={[styles.tableTdAction, { width: 85 }]}>
                        <TouchableOpacity
                          style={styles.actionBtnSquare}
                          onPress={() => handleOpenEditModal(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={15} color="#64748B" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionBtnSquare, { marginLeft: 6 }]}
                          onPress={() => handleDelete(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="trash-outline" size={15} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
              <Text style={styles.tableScrollHint}>
                Swipe horizontally to view full columns
              </Text>
            </View>
          )}

          
          <View style={styles.paginationRow}>
            <Text style={styles.paginationInfo}>
              Showing 1 to {filteredList.length} of {filteredList.length} entries
            </Text>
            <View style={styles.pageButtons}>
              <TouchableOpacity style={styles.pageArrow} disabled>
                <Ionicons name="chevron-back" size={13} color="#94A3B8" />
              </TouchableOpacity>
              <View style={styles.pageNumberActive}>
                <Text style={styles.pageNumberActiveText}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageArrow} disabled>
                <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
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
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit Passing Year' : 'Add Passing Year'}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Passing Year <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                placeholder="Type Passing Year"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={yearValue}
                onChangeText={setYearValue}
              />
            </View>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalSaveGreen}
                onPress={handleSavePassingYear}
                activeOpacity={0.85}
              >
                <Text style={styles.btnModalSaveGreenText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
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
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleContainer: {
    flex: 1,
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
    fontWeight: '500',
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
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 12,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardSectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  btnAddGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
    gap: 4,
  },
  btnAddGreenText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 4,
  },
  viewToggleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  showingCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  toggleBtnGroup: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 7,
    padding: 2,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    gap: 4,
  },
  toggleBtnActive: {
    backgroundColor: '#E0E7FF',
  },
  toggleBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  toggleBtnTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  emptyBox: {
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 3,
  },
  cardsWrapper: {
    gap: 10,
  },
  batchCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 9,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  batchCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slCircleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  batchCardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtnSquare: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  horizontalScroll: {
    marginHorizontal: -4,
  },
  tableBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tableTh: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  tableTd: {
    fontSize: 12,
    color: '#0F172A',
  },
  tableTdAction: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableScrollHint: {
    fontSize: 10,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
    fontStyle: 'italic',
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  paginationInfo: {
    fontSize: 11,
    color: '#64748B',
  },
  pageButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageArrow: {
    width: 26,
    height: 26,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  pageNumberActive: {
    width: 26,
    height: 26,
    borderRadius: 5,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActiveText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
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
