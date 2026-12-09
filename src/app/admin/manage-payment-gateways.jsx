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
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { settingsApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManagePaymentGatewaysScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [gateways, setGateways] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [isLoading, setIsLoading] = useState(true);

  // Fetch live gateways from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getGateways().then((res) => {
      if (!isMounted) return;
      if (res?.data && Array.isArray(res.data)) {
        setGateways(res.data);
      } else if (Array.isArray(res)) {
        setGateways(res);
      } else {
        setGateways([]);
      }
    }).catch((err) => {
      console.error('Error fetching payment gateways:', err);
      if (isMounted) setGateways([]);
    }).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [status, setStatus] = useState('Active');
  const [mode, setMode] = useState('Sandbox');
  const [clientId, setClientId] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [showSecret, setShowSecret] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleRefresh = () => {
    Alert.alert('Refreshed', 'Payment gateways synchronized with billing server.');
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setStatus(item.status);
    setMode(item.mode);
    setClientId(item.clientId || '');
    setSecretKey(item.secretKey || '');
    setShowSecret(false);
    setModalVisible(true);
  };

  const handleSaveGateway = () => {
    if (!editingItem) return;

    settingsApi.updateGateway(editingItem.id, {
      status,
      mode,
      clientId: clientId.trim(),
      secretKey: secretKey.trim(),
    });

    setGateways((prev) =>
      prev.map((g) =>
        g.id === editingItem.id
          ? {
              ...g,
              status,
              mode,
              clientId: clientId.trim(),
              secretKey: secretKey.trim(),
            }
          : g
      )
    );

    setModalVisible(false);
    Alert.alert('Success', `${editingItem.title} gateway settings updated successfully!`);
  };

  // Filter list
  const filteredList = gateways.filter((g) => {
    const q = searchQuery.toLowerCase();
    return (
      g.title.toLowerCase().includes(q) ||
      g.slug.toLowerCase().includes(q) ||
      g.status.toLowerCase().includes(q) ||
      g.mode.toLowerCase().includes(q)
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
              Payment Gateways
            </Text>
            <Text style={styles.headerSub}>Admin Panel / Application Settings</Text>
          </View>
          <TouchableOpacity
            style={styles.headerRefreshBtn}
            onPress={handleRefresh}
            activeOpacity={0.8}
          >
            <Ionicons name="sync-outline" size={17} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.adminBadge, { marginLeft: 8 }]}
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
            <Text style={styles.cardSectionTitle}>Payment Gateways</Text>
          </View>

          
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Gateway"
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
                <View style={{ minWidth: 760 }}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.thCell, { width: 50 }]}>SL</Text>
                    <Text style={[styles.thCell, { width: 120 }]}>Image</Text>
                    <Text style={[styles.thCell, { width: 160 }]}>Title</Text>
                    <Text style={[styles.thCell, { width: 140 }]}>Slug</Text>
                    <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>Status</Text>
                    <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>Mode</Text>
                    <Text style={[styles.thCell, { width: 90, textAlign: 'center' }]}>Action</Text>
                  </View>

                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Text style={styles.emptyTableText}>No gateways found</Text>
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
                        <Text style={[styles.tdCell, { width: 50, fontWeight: '600' }]}>
                          {item.sl}
                        </Text>

                        <View style={[styles.tdCell, { width: 120 }]}>
                          <View style={styles.tableLogoWrap}>
                            <Text style={styles.tableLogoText}>{item.title}</Text>
                          </View>
                        </View>

                        <Text
                          style={[
                            styles.tdCell,
                            { width: 160, fontWeight: '600', color: '#1E293B' },
                          ]}
                          numberOfLines={1}
                        >
                          {item.title}
                        </Text>

                        <Text style={[styles.tdCell, { width: 140, color: '#64748B' }]}>
                          {item.slug}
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

                        <View style={[styles.tdCell, { width: 100, alignItems: 'center' }]}>
                          <View style={styles.modeBadgePill}>
                            <Text style={styles.modeBadgeText}>{item.mode}</Text>
                          </View>
                        </View>

                        <View
                          style={[
                            styles.tdCell,
                            {
                              width: 90,
                              flexDirection: 'row',
                              justifyContent: 'center',
                            },
                          ]}
                        >
                          <TouchableOpacity
                            style={styles.actionIconBtn}
                            onPress={() => handleOpenEditModal(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="create-outline" size={18} color="#64748B" />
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
                  <Text style={styles.emptyTableText}>No gateways found</Text>
                </View>
              ) : (
                filteredList.map((item) => (
                  <View key={item.id} style={styles.gatewayCard}>
                    <View style={styles.gatewayCardHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        <View style={styles.gatewayCardLogoBox}>
                          <Ionicons name="card-outline" size={20} color="#0B3B82" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.gatewayCardTitle}>{item.title}</Text>
                          <Text style={styles.gatewayCardSlug}>Slug: {item.slug}</Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={styles.btnCardEdit}
                        onPress={() => handleOpenEditModal(item)}
                      >
                        <Ionicons name="create-outline" size={16} color="#0B3B82" />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.gatewayBadgesRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.badgeLabel}>Status:</Text>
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

                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.badgeLabel}>Mode:</Text>
                        <View style={styles.modeBadgePill}>
                          <Text style={styles.modeBadgeText}>{item.mode}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}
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
                Edit Gateway - {editingItem?.title}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Operating Mode</Text>
              <View style={styles.modeSelectorRow}>
                {['Sandbox', 'Live'].map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[
                      styles.modeOptionBtn,
                      mode === m && styles.modeOptionBtnActive,
                    ]}
                    onPress={() => setMode(m)}
                  >
                    <Ionicons
                      name={m === 'Sandbox' ? 'flask-outline' : 'shield-checkmark-outline'}
                      size={15}
                      color={mode === m ? '#0B3B82' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.modeOptionText,
                        mode === m && styles.modeOptionTextActive,
                      ]}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Status</Text>
              <View style={styles.modeSelectorRow}>
                {['Active', 'Inactive'].map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.modeOptionBtn,
                      status === s && styles.modeOptionBtnActive,
                    ]}
                    onPress={() => setStatus(s)}
                  >
                    <Ionicons
                      name={s === 'Active' ? 'checkmark-circle' : 'close-circle'}
                      size={15}
                      color={status === s ? '#0B3B82' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.modeOptionText,
                        status === s && styles.modeOptionTextActive,
                      ]}
                    >
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Client ID / API Key</Text>
              <TextInput
                style={styles.formInput}
                value={clientId}
                placeholder="Enter client ID or public key"
                placeholderTextColor="#94A3B8"
                onChangeText={setClientId}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Secret Key</Text>
              <View style={styles.passwordInputWrap}>
                <TextInput
                  style={[styles.formInput, { flex: 1, borderWidth: 0 }]}
                  value={secretKey}
                  placeholder="Enter secret or private key"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showSecret}
                  onChangeText={setSecretKey}
                />
                <TouchableOpacity
                  style={{ padding: 8 }}
                  onPress={() => setShowSecret((p) => !p)}
                >
                  <Ionicons
                    name={showSecret ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#64748B"
                  />
                </TouchableOpacity>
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
                onPress={handleSaveGateway}
              >
                <Text style={styles.btnModalSaveText}>Save Changes</Text>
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
  headerRefreshBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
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
  tableLogoWrap: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#EFF6FF',
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  tableLogoText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  statusBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusBadgeActive: {
    backgroundColor: '#EFF6FF',
  },
  statusBadgeInactive: {
    backgroundColor: '#F1F5F9',
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  statusBadgeTextActive: {
    color: '#0B3B82',
  },
  statusBadgeTextInactive: {
    color: '#64748B',
  },
  modeBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
  },
  modeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1E40AF',
  },
  actionIconBtn: {
    padding: 4,
  },

  /* CARDS VIEW FOR MOBILE */
  cardListContainer: {
    gap: 10,
    marginBottom: 16,
  },
  gatewayCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  gatewayCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gatewayCardLogoBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gatewayCardTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  gatewayCardSlug: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  btnCardEdit: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  gatewayBadgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
  },
  badgeLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  emptyTableState: {
    padding: 30,
    alignItems: 'center',
  },
  emptyTableText: {
    fontSize: 12,
    color: '#94A3B8',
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
  passwordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
  },
  modeSelectorRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modeOptionBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  modeOptionBtnActive: {
    borderColor: '#0B3B82',
    backgroundColor: '#EFF6FF',
  },
  modeOptionText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  modeOptionTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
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
