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

export default function ManageCurrencySettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [currencies, setCurrencies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [isLoading, setIsLoading] = useState(true);

  // Fetch live currencies from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getCurrencies().then((res) => {
      if (!isMounted) return;
      if (res?.data && Array.isArray(res.data)) {
        setCurrencies(res.data);
      } else if (Array.isArray(res)) {
        setCurrencies(res);
      } else {
        setCurrencies([]);
      }
    }).catch((err) => {
      console.error('Error fetching currencies:', err);
      if (isMounted) setCurrencies([]);
    }).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [code, setCode] = useState('');
  const [symbol, setSymbol] = useState('');
  const [placement, setPlacement] = useState('before'); // 'before' | 'after'

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setCode('');
    setSymbol('');
    setPlacement('before');
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setCode(item.code.replace(' (Current Currency)', ''));
    setSymbol(item.symbol);
    setPlacement(item.placement);
    setModalVisible(true);
  };

  const handleSaveCurrency = () => {
    if (!code.trim()) {
      Alert.alert('Validation Error', 'Currency code is required.');
      return;
    }
    if (!symbol.trim()) {
      Alert.alert('Validation Error', 'Currency symbol is required.');
      return;
    }

    if (editingItem) {
      setCurrencies((prev) =>
        prev.map((c) =>
          c.id === editingItem.id
            ? {
                ...c,
                code: c.isCurrent ? `${code.trim()} (Current Currency)` : code.trim(),
                symbol: symbol.trim(),
                placement,
              }
            : c
        )
      );
      Alert.alert('Success', 'Currency updated successfully!');
    } else {
      settingsApi.storeCurrency({
        currency_code: code.trim(),
        symbol: symbol.trim(),
        currency_placement: placement,
      });
      const newItem = {
        id: `cur-${Date.now()}`,
        sl: currencies.length + 1,
        code: code.trim().toUpperCase(),
        symbol: symbol.trim(),
        placement,
        isCurrent: false,
      };
      setCurrencies((prev) => [...prev, newItem]);
      Alert.alert('Success', 'New currency added successfully!');
    }
    setModalVisible(false);
  };

  const handleDelete = (item) => {
    if (item.isCurrent) {
      Alert.alert('Restricted', 'Current primary currency cannot be deleted.');
      return;
    }
    Alert.alert(
      'Delete Currency',
      `Are you sure you want to delete ${item.code}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setCurrencies((prev) => prev.filter((c) => c.id !== item.id));
          },
        },
      ]
    );
  };

  // Filter list
  const filteredList = currencies.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      c.symbol.toLowerCase().includes(q) ||
      c.placement.toLowerCase().includes(q)
    );
  });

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
              Currency Setting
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
            <Text style={styles.cardSectionTitle}>Currency Setting</Text>
            <TouchableOpacity
              style={styles.btnAddGreen}
              onPress={handleOpenAddModal}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.btnAddGreenText}>+ Add Currency</Text>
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
                <View style={{ minWidth: 600 }}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.thCell, { width: 60 }]}>SL#</Text>
                    <Text style={[styles.thCell, { width: 220 }]}>Code</Text>
                    <Text style={[styles.thCell, { width: 100 }]}>Symbol</Text>
                    <Text style={[styles.thCell, { width: 110 }]}>Placement</Text>
                    <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>
                      Action
                    </Text>
                  </View>

                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Text style={styles.emptyTableText}>No currency records found</Text>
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
                        <Text style={[styles.tdCell, { width: 60, fontWeight: '600' }]}>
                          {item.sl}
                        </Text>

                        <Text
                          style={[
                            styles.tdCell,
                            { width: 220, fontWeight: '600', color: '#1E293B' },
                          ]}
                          numberOfLines={1}
                        >
                          {item.code}
                        </Text>

                        <Text style={[styles.tdCell, { width: 100, fontSize: 14, fontWeight: '700', color: '#0B3B82' }]}>
                          {item.symbol}
                        </Text>

                        <View style={[styles.tdCell, { width: 110 }]}>
                          <View style={styles.placementPill}>
                            <Text style={styles.placementPillText}>{item.placement}</Text>
                          </View>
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
                  <Text style={styles.emptyTableText}>No currency records found</Text>
                </View>
              ) : (
                filteredList.map((item) => (
                  <View key={item.id} style={styles.currencyCard}>
                    <View style={styles.currencyCardHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                        <View style={styles.symbolBadge}>
                          <Text style={styles.symbolBadgeText}>{item.symbol}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.currencyCardCode}>{item.code}</Text>
                          <Text style={styles.currencyCardSl}>SL #{item.sl}</Text>
                        </View>
                      </View>
                      <View style={styles.placementPill}>
                        <Text style={styles.placementPillText}>{item.placement}</Text>
                      </View>
                    </View>

                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.btnCardActionEdit}
                        onPress={() => handleOpenEditModal(item)}
                      >
                        <Ionicons name="create-outline" size={14} color="#0B3B82" />
                        <Text style={styles.btnCardActionEditText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.btnCardActionDelete}
                        onPress={() => handleDelete(item)}
                      >
                        <Ionicons name="trash-outline" size={14} color="#EF4444" />
                        <Text style={styles.btnCardActionDeleteText}>Delete</Text>
                      </TouchableOpacity>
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
                {editingItem ? 'Edit Currency' : 'Add New Currency'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Currency Code <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={code}
                placeholder="e.g. USD, EUR, INR"
                placeholderTextColor="#94A3B8"
                autoCapitalize="characters"
                onChangeText={setCode}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Currency Symbol <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={symbol}
                placeholder="e.g. $, ₹, €"
                placeholderTextColor="#94A3B8"
                onChangeText={setSymbol}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Placement <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.placementSelectorRow}>
                {['before', 'after'].map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.placementOptionBtn,
                      placement === p && styles.placementOptionBtnActive,
                    ]}
                    onPress={() => setPlacement(p)}
                  >
                    <Ionicons
                      name={placement === p ? 'radio-button-on' : 'radio-button-off'}
                      size={16}
                      color={placement === p ? '#0B3B82' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.placementOptionText,
                        placement === p && styles.placementOptionTextActive,
                      ]}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)} (e.g. {p === 'before' ? '$100' : '100$'})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalCancel}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnModalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnModalSave}
                onPress={handleSaveCurrency}
              >
                <Text style={styles.btnModalSaveText}>Save</Text>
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
  placementPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  placementPillText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },

  /* CARDS VIEW */
  cardListContainer: {
    gap: 10,
    marginBottom: 16,
  },
  currencyCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  currencyCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  symbolBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbolBadgeText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0B3B82',
  },
  currencyCardCode: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  currencyCardSl: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
  },
  btnCardActionEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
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
    paddingHorizontal: 12,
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
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  formGroup: {
    marginBottom: 12,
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
  placementSelectorRow: {
    flexDirection: 'row',
    gap: 12,
  },
  placementOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  placementOptionBtnActive: {
    borderColor: '#0B3B82',
    backgroundColor: '#EFF6FF',
  },
  placementOptionText: {
    fontSize: 12,
    color: '#475569',
  },
  placementOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  btnModalCancel: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  btnModalCancelText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  btnModalSave: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnModalSaveText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
