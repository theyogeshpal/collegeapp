import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageSubscribersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table' (defaults to cards for mobile)

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    status: 'Active',
  });
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const loadSubscribers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminDashboardApi.getAdminSubscribers();
      if (res && res.data) {
        setSubscribers(Array.isArray(res.data) ? res.data : []);
      } else {
        setSubscribers([]);
      }
    } catch (err) {
      console.warn('[Subscribers] Fetch error:', err);
      setSubscribers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadSubscribers();
  }, [loadSubscribers]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      email: '',
      status: 'Active',
    });
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      email: item.email || '',
      status: item.status || 'Active',
    });
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.email.trim()) {
      Alert.alert('Validation Error', 'Email address is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        email: formData.email.trim(),
        status: formData.status === 'Active' ? 1 : 0,
      };

      if (editingItem) {
        const res = await adminDashboardApi.updateAdminSubscriber(editingItem.id, payload);
        if (res && res.success !== false) {
          Alert.alert('Success', 'Subscriber updated successfully.');
          loadSubscribers();
          setModalVisible(false);
        } else {
          Alert.alert('Error', res?.message || 'Failed to update subscriber.');
        }
      } else {
        const res = await adminDashboardApi.storeAdminSubscriber(payload);
        if (res && res.success !== false) {
          Alert.alert('Success', 'New subscriber added successfully.');
          loadSubscribers();
          setModalVisible(false);
        } else {
          Alert.alert('Error', res?.message || 'Failed to add subscriber.');
        }
      }
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Subscriber',
      `Are you sure you want to remove "${item.email}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await adminDashboardApi.deleteAdminSubscriber(item.id);
              if (res && res.success !== false) {
                Alert.alert('Deleted', 'Subscriber removed successfully.');
                loadSubscribers();
              } else {
                Alert.alert('Error', res?.message || 'Failed to delete subscriber.');
              }
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to delete subscriber.');
            }
          },
        },
      ]
    );
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return subscribers;
    const q = searchQuery.toLowerCase().trim();
    return subscribers.filter(
      (s) =>
        (s.email && s.email.toLowerCase().includes(q)) ||
        (s.id && s.id.toString().includes(q)) ||
        (s.status && s.status.toLowerCase().includes(q))
    );
  }, [subscribers, searchQuery]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" />

      
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Subscriber Email</Text>
            <Text style={styles.headerSub}>Subscription Newsletter</Text>
          </View>

          <View style={styles.badgePill}>
            <Ionicons name="mail-outline" size={13} color="#93C5FD" />
            <Text style={styles.badgePillText}>Subscribers</Text>
          </View>
        </View>
      </View>

      
      <View style={styles.subTabsRow}>
        <TouchableOpacity style={[styles.subTabItem, styles.subTabItemActive]}>
          <Ionicons name="mail" size={13} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={[styles.subTabItemText, styles.subTabItemTextActive]}>
            Subscriber Email
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.subTabItem}
          onPress={() => router.replace('/admin/manage-email-templates')}
        >
          <Ionicons
            name="document-text-outline"
            size={13}
            color="#475569"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.subTabItemText}>Email Templates</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.subTabItem}
          onPress={() => router.replace('/admin/send-subscription-email')}
        >
          <Ionicons
            name="paper-plane-outline"
            size={13}
            color="#475569"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.subTabItemText}>Send Mail</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.mainScrollView}
        contentContainerStyle={styles.scrollBodyContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
        }
      >
        <View style={styles.cardContainer}>
          
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionTitle}>Subscriber Email</Text>
            <TouchableOpacity
              style={styles.btnAddNew}
              onPress={handleOpenAddModal}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.btnAddNewText}>Add New</Text>
            </TouchableOpacity>
          </View>

          
          <View style={styles.searchBox}>
            <Ionicons
              name="search"
              size={16}
              color="#64748B"
              style={{ marginRight: 8 }}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Subscription Email..."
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
                <View style={{ minWidth: 620 }}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.thCell, { width: 60 }]}>#ID</Text>
                    <Text style={[styles.thCell, { width: 240 }]}>EMAIL</Text>
                    <Text style={[styles.thCell, { width: 110 }]}>DATE</Text>
                    <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>
                      STATUS
                    </Text>
                    <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>
                      ACTION
                    </Text>
                  </View>

                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Ionicons
                        name="mail-unread-outline"
                        size={38}
                        color="#CBD5E1"
                        style={{ marginBottom: 6 }}
                      />
                      <Text style={styles.emptyTableText}>No data available in table</Text>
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
                          {item.id}
                        </Text>

                        <Text
                          style={[
                            styles.tdCell,
                            { width: 240, fontWeight: '500', color: '#1E293B' },
                          ]}
                          numberOfLines={1}
                        >
                          {item.email}
                        </Text>

                        <Text style={[styles.tdCell, { width: 110, color: '#64748B' }]}>
                          {item.date}
                        </Text>

                        <View style={[styles.tdCell, { width: 100, alignItems: 'center' }]}>
                          <View
                            style={[
                              styles.statusBadgePill,
                              item.status === 'Active'
                                ? styles.statusBadgeActive
                                : styles.statusBadgeInactive,
                            ]}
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
                  <Text style={styles.emptyTableText}>No data available in table</Text>
                </View>
              ) : (
                filteredList.map((item) => (
                  <View key={item.id} style={styles.subscriberCard}>
                    <View style={styles.subscriberCardHeader}>
                      <Text style={styles.subscriberCardId}>#{item.id}</Text>
                      <View
                        style={[
                          styles.statusBadgePill,
                          item.status === 'Active'
                            ? styles.statusBadgeActive
                            : styles.statusBadgeInactive,
                        ]}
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
                      </View>
                    </View>

                    <Text style={styles.subscriberCardEmail}>{item.email}</Text>
                    <Text style={styles.subscriberCardDate}>
                      Subscribed on: {item.date}
                    </Text>

                    <View style={styles.subscriberCardFooter}>
                      <View style={{ flex: 1 }} />
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleOpenEditModal(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="create-outline" size={16} color="#64748B" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="trash-outline" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}

          
          <View style={styles.paginationRow}>
            <Text style={styles.paginationText}>
              Showing {filteredList.length === 0 ? 0 : 1} to {filteredList.length} of{' '}
              {filteredList.length} entries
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
                {editingItem ? 'Edit Subscriber' : 'Add New'}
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
              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Email <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="subscriber@example.com"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={formData.email}
                  onChangeText={(val) =>
                    setFormData((prev) => ({ ...prev, email: val }))
                  }
                />
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Status <Text style={styles.requiredStar}>*</Text>
                </Text>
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
                    {['Active', 'Inactive'].map((st) => (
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
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#93C5FD',
  },

  /* SUB TABS ROW */
  subTabsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  },
  subTabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
  },
  subTabItemActive: {
    backgroundColor: '#0B3B82',
  },
  subTabItemText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  subTabItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* MAIN CONTENT */
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 16,
    paddingBottom: 36,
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
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  btnAddNew: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
  },
  btnAddNewText: {
    fontSize: 12,
    fontWeight: '600',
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

  /* VIEW MODE TOGGLE PILL BAR (Cards vs Table) */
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

  /* TABLE CARD & HORIZONTAL SCROLL */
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
  statusBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusBadgeActive: {
    backgroundColor: '#ECFDF5',
  },
  statusBadgeInactive: {
    backgroundColor: '#FEF2F2',
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  statusBadgeTextActive: {
    color: '#059669',
  },
  statusBadgeTextInactive: {
    color: '#DC2626',
  },
  actionIconBtn: {
    padding: 4,
  },
  emptyTableState: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyTableText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },

  /* CARD LIST */
  cardListContainer: {
    gap: 10,
  },
  subscriberCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
  },
  subscriberCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  subscriberCardId: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  subscriberCardEmail: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  subscriberCardDate: {
    fontSize: 11.5,
    color: '#64748B',
  },
  subscriberCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
    marginTop: 8,
  },

  /* PAGINATION */
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 10,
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
    width: 26,
    height: 26,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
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
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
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
    paddingVertical: 12,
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
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 5,
  },
  requiredStar: {
    color: '#EF4444',
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#0F172A',
  },
  formSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 38,
  },
  formSelectText: {
    fontSize: 12.5,
    color: '#0F172A',
    flex: 1,
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginTop: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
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
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  modalSaveBtn: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
  },
  modalSaveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
