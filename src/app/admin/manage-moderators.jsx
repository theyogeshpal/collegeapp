import React, { useState, useMemo, useEffect, useCallback } from 'react';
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
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageModeratorsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [moderatorsList, setModeratorsList] = useState([]);
  const [rolesList, setRolesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    roles: 'Admin',
    roleId: null,
    status: 'Active',
    password: '',
  });

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [modRes, rolesRes] = await Promise.allSettled([
        adminDashboardApi.getAdminModerators(),
        adminDashboardApi.getAdminRoles(),
      ]);

      if (modRes.status === 'fulfilled' && modRes.value?.data) {
        setModeratorsList(Array.isArray(modRes.value.data) ? modRes.value.data : []);
      } else {
        setModeratorsList([]);
      }

      if (rolesRes.status === 'fulfilled' && rolesRes.value?.data) {
        setRolesList(Array.isArray(rolesRes.value.data) ? rolesRes.value.data : []);
      }
    } catch (err) {
      console.warn('[ManageModerators] Fetch error:', err);
      setModeratorsList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  // Filter moderators
  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return moderatorsList;
    const q = searchQuery.toLowerCase().trim();
    return moderatorsList.filter(
      (m) =>
        (m.name && m.name.toLowerCase().includes(q)) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.roles && m.roles.toLowerCase().includes(q)) ||
        (m.status && m.status.toLowerCase().includes(q))
    );
  }, [moderatorsList, searchQuery]);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      email: '',
      mobile: '',
      roles: rolesList[0]?.name || 'Admin',
      roleId: rolesList[0]?.id || null,
      status: 'Active',
      password: '',
    });
    setRoleDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      email: item.email || '',
      mobile: item.mobile || '',
      roles: item.roles || 'Admin',
      roleId: null,
      status: item.status || 'Active',
      password: '',
    });
    setRoleDropdownOpen(false);
    setStatusDropdownOpen(false);
    setModalVisible(true);
  };

  // Save Moderator
  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Name is required.');
      return;
    }
    if (!formData.email.trim()) {
      Alert.alert('Validation Error', 'Email is required.');
      return;
    }
    if (!editingItem && !formData.password.trim()) {
      Alert.alert('Validation Error', 'Password is required for new moderator.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
        status: formData.status === 'Active' ? 1 : 0,
        role_id: formData.roleId,
      };
      if (formData.password.trim()) {
        payload.password = formData.password.trim();
      }

      if (editingItem) {
        const res = await adminDashboardApi.updateAdminModerator(editingItem.id, payload);
        if (res && res.success !== false) {
          Alert.alert('Success', 'Moderator updated successfully.');
          loadData();
          setModalVisible(false);
        } else {
          Alert.alert('Error', res?.message || 'Failed to update moderator.');
        }
      } else {
        const res = await adminDashboardApi.storeAdminModerator(payload);
        if (res && res.success !== false) {
          Alert.alert('Success', 'New moderator created successfully.');
          loadData();
          setModalVisible(false);
        } else {
          Alert.alert('Error', res?.message || 'Failed to create moderator.');
        }
      }
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Item
  const handleDelete = (item) => {
    Alert.alert(
      'Delete Moderator',
      `Are you sure you want to remove moderator "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await adminDashboardApi.deleteAdminModerator(item.id);
              if (res && res.success !== false) {
                Alert.alert('Deleted', 'Moderator removed.');
                loadData();
              } else {
                Alert.alert('Error', res?.message || 'Failed to delete moderator.');
              }
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to delete moderator.');
            }
          },
        },
      ]
    );
  };

  // Toggle Status
  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Active' ? 0 : 1;
    try {
      await adminDashboardApi.updateAdminModerator(item.id, {
        name: item.name,
        email: item.email,
        status: nextStatus,
      });
      loadData();
    } catch (err) {
      console.warn('Status toggle error:', err);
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
            <Text style={styles.headerTitle}>Manage Moderator</Text>
            <Text style={styles.headerSub}>Admin Delegation & Role Permissions</Text>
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
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Moderator</Text>
            <Text style={styles.pageSubTitle}>Authorized portal administrators & moderators</Text>
          </View>
          <TouchableOpacity
            style={styles.primaryAddBtn}
            onPress={handleOpenAddModal}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.primaryAddBtnText}>+ Add New</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="people" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Moderators ({moderatorsList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/manage-roles')}
            activeOpacity={0.8}
          >
            <Ionicons name="key-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Roles & Permissions ({rolesList.length})
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.controlsRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Here"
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
                  <Text style={[styles.thCell, { width: 170 }]}>NAME</Text>
                  <Text style={[styles.thCell, { width: 220 }]}>EMAIL</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>STATUS</Text>
                  <Text style={[styles.thCell, { width: 160 }]}>ROLES</Text>
                  <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>ACTION</Text>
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
                      
                      <View style={[styles.tdCell, { width: 170 }]}>
                        <Text style={styles.nameBoldText} numberOfLines={1}>
                          {item.name}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 220 }]}>
                        <Text style={styles.tdText} numberOfLines={1}>
                          {item.email}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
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

                      
                      <View style={[styles.tdCell, { width: 160 }]}>
                        <View style={styles.roleBadgePill}>
                          <Text style={styles.roleBadgePillText} numberOfLines={1}>
                            {item.roles}
                          </Text>
                        </View>
                      </View>

                      
                      <View
                        style={[
                          styles.tdCell,
                          {
                            width: 100,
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
                <Ionicons name="shield-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Moderators Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your query.</Text>
              </View>
            ) : (
              filteredList.slice(0, entriesPerPage).map((item) => (
                <View key={item.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardAvatarCircle}>
                      <Ionicons name="person" size={20} color="#0B3B82" />
                    </View>

                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.cardNameTitle}>{item.name}</Text>
                      <Text style={styles.cardEmailText}>{item.email}</Text>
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

                  <View style={styles.cardBadgesRow}>
                    <View style={styles.roleBadgePill}>
                      <Ionicons name="shield-checkmark" size={11} color="#0B3B82" />
                      <Text style={styles.roleBadgePillText}>Role: {item.roles}</Text>
                    </View>

                    {item.mobile ? (
                      <View style={styles.mobileBadgePill}>
                        <Ionicons name="call-outline" size={11} color="#64748B" />
                        <Text style={styles.mobileBadgePillText}>{item.mobile}</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.cardFooterRow}>
                    <Text style={styles.cardLastActiveText}>Active: {item.lastActive}</Text>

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
                {editingItem ? 'Edit Moderator' : 'Add New'}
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
              
              <View style={styles.formGridRow}>
                <View style={styles.formGridCol}>
                  <Text style={styles.formLabel}>
                    Name <Text style={{ color: '#EF4444' }}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="Name"
                    placeholderTextColor="#94A3B8"
                    value={formData.name}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, name: val }))}
                  />
                </View>

                <View style={styles.formGridCol}>
                  <Text style={styles.formLabel}>
                    Email <Text style={{ color: '#EF4444' }}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="Email"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={formData.email}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, email: val }))}
                  />
                </View>
              </View>

              
              <View style={styles.formGridRow}>
                <View style={styles.formGridCol}>
                  <Text style={styles.formLabel}>
                    Mobile <Text style={{ color: '#EF4444' }}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="Mobile"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    value={formData.mobile}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, mobile: val }))}
                  />
                </View>

                <View style={styles.formGridCol}>
                  <Text style={styles.formLabel}>
                    Password <Text style={{ color: '#EF4444' }}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.formTextInput}
                    placeholder="password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={true}
                    value={formData.password}
                    onChangeText={(val) => setFormData((prev) => ({ ...prev, password: val }))}
                  />
                </View>
              </View>

              
              <View style={styles.formGridRow}>
                
                <View style={styles.formGridCol}>
                  <Text style={styles.formLabel}>
                    Status <Text style={{ color: '#EF4444' }}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.formSelectBox}
                    onPress={() => {
                      setStatusDropdownOpen(!statusDropdownOpen);
                      setRoleDropdownOpen(false);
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

                
                <View style={styles.formGridCol}>
                  <Text style={styles.formLabel}>
                    Assign Role <Text style={{ color: '#EF4444' }}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.formSelectBox}
                    onPress={() => {
                      setRoleDropdownOpen(!roleDropdownOpen);
                      setStatusDropdownOpen(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.formSelectText} numberOfLines={1}>
                      {formData.roles}
                    </Text>
                    <Ionicons
                      name={roleDropdownOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color="#64748B"
                    />
                  </TouchableOpacity>

                  {roleDropdownOpen && (
                    <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {rolesList.map((r) => (
                        <TouchableOpacity
                          key={r.id}
                          style={[
                            styles.dropdownMenuItem,
                            formData.roles === r.name && styles.dropdownMenuItemActive,
                          ]}
                          onPress={() => {
                            setFormData((prev) => ({ ...prev, roles: r.name }));
                            setRoleDropdownOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownMenuItemText,
                              formData.roles === r.name && styles.dropdownMenuItemTextActive,
                            ]}
                          >
                            {r.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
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
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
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
  roleBadgePill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  roleBadgePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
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
  cardAvatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardNameTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardEmailText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  cardBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  mobileBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  mobileBadgePillText: {
    fontSize: 11,
    color: '#475569',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardLastActiveText: {
    fontSize: 11,
    color: '#94A3B8',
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
    maxWidth: 500,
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
  formGridRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  formGridCol: {
    flex: 1,
  },
  formGroup: {
    marginBottom: 12,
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
  modalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  modalCancelBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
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
