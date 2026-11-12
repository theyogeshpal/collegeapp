import React, { useState, useMemo } from 'react';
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
  Linking,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INITIAL_RECRUIT_CAMPUS_LEADS } from '../../constants/csrData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminRecruitCampusScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [inquiries, setInquiries] = useState(INITIAL_RECRUIT_CAMPUS_LEADS);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  // Search filter
  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return inquiries;
    const q = searchQuery.toLowerCase().trim();
    return inquiries.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.batch.toLowerCase().includes(q) ||
        item.contactNo.includes(q) ||
        item.message.toLowerCase().includes(q)
    );
  }, [inquiries, searchQuery]);

  // Actions
  const handleCall = (phone) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('Phone Dialer', `Please call recruiter directly at: ${phone}`);
    });
  };

  const handleEmail = (email, name) => {
    if (!email) return;
    Linking.openURL(
      `mailto:${email}?subject=VCSG%20UUHF%20Campus%20Recruitment%20Follow-up&body=Dear%20${encodeURIComponent(name)},`
    ).catch(() => {
      Alert.alert('Email Client', `Please email recruiter directly at: ${email}`);
    });
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Recruitment Request',
      `Are you sure you want to delete the campus recruitment lead from "${item.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setInquiries((prev) => prev.filter((i) => i.id !== item.id));
            Alert.alert('Deleted', 'Recruitment inquiry deleted successfully.');
          },
        },
      ]
    );
  };

  const handleOpenDetails = (item) => {
    setSelectedInquiry(item);
    setDetailsModalVisible(true);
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
            <Text style={styles.headerPageTitle}>Recruit Campus Leads</Text>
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
        {/* Breadcrumb & Web URL Banner */}
        <View style={styles.subHeaderBanner}>
          <View style={styles.breadcrumbRow}>
            <Ionicons name="home-outline" size={13} color="#64748B" />
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbMuted}>Dashboard</Text>
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbActive}>Recruit Campus</Text>
          </View>
          <Text style={styles.pageTitle}>Recruit Campus</Text>
          <Text style={styles.pageSubtitle}>alumni.vcsguuhf.ac.in/admin/recruit_campus/index</Text>
        </View>

        {/* Card Container for Data Table */}
        <View style={styles.tableCardContainer}>
          {/* Controls Bar: Search + Show Entries + View Toggle */}
          <View style={styles.controlsBar}>
            {/* Search Input matching Screenshot 2 */}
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

          {/* Entries dropdown menu */}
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
              Showing {filteredList.length === 0 ? 0 : 1} to {Math.min(filteredList.length, entriesPerPage)} of{' '}
              {filteredList.length} entries
            </Text>
            {searchQuery.trim().length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchPill}>
                <Text style={styles.clearSearchPillText}>Clear Filter</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* VIEW MODE A: TABLE VIEW (Horizontal Scroll, 1:1 match with Screenshot 2) */}
          {viewMode === 'table' ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScrollHorizontal}>
              <View style={styles.tableContainer}>
                {/* Table Header Row matching Screenshot 2 */}
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { width: 80 }]}>Batch</Text>
                  <Text style={[styles.thCell, { width: 140 }]}>Name</Text>
                  <Text style={[styles.thCell, { width: 180 }]}>Email Id</Text>
                  <Text style={[styles.thCell, { width: 130 }]}>Contact No.</Text>
                  <Text style={[styles.thCell, { width: 220 }]}>Message</Text>
                  <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>Action</Text>
                </View>

                {/* Table Body */}
                {filteredList.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Ionicons name="document-text-outline" size={32} color="#CBD5E1" />
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredList.slice(0, entriesPerPage).map((item, index) => (
                    <View
                      key={item.id}
                      style={[styles.tableDataRow, index % 2 === 1 && styles.tableDataRowAlt]}
                    >
                      <View style={[styles.tdCellWrap, { width: 80 }]}>
                        <View style={styles.batchBadge}>
                          <Text style={styles.batchBadgeText}>{item.batch}</Text>
                        </View>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 140 }]}>
                        <Text style={styles.recruiterNameText} numberOfLines={1}>
                          {item.name}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={[styles.tdCellWrap, { width: 180 }]}
                        onPress={() => handleEmail(item.email, item.name)}
                      >
                        <Text style={styles.linkText} numberOfLines={1}>
                          {item.email}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tdCellWrap, { width: 130 }]}
                        onPress={() => handleCall(item.contactNo)}
                      >
                        <Text style={styles.phoneText} numberOfLines={1}>
                          {item.contactNo}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tdCellWrap, { width: 220 }]}
                        onPress={() => handleOpenDetails(item)}
                      >
                        <Text style={styles.messageSnippet} numberOfLines={2}>
                          {item.message}
                        </Text>
                      </TouchableOpacity>

                      <View style={[styles.tdCellWrap, { width: 100, justifyContent: 'center', flexDirection: 'row', gap: 6 }]}>
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenDetails(item)}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        >
                          <Ionicons name="eye-outline" size={17} color="#0B3B82" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.actionIconBtn, { backgroundColor: '#FEE2E2' }]}
                          onPress={() => handleDelete(item)}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                        >
                          <Ionicons name="trash-outline" size={16} color="#DC2626" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          ) : (
            /* VIEW MODE B: CARD VIEW (Mobile-Optimized) */
            <View style={styles.cardsListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="file-tray-outline" size={42} color="#CBD5E1" />
                  <Text style={styles.emptyCardTitle}>No Recruitment Inquiries</Text>
                  <Text style={styles.emptyCardSubtitle}>No matching campus recruitment requests found.</Text>
                </View>
              ) : (
                filteredList.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.inquiryCard}>
                    {/* Card Header: Recruiter Name + Batch */}
                    <View style={styles.cardHeaderRow}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.cardRecruiterName}>{item.name}</Text>
                        <View style={styles.batchTagRow}>
                          <Ionicons name="school-outline" size={12} color="#0B3B82" />
                          <Text style={styles.cardBatchText}>Batch: {item.batch}</Text>
                          {item.date && (
                            <>
                              <Text style={styles.cardDot}>•</Text>
                              <Ionicons name="calendar-outline" size={11} color="#64748B" />
                              <Text style={styles.cardDateText}>{item.date}</Text>
                            </>
                          )}
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.cardDeleteBtn}
                        onPress={() => handleDelete(item)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="trash-outline" size={16} color="#DC2626" />
                      </TouchableOpacity>
                    </View>

                    {/* Contact Channels */}
                    <View style={styles.contactDetailsBox}>
                      <TouchableOpacity
                        style={styles.contactRowItem}
                        onPress={() => handleEmail(item.email, item.name)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="mail" size={14} color="#0B3B82" />
                        <Text style={styles.contactRowText} numberOfLines={1}>
                          {item.email}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.contactRowItem}
                        onPress={() => handleCall(item.contactNo)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="call" size={14} color="#059669" />
                        <Text style={[styles.contactRowText, { color: '#059669', fontWeight: '600' }]}>
                          {item.contactNo}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Message Preview */}
                    <View style={styles.messageBox}>
                      <Text style={styles.messageLabel}>REQUIREMENT & MESSAGE:</Text>
                      <Text style={styles.cardMessageText} numberOfLines={3}>
                        "{item.message}"
                      </Text>
                    </View>

                    {/* Bottom Action Bar */}
                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.quickCallBtn}
                        onPress={() => handleCall(item.contactNo)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="call-outline" size={14} color="#FFFFFF" />
                        <Text style={styles.quickCallBtnText}>Call Recruiter</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.quickEmailBtn}
                        onPress={() => handleEmail(item.email, item.name)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="mail-outline" size={14} color="#0B3B82" />
                        <Text style={styles.quickEmailBtnText}>Send Email</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.quickViewBtn}
                        onPress={() => handleOpenDetails(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="eye-outline" size={15} color="#071D3F" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}

          {/* Footer Pagination match with Screenshot 2 */}
          <View style={styles.paginationFooter}>
            <Text style={styles.paginationInfo}>
              Showing {filteredList.length === 0 ? 0 : 1} to {Math.min(filteredList.length, entriesPerPage)} of{' '}
              {filteredList.length} entries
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

      {/* INQUIRY DETAILS MODAL */}
      <Modal
        visible={detailsModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDetailsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Recruiter Details</Text>
                <Text style={styles.modalSub}>VCSG UUHF Placement Inquiry</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setDetailsModalVisible(false)}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {selectedInquiry && (
              <ScrollView style={styles.modalBodyScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.modalFieldRow}>
                  <Text style={styles.modalFieldLabel}>Recruiter / Alumni Name:</Text>
                  <Text style={styles.modalFieldValueBold}>{selectedInquiry.name}</Text>
                </View>

                <View style={styles.modalFieldRow}>
                  <Text style={styles.modalFieldLabel}>Target Batch / Discipline:</Text>
                  <View style={styles.batchBadgeModal}>
                    <Text style={styles.batchBadgeModalText}>Batch {selectedInquiry.batch}</Text>
                  </View>
                </View>

                <View style={styles.modalFieldRow}>
                  <Text style={styles.modalFieldLabel}>Email Address:</Text>
                  <TouchableOpacity onPress={() => handleEmail(selectedInquiry.email, selectedInquiry.name)}>
                    <Text style={styles.modalLinkText}>{selectedInquiry.email}</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.modalFieldRow}>
                  <Text style={styles.modalFieldLabel}>Contact Number:</Text>
                  <TouchableOpacity onPress={() => handleCall(selectedInquiry.contactNo)}>
                    <Text style={styles.modalPhoneText}>{selectedInquiry.contactNo}</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.modalMessageCard}>
                  <Text style={styles.modalFieldLabel}>Hiring Proposal & Requirements:</Text>
                  <Text style={styles.modalMessageBody}>{selectedInquiry.message}</Text>
                </View>

                {/* Dial / Action options in modal */}
                <View style={styles.modalActionButtonsRow}>
                  <TouchableOpacity
                    style={styles.modalCallBtn}
                    onPress={() => {
                      setDetailsModalVisible(false);
                      handleCall(selectedInquiry.contactNo);
                    }}
                  >
                    <Ionicons name="call" size={16} color="#FFFFFF" />
                    <Text style={styles.modalCallBtnText}>Call Now</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.modalEmailBtn}
                    onPress={() => {
                      setDetailsModalVisible(false);
                      handleEmail(selectedInquiry.email, selectedInquiry.name);
                    }}
                  >
                    <Ionicons name="mail" size={16} color="#0B3B82" />
                    <Text style={styles.modalEmailBtnText}>Send Email</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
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
  // Table View Styles
  tableScrollHorizontal: {
    marginBottom: 12,
  },
  tableContainer: {
    minWidth: 830,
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
  batchBadge: {
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  batchBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  recruiterNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  linkText: {
    fontSize: 12,
    color: '#0284C7',
    textDecorationLine: 'underline',
  },
  phoneText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  messageSnippet: {
    fontSize: 12,
    color: '#475569',
  },
  actionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableState: {
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 8,
  },
  // Card View Styles
  cardsListContainer: {
    gap: 12,
  },
  inquiryCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cardRecruiterName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  batchTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  cardBatchText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  cardDot: {
    color: '#94A3B8',
    marginHorizontal: 4,
  },
  cardDateText: {
    fontSize: 11,
    color: '#64748B',
  },
  cardDeleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    gap: 6,
  },
  contactRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactRowText: {
    fontSize: 13,
    color: '#334155',
  },
  messageBox: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FEF3C7',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  messageLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  cardMessageText: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quickCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  quickCallBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  quickEmailBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  quickEmailBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  quickViewBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
    marginTop: 10,
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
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
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContentCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBodyScroll: {
    maxHeight: 460,
  },
  modalFieldRow: {
    marginBottom: 12,
  },
  modalFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  modalFieldValueBold: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  batchBadgeModal: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  batchBadgeModalText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalLinkText: {
    fontSize: 14,
    color: '#0284C7',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  modalPhoneText: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '700',
  },
  modalMessageCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalMessageBody: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
    marginTop: 4,
  },
  modalActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  modalCallBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalEmailBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  modalEmailBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B3B82',
  },
});
