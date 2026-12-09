import React, { useEffect, useState, useMemo } from 'react';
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
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminTransactionsAllScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [records, setRecords] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  useEffect(() => {
    adminDashboardApi.getAllTransactions(searchQuery).then((res) => {
      if (res?.success && res.data?.records) {
        setRecords(res.data.records);
      } else {
        setRecords([]);
      }
    });
  }, [searchQuery]);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(
      (item) =>
        (item.user && item.user.toLowerCase().includes(q)) ||
        (item.userEmail && item.userEmail.toLowerCase().includes(q)) ||
        (item.purpose && item.purpose.toLowerCase().includes(q)) ||
        (item.transactionId && item.transactionId.toLowerCase().includes(q)) ||
        (item.paymentMethod && item.paymentMethod.toLowerCase().includes(q)) ||
        (item.amount && item.amount.toLowerCase().includes(q))
    );
  }, [records, searchQuery]);

  const handleOpenInvoice = (item) => {
    setSelectedInvoice(item);
    setInvoiceModalVisible(true);
  };

  const handleDownloadInvoice = () => {
    Alert.alert(
      'Download Receipt',
      `Official receipt for ${selectedInvoice?.invoiceNumber || 'transaction'} downloaded successfully.`
    );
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
            <Text style={styles.headerTitle}>Manage Transaction</Text>
            <Text style={styles.headerSub}>Alumni Association Accounts & Logs</Text>
          </View>
          <TouchableOpacity style={styles.topBarBadge} activeOpacity={0.8}>
            <Ionicons name="shield-checkmark" size={13} color="#C89933" />
            <Text style={styles.topBarBadgeText}>PORTAL</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.pageHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>All Transaction</Text>
            <Text style={styles.pageSubTitle}>Complete log of all university alumni transactions</Text>
          </View>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="receipt" size={13} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              All ({records.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transactions-pending')}
            activeOpacity={0.8}
          >
            <Ionicons name="time-outline" size={13} color="#64748B" />
            <Text style={styles.tabBtnText}>Pending</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transactions-event')}
            activeOpacity={0.8}
          >
            <Ionicons name="calendar-outline" size={13} color="#64748B" />
            <Text style={styles.tabBtnText}>Event</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transactions-membership')}
            activeOpacity={0.8}
          >
            <Ionicons name="card-outline" size={13} color="#64748B" />
            <Text style={styles.tabBtnText}>Membership</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.controlsRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search here"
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
                  <Text style={[styles.thCell, { width: 160 }]}>USER</Text>
                  <Text style={[styles.thCell, { width: 260 }]}>PURPOSE</Text>
                  <Text style={[styles.thCell, { width: 170 }]}>TRANSACTION ID</Text>
                  <Text style={[styles.thCell, { width: 160 }]}>PAYMENT METHOD</Text>
                  <Text style={[styles.thCell, { width: 160 }]}>DATE AND TIME</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>AMOUNT</Text>
                  <Text style={[styles.thCell, { width: 80, textAlign: 'center' }]}>ACTION</Text>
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
                      
                      <View style={[styles.tdCell, { width: 160 }]}>
                        <Text style={styles.userNameTableText}>{item.user}</Text>
                        <Text style={styles.userEmailTableText} numberOfLines={1}>
                          {item.userEmail}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 260 }]}>
                        <Text style={styles.purposeTableText} numberOfLines={2}>
                          {item.purpose}
                        </Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 170 }]}>
                        <View style={styles.txnIdPill}>
                          <Text style={styles.txnIdText}>{item.transactionId}</Text>
                        </View>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 160 }]}>
                        <Text style={styles.paymentMethodText}>{item.paymentMethod}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 160 }]}>
                        <Text style={styles.dateTimeText}>{item.dateAndTime}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <Text style={styles.amountTableText}>{item.amount}</Text>
                      </View>

                      
                      <View
                        style={[
                          styles.tdCell,
                          { width: 80, alignItems: 'center', justifyContent: 'center' },
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenInvoice(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="receipt-outline" size={15} color="#0B3B82" />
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
                <Ionicons name="receipt-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Transactions Found</Text>
                <Text style={styles.emptyCardSubtitle}>No records match your query.</Text>
              </View>
            ) : (
              filteredList.slice(0, entriesPerPage).map((item) => (
                <View key={item.id} style={styles.cardItem}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.userAvatarWrap}>
                      <Ionicons name="person" size={18} color="#0B3B82" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.cardUserName}>{item.user}</Text>
                      <Text style={styles.cardUserEmail}>{item.userEmail}</Text>
                    </View>
                    <View style={styles.amountBadge}>
                      <Text style={styles.amountBadgeText}>{item.amount}</Text>
                    </View>
                  </View>

                  <Text style={styles.cardPurposeText}>{item.purpose}</Text>

                  <View style={styles.cardMetaGrid}>
                    <View style={styles.metaCol}>
                      <Text style={styles.metaLabel}>TRANSACTION ID</Text>
                      <Text style={styles.metaValue}>{item.transactionId}</Text>
                    </View>
                    <View style={styles.metaCol}>
                      <Text style={styles.metaLabel}>PAYMENT METHOD</Text>
                      <Text style={styles.metaValue}>{item.paymentMethod}</Text>
                    </View>
                    <View style={[styles.metaCol, { width: '100%', marginTop: 6 }]}>
                      <Text style={styles.metaLabel}>DATE & TIME</Text>
                      <Text style={styles.metaValue}>{item.dateAndTime}</Text>
                    </View>
                  </View>

                  <View style={styles.cardFooterRow}>
                    <View style={styles.statusSuccessBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#166534" />
                      <Text style={styles.statusSuccessText}>Success</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.viewInvoiceBtn}
                      onPress={() => handleOpenInvoice(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="receipt-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.viewInvoiceBtnText}>View Receipt</Text>
                    </TouchableOpacity>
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
        visible={invoiceModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setInvoiceModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setInvoiceModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            {selectedInvoice && (
              <>
                <View style={styles.modalHeaderRow}>
                  <View>
                    <Text style={styles.modalHeaderTitle}>Transaction Receipt</Text>
                    <Text style={styles.modalHeaderSub}>
                      {selectedInvoice.invoiceNumber || 'Official Invoice'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setInvoiceModalVisible(false)}
                  >
                    <Ionicons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={{ maxHeight: SCREEN_WIDTH * 1.3 }}
                  contentContainerStyle={styles.modalBody}
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.receiptHeader}>
                    <View style={styles.receiptSealWrap}>
                      <Ionicons name="shield-checkmark" size={24} color="#0B3B82" />
                    </View>
                    <Text style={styles.receiptUniName}>VCSG UUHF ALUMNI ASSOCIATION</Text>
                    <Text style={styles.receiptSub}>Official Payment Confirmation</Text>
                    <Text style={styles.receiptAmount}>{selectedInvoice.amount}</Text>
                    <View style={styles.statusSuccessBadge}>
                      <Ionicons name="checkmark-circle" size={13} color="#166534" />
                      <Text style={styles.statusSuccessText}>Payment Verified</Text>
                    </View>
                  </View>

                  <View style={styles.receiptDetailsCard}>
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptRowLabel}>Paid By</Text>
                      <Text style={styles.receiptRowValue}>{selectedInvoice.user}</Text>
                    </View>
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptRowLabel}>Email Address</Text>
                      <Text style={styles.receiptRowValue}>{selectedInvoice.userEmail}</Text>
                    </View>
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptRowLabel}>Purpose</Text>
                      <Text style={[styles.receiptRowValue, { maxWidth: '60%' }]}>
                        {selectedInvoice.purpose}
                      </Text>
                    </View>
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptRowLabel}>Transaction ID</Text>
                      <Text style={styles.receiptRowValueCode}>{selectedInvoice.transactionId}</Text>
                    </View>
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptRowLabel}>Payment Method</Text>
                      <Text style={styles.receiptRowValue}>{selectedInvoice.paymentMethod}</Text>
                    </View>
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptRowLabel}>Date & Time</Text>
                      <Text style={styles.receiptRowValue}>{selectedInvoice.dateAndTime}</Text>
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.modalFooterRow}>
                  <TouchableOpacity
                    style={styles.modalCancelBtn}
                    onPress={() => setInvoiceModalVisible(false)}
                  >
                    <Text style={styles.modalCancelBtnText}>Close</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.savePrimaryBtn}
                    onPress={handleDownloadInvoice}
                  >
                    <Ionicons name="download-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.savePrimaryBtnText}>Download PDF</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
    gap: 3,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 4,
  },
  tabBtnActive: {
    backgroundColor: '#0B3B82',
  },
  tabBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 0,
  },

  // View Mode Toggle (Cards vs Table)
  viewToggleBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 2,
    marginBottom: 14,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 6,
    gap: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#F1F5F9',
  },
  viewToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    marginBottom: 16,
  },
  tableScrollHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  tableScrollHintText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1.5,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  thCell: {
    fontSize: 11,
    fontWeight: '800',
    color: '#071D3F',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tableRowEven: {
    backgroundColor: '#FBFDFF',
  },
  tdCell: {
    justifyContent: 'center',
    paddingRight: 8,
  },
  userNameTableText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  userEmailTableText: {
    fontSize: 11,
    color: '#64748B',
  },
  purposeTableText: {
    fontSize: 13,
    color: '#334155',
  },
  txnIdPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  txnIdText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  paymentMethodText: {
    fontSize: 12,
    color: '#475569',
  },
  dateTimeText: {
    fontSize: 12,
    color: '#64748B',
  },
  amountTableText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#166534',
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
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    width: 900,
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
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
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatarWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  cardUserName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardUserEmail: {
    fontSize: 11,
    color: '#64748B',
  },
  amountBadge: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  amountBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#166534',
  },
  cardPurposeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 10,
    marginBottom: 8,
  },
  cardMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    gap: 8,
  },
  metaCol: {
    width: '48%',
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  metaValue: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
    marginTop: 1,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statusSuccessBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusSuccessText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  viewInvoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewInvoiceBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  emptyCardState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },

  // Pagination
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  paginationText: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pageBtnDisabled: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNumberActive: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNumberActiveText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalHeaderSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    padding: 20,
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  receiptSealWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  receiptUniName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.8,
  },
  receiptSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  receiptAmount: {
    fontSize: 26,
    fontWeight: '900',
    color: '#166534',
    marginVertical: 8,
  },
  receiptDetailsCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 10,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptRowLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  receiptRowValue: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  receiptRowValueCode: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  modalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  savePrimaryBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 8,
  },
  savePrimaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
