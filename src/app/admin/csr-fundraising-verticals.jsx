import React, { useState, useMemo } from 'react';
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
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INITIAL_CSR_VERTICALS } from '../../constants/csrData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminCSRFundraisingVerticalsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [verticals, setVerticals] = useState(INITIAL_CSR_VERTICALS);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  // Modal states for Add / Edit
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formStatus, setFormStatus] = useState('Active');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [formImage, setFormImage] = useState(null);
  const [formIsBadge, setFormIsBadge] = useState(false);
  const [formBadgeText, setFormBadgeText] = useState('');

  // Search filter
  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return verticals;
    const q = searchQuery.toLowerCase().trim();
    return verticals.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.status.toLowerCase().includes(q) ||
        (v.description && v.description.toLowerCase().includes(q))
    );
  }, [verticals, searchQuery]);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setIsEditMode(false);
    setEditingItem(null);
    setFormTitle('');
    setFormStatus('Active');
    setFormImage(require('../../../assets/images/campus_orchards.jpg'));
    setFormIsBadge(false);
    setFormBadgeText('');
    setModalVisible(true);
  };

  // Open Edit Modal (1:1 with Screenshot 5 "Update New")
  const handleOpenEditModal = (item) => {
    setIsEditMode(true);
    setEditingItem(item);
    setFormTitle(item.title);
    setFormStatus(item.status);
    setFormImage(item.image);
    setFormIsBadge(!!item.isBadge);
    setFormBadgeText(item.badgeText || item.title);
    setModalVisible(true);
  };

  // Save / Update Handler
  const handleSaveModal = () => {
    if (!formTitle.trim()) {
      Alert.alert('Validation Error', 'Please enter a title for the CSR vertical.');
      return;
    }

    if (isEditMode && editingItem) {
      setVerticals((prev) =>
        prev.map((v) =>
          v.id === editingItem.id
            ? {
                ...v,
                title: formTitle.trim(),
                status: formStatus,
                image: formImage,
                isBadge: formIsBadge,
                badgeText: formBadgeText || formTitle.trim(),
              }
            : v
        )
      );
      Alert.alert('Updated', `Fund raising vertical "${formTitle}" updated successfully.`);
    } else {
      const newItem = {
        id: `vert-${Date.now()}`,
        slug: formTitle.trim().replace(/\s+/g, '-'),
        title: formTitle.trim(),
        status: formStatus,
        image: formImage || require('../../../assets/images/campus_orchards.jpg'),
        isBadge: formIsBadge,
        badgeText: formBadgeText || formTitle.trim(),
        description: 'New CSR fundraising domain supporting VCSG UUHF mission.',
      };
      setVerticals((prev) => [newItem, ...prev]);
      Alert.alert('Created', `New vertical "${formTitle}" added successfully.`);
    }

    setModalVisible(false);
  };

  // Delete Handler
  const handleDelete = (item) => {
    Alert.alert(
      'Delete Vertical',
      `Are you sure you want to delete the CSR vertical "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setVerticals((prev) => prev.filter((v) => v.id !== item.id));
            Alert.alert('Deleted', 'Vertical removed successfully.');
          },
        },
      ]
    );
  };

  // Toggle image / sample picker
  const handleChooseImage = () => {
    Alert.alert(
      'Upload Vertical Visual',
      'Select a presentation style for this vertical:',
      [
        {
          text: 'Standard Photo Banner',
          onPress: () => {
            setFormIsBadge(false);
            setFormImage(require('../../../assets/images/campus_ranichauri.jpg'));
          },
        },
        {
          text: 'Green Graphic Badge (Student Grants style)',
          onPress: () => {
            setFormIsBadge(true);
            setFormBadgeText(formTitle || 'Student Grants >>');
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      {/* Top Academic Header */}
      <View style={[styles.topHeader, { paddingTop: topInset + 6 }]}>
        <View style={styles.topHeaderContent}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.8}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerUniTitle}>VCSG UUHF BHARSAR</Text>
            <Text style={styles.headerPageTitle}>Fund Raising Verticals</Text>
          </View>

          <View style={styles.adminBadge}>
            <Ionicons name="shield-checkmark" size={13} color="#C89933" />
            <Text style={styles.adminBadgeText}>ADMIN</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Breadcrumb & Sub-header with "+ Add New" button matching Screenshot 4 */}
        <View style={styles.subHeaderBanner}>
          <View style={styles.breadcrumbRow}>
            <Ionicons name="home-outline" size={13} color="#64748B" />
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbMuted}>Dashboard</Text>
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbMuted}>CSR</Text>
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbActive}>Fund Raising Verticals</Text>
          </View>

          <View style={styles.titleActionRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.pageTitle}>Fund Raising Verticals</Text>
              <Text style={styles.pageSubtitle}>alumni.vcsguuhf.ac.in/admin/csr_images/index</Text>
            </View>

            {/* "+ Add New" Button in Lime Green (Screenshot 4) */}
            <TouchableOpacity
              style={styles.addNewBtn}
              onPress={handleOpenAddModal}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={18} color="#071D3F" />
              <Text style={styles.addNewBtnText}>Add New</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Main Card Container */}
        <View style={styles.tableCardContainer}>
          {/* Controls Bar: Search + Show Entries + View Toggle */}
          <View style={styles.controlsBar}>
            {/* Search Input matching Screenshot 4 */}
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#94A3B8" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Entries Dropdown & View Mode Switcher */}
            <View style={styles.rightControlsRow}>
              <View style={styles.entriesPickerWrap}>
                <Text style={styles.entriesLabel}>Show</Text>
                <TouchableOpacity
                  style={styles.entriesSelector}
                  onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.entriesVal}>{entriesPerPage}</Text>
                  <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
                <Text style={styles.entriesLabel}>entries</Text>
              </View>

              {/* View Toggle */}
              <View style={styles.viewToggleWrap}>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'cards' && styles.toggleBtnActive]}
                  onPress={() => setViewMode('cards')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="grid-outline"
                    size={14}
                    color={viewMode === 'cards' ? '#FFFFFF' : '#475569'}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'table' && styles.toggleBtnActive]}
                  onPress={() => setViewMode('table')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="list-outline"
                    size={15}
                    color={viewMode === 'table' ? '#FFFFFF' : '#475569'}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Entries dropdown */}
          {showEntriesDropdown && (
            <View style={styles.entriesDropdownMenu}>
              {[10, 25, 50, 100].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[styles.entriesOption, entriesPerPage === num && styles.entriesOptionActive]}
                  onPress={() => {
                    setEntriesPerPage(num);
                    setShowEntriesDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.entriesOptionText,
                      entriesPerPage === num && styles.entriesOptionTextActive,
                    ]}
                  >
                    {num} entries
                  </Text>
                  {entriesPerPage === num && <Ionicons name="checkmark" size={14} color="#0B3B82" />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Results Counter */}
          <View style={styles.resultsHeaderRow}>
            <Text style={styles.resultsCountText}>
              Showing 1 to {Math.min(filteredList.length, entriesPerPage)} of {filteredList.length} entries
            </Text>
            {searchQuery.trim().length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchPill}>
                <Text style={styles.clearSearchPillText}>Clear Filter</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* VIEW MODE A: TABLE VIEW (1:1 with Screenshot 4) */}
          {viewMode === 'table' ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScrollHorizontal}>
              <View style={styles.tableContainer}>
                {/* Header Row: Image | Title | Status | Action */}
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { width: 140 }]}>Image</Text>
                  <Text style={[styles.thCell, { width: 220 }]}>Title</Text>
                  <Text style={[styles.thCell, { width: 120 }]}>Status</Text>
                  <Text style={[styles.thCell, { width: 120, textAlign: 'center' }]}>Action</Text>
                </View>

                {/* Rows matching Screenshot 4 */}
                {filteredList.slice(0, entriesPerPage).map((item, index) => (
                  <View
                    key={item.id}
                    style={[styles.tableDataRow, index % 2 === 1 && styles.tableDataRowAlt]}
                  >
                    {/* Image Column */}
                    <View style={[styles.tdCellWrap, { width: 140 }]}>
                      {item.isBadge ? (
                        <View style={styles.badgeThumbnail}>
                          <Ionicons name="school" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                          <Text style={styles.badgeThumbText} numberOfLines={1}>
                            Student Grants »
                          </Text>
                        </View>
                      ) : (
                        <Image source={item.image} style={styles.verticalThumbImage} resizeMode="cover" />
                      )}
                    </View>

                    {/* Title Column */}
                    <View style={[styles.tdCellWrap, { width: 220 }]}>
                      <Text style={styles.verticalTitleText}>{item.title}</Text>
                    </View>

                    {/* Status Column */}
                    <View style={[styles.tdCellWrap, { width: 120 }]}>
                      <View
                        style={[
                          styles.statusBadge,
                          item.status === 'Active' ? styles.statusBadgeActive : styles.statusBadgeInactive,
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

                    {/* Action Column: Edit & Delete (Screenshot 4) */}
                    <View style={[styles.tdCellWrap, { width: 120, justifyContent: 'center', flexDirection: 'row', gap: 8 }]}>
                      <TouchableOpacity
                        style={styles.editActionBtn}
                        onPress={() => handleOpenEditModal(item)}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <Ionicons name="create-outline" size={16} color="#475569" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.deleteActionBtn}
                        onPress={() => handleDelete(item)}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <Ionicons name="trash-outline" size={16} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : (
            /* VIEW MODE B: CARDS VIEW (Mobile Responsive) */
            <View style={styles.cardsGrid}>
              {filteredList.slice(0, entriesPerPage).map((item) => (
                <View key={item.id} style={styles.verticalCard}>
                  {/* Visual Header */}
                  <View style={styles.cardVisualWrap}>
                    {item.isBadge ? (
                      <View style={styles.cardGreenBadgeHeader}>
                        <Ionicons name="school" size={26} color="#FFFFFF" />
                        <Text style={styles.cardGreenBadgeText}>Student Grants »</Text>
                        <Text style={styles.cardGreenBadgeSub}>Official University Endowment</Text>
                      </View>
                    ) : (
                      <Image source={item.image} style={styles.cardCoverPhoto} resizeMode="cover" />
                    )}

                    {/* Status Pill on top-right */}
                    <View
                      style={[
                        styles.cardFloatingStatus,
                        item.status === 'Active' ? styles.statusBadgeActive : styles.statusBadgeInactive,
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

                  {/* Card Content */}
                  <View style={styles.cardBody}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    {item.description && (
                      <Text style={styles.cardDesc} numberOfLines={2}>
                        {item.description}
                      </Text>
                    )}

                    {/* Action Row */}
                    <View style={styles.cardActionsRow}>
                      <TouchableOpacity
                        style={styles.cardEditBtn}
                        onPress={() => handleOpenEditModal(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="create-outline" size={15} color="#0B3B82" />
                        <Text style={styles.cardEditBtnText}>Edit Vertical</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.cardDeleteBtn}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="trash-outline" size={15} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Footer Pagination match with Screenshot 4 */}
          <View style={styles.paginationFooter}>
            <Text style={styles.paginationInfo}>
              Showing 1 to {Math.min(filteredList.length, entriesPerPage)} of {filteredList.length} entries
            </Text>
            <View style={styles.paginationButtons}>
              <TouchableOpacity style={styles.pageArrowBtn} disabled={true}>
                <Ionicons name="chevron-back" size={14} color="#94A3B8" />
              </TouchableOpacity>
              <View style={styles.activePageNum}>
                <Text style={styles.activePageNumText}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageArrowBtn} disabled={true}>
                <Ionicons name="chevron-forward" size={14} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* POPUP MODAL: 1:1 MATCH WITH SCREENSHOT 5 ("Update New" / "Add New") */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitleText}>
                {isEditMode ? 'Update New' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false}>
              {/* Field 1: Title * */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Students Grants"
                  placeholderTextColor="#94A3B8"
                  value={formTitle}
                  onChangeText={setFormTitle}
                />
              </View>

              {/* Field 2: Status * (Dropdown Selector) */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Status <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectTrigger}
                  onPress={() => setShowStatusDropdown(!showStatusDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectVal}>{formStatus}</Text>
                  <Ionicons
                    name={showStatusDropdown ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#475569"
                  />
                </TouchableOpacity>

                {showStatusDropdown && (
                  <View style={styles.statusDropdownOptions}>
                    {['Active', 'Inactive'].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.statusOptionItem,
                          formStatus === st && styles.statusOptionItemActive,
                        ]}
                        onPress={() => {
                          setFormStatus(st);
                          setShowStatusDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            formStatus === st && styles.statusOptionTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                        {formStatus === st && (
                          <Ionicons name="checkmark" size={15} color="#0B3B82" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Field 3: Upload Image (jpg,jpeg,png) * */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Upload Image (jpg,jpeg,png) <Text style={styles.requiredStar}>*</Text>
                </Text>

                <TouchableOpacity
                  style={styles.imageUploadPreviewBox}
                  onPress={handleChooseImage}
                  activeOpacity={0.85}
                >
                  {formIsBadge ? (
                    <View style={styles.modalGreenBadgePreview}>
                      <Ionicons name="school" size={28} color="#FFFFFF" style={{ marginBottom: 4 }} />
                      <Text style={styles.modalGreenBadgeText}>
                        {formBadgeText || 'Student Grants »'}
                      </Text>
                    </View>
                  ) : formImage ? (
                    <Image source={formImage} style={styles.modalPhotoPreview} resizeMode="cover" />
                  ) : (
                    <View style={styles.modalUploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={32} color="#94A3B8" />
                      <Text style={styles.modalUploadPlaceholderText}>Tap to choose image file</Text>
                    </View>
                  )}

                  <View style={styles.changeOverlayPill}>
                    <Ionicons name="camera-reverse-outline" size={12} color="#FFFFFF" />
                    <Text style={styles.changeOverlayPillText}>Change Image</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Modal Bottom: Update Button in Lime Green (Screenshot 5) */}
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleSaveModal}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSubmitBtnText}>
                  {isEditMode ? 'Update' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topHeader: {
    backgroundColor: '#071D3F',
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.3)',
  },
  topHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerUniTitle: {
    fontSize: 11,
    color: '#C89933',
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  headerPageTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    gap: 4,
  },
  adminBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  subHeaderBanner: {
    marginBottom: 16,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  breadcrumbSlash: {
    marginHorizontal: 6,
    color: '#94A3B8',
    fontSize: 12,
  },
  breadcrumbMuted: {
    fontSize: 12,
    color: '#64748B',
  },
  breadcrumbActive: {
    fontSize: 12,
    color: '#0B3B82',
    fontWeight: '600',
  },
  titleActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#071D3F',
  },
  pageSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  // Lime Green "+ Add New" Button (Screenshot 4)
  addNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#A3E635', // Vibrant lime green
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 4,
    shadowColor: '#84CC16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  addNewBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#071D3F',
  },
  tableCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    minWidth: 180,
    height: 42,
    backgroundColor: '#F8FAFC',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
  },
  rightControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  entriesPickerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  entriesLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  entriesSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  entriesVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
  },
  entriesDropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  entriesOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  entriesOptionActive: {
    backgroundColor: '#F0FDF4',
  },
  entriesOptionText: {
    fontSize: 13,
    color: '#334155',
  },
  entriesOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  viewToggleWrap: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 2,
  },
  toggleBtn: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#0B3B82',
  },
  resultsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultsCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  clearSearchPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  clearSearchPillText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  // Table View
  tableScrollHorizontal: {
    marginBottom: 12,
  },
  tableContainer: {
    minWidth: 600,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  thCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  tableDataRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tableDataRowAlt: {
    backgroundColor: '#FAFCFF',
  },
  tdCellWrap: {
    paddingRight: 8,
  },
  badgeThumbnail: {
    width: 100,
    height: 48,
    backgroundColor: '#65A30D',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: 6,
  },
  badgeThumbText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  verticalThumbImage: {
    width: 90,
    height: 48,
    borderRadius: 6,
  },
  verticalTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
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
    color: '#166534',
  },
  statusBadgeTextInactive: {
    color: '#991B1B',
  },
  editActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Cards Grid
  cardsGrid: {
    gap: 14,
  },
  verticalCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardVisualWrap: {
    height: 140,
    backgroundColor: '#071D3F',
    position: 'relative',
  },
  cardGreenBadgeHeader: {
    flex: 1,
    backgroundColor: '#65A30D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  cardGreenBadgeText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  cardGreenBadgeSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  cardCoverPhoto: {
    width: '100%',
    height: '100%',
  },
  cardFloatingStatus: {
    position: 'absolute',
    top: 10,
    right: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  cardBody: {
    padding: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginBottom: 12,
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardEditBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  cardEditBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
  },
  paginationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexWrap: 'wrap',
    gap: 8,
  },
  paginationInfo: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pageArrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  activePageNum: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePageNumText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Modal Popup Styles (1:1 with Screenshot 5)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 16,
  },
  modalTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalCloseCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFormScroll: {
    maxHeight: 460,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#DC2626',
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  formSelectTrigger: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  formSelectVal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  statusDropdownOptions: {
    marginTop: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  statusOptionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  statusOptionItemActive: {
    backgroundColor: '#EFF6FF',
  },
  statusOptionText: {
    fontSize: 13,
    color: '#334155',
  },
  statusOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  // Upload preview area (Screenshot 5)
  imageUploadPreviewBox: {
    width: '100%',
    height: 150,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderStyle: 'dashed',
    position: 'relative',
    backgroundColor: '#F8FAFC',
  },
  modalGreenBadgePreview: {
    flex: 1,
    backgroundColor: '#65A30D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalGreenBadgeText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  modalPhotoPreview: {
    width: '100%',
    height: '100%',
  },
  modalUploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalUploadPlaceholderText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
  },
  changeOverlayPill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(7, 29, 63, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changeOverlayPillText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  // Update button in light green (Screenshot 5)
  modalFooterRow: {
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    alignItems: 'flex-end',
  },
  modalSubmitBtn: {
    backgroundColor: '#A3E635', // Lime/Light green like Screenshot 5
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 8,
    shadowColor: '#84CC16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  modalSubmitBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
  },
});
