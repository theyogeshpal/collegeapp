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
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminTransactionsPendingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [pendingList, setPendingList] = useState([]);

  useEffect(() => {
    adminDashboardApi.getPendingTransactions(searchQuery).then((res) => {
      if (res?.success && res.data?.records) {
        setPendingList(res.data.records);
      } else {
        setPendingList([]);
      }
    });
  }, [searchQuery]);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage] = useState(10);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  // Slip / Receipt Preview Modal
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [slipModalVisible, setSlipModalVisible] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return pendingList;
    const q = searchQuery.toLowerCase().trim();
    return pendingList.filter(
      (item) =>
        (item.user && item.user.toLowerCase().includes(q)) ||
        (item.type && item.type.toLowerCase().includes(q)) ||
        (item.amount && item.amount.toLowerCase().includes(q)) ||
        (item.transactionInfo && item.transactionInfo.toLowerCase().includes(q)) ||
        (item.status && item.status.toLowerCase().includes(q))
    );
  }, [pendingList, searchQuery]);

  const handleApprove = (item) => {
    Alert.alert(
      'Approve Payment',
      `Are you sure you want to approve the pending payment of ${item.amount} from ${item.user}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              await adminDashboardApi.updateTransactionStatus(item.id, 1);
              setPendingList((prev) => prev.filter((p) => p.id !== item.id));
              Alert.alert(
                'Payment Approved',
                `Payment of ${item.amount} from ${item.user} has been marked as verified.`
              );
            } catch {
              Alert.alert('Error', 'Failed to approve transaction on server.');
            }
          },
        },
      ]
    );
  };

  const handleReject = (item) => {
    Alert.alert(
      'Reject Payment',
      `Reject offline payment request from ${item.user}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminDashboardApi.updateTransactionStatus(item.id, 2);
              setPendingList((prev) => prev.filter((p) => p.id !== item.id));
              Alert.alert('Payment Rejected', 'The pending transaction has been rejected.');
            } catch {
              Alert.alert('Error', 'Failed to reject transaction on server.');
            }
          },
        },
      ]
    );
  };

  const handleOpenSlip = (item) => {
    setSelectedSlip(item);
    setSlipModalVisible(true);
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
            <Text style={styles.pageTitle}>Pending Transaction</Text>
            <Text style={styles.pageSubTitle}>Review and verify offline / manual payments</Text>
          </View>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transactions-all')}
            activeOpacity={0.8}
          >
            <Ionicons name="receipt-outline" size={13} color="#64748B" />
            <Text style={styles.tabBtnText}>All</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="time" size={13} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Pending ({pendingList.length})
            </Text>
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
              placeholder="Search pending transaction..."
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
                  <Text style={[styles.thCell, { width: 120 }]}>TYPE</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>AMOUNT</Text>
                  <Text style={[styles.thCell, { width: 160 }]}>CREATED AT</Text>
                  <Text style={[styles.thCell, { width: 110 }]}>STATUS</Text>
                  <Text style={[styles.thCell, { width: 240 }]}>TRANSACTION INFO</Text>
                  <Text style={[styles.thCell, { width: 120, textAlign: 'center' }]}>ACTION</Text>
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

                      
                      <View style={[styles.tdCell, { width: 120 }]}>
                        <View style={styles.typeBadge}>
                          <Text style={styles.typeBadgeText}>{item.type}</Text>
                        </View>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <Text style={styles.amountTableText}>{item.amount}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 160 }]}>
                        <Text style={styles.dateTimeText}>{item.createdAt}</Text>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 110 }]}>
                        <View style={styles.statusPendingBadge}>
                          <Text style={styles.statusPendingText}>{item.status}</Text>
                        </View>
                      </View>

                      
                      <View style={[styles.tdCell, { width: 240 }]}>
                        <Text style={styles.txnInfoTableText} numberOfLines={2}>
                          {item.transactionInfo}
                        </Text>
                      </View>

                      
                      <View
                        style={[
                          styles.tdCell,
                          {
                            width: 120,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={[styles.actionIconBtn, { backgroundColor: '#DCFCE7' }]}
                          onPress={() => handleApprove(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="checkmark" size={15} color="#166534" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.actionIconBtn, { backgroundColor: '#FEE2E2' }]}
                          onPress={() => handleReject(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="close" size={15} color="#DC2626" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenSlip(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye-outline" size={15} color="#0B3B82" />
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
                <Ionicons name="time-outline" size={44} color="#CBD5E1" style={{ marginBottom: 8 }} />
                <Text style={styles.emptyCardTitle}>No Pending Transactions</Text>
                <Text style={styles.emptyCardSubtitle}>All payment requests have been verified.</Text>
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

                  <View style={styles.cardTypeRow}>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{item.type}</Text>
                    </View>
                    <View style={styles.statusPendingBadge}>
                      <Text style={styles.statusPendingText}>{item.status}</Text>
                    </View>
                  </View>

                  <View style={styles.cardTxnInfoBox}>
                    <Ionicons name="information-circle-outline" size={15} color="#0B3B82" />
                    <Text style={styles.cardTxnInfoText}>{item.transactionInfo}</Text>
                  </View>

                  <Text style={styles.cardDateSubText}>Requested on: {item.createdAt}</Text>

                  <View style={styles.cardFooterRow}>
                    <TouchableOpacity
                      style={styles.viewSlipBtn}
                      onPress={() => handleOpenSlip(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="document-text-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.viewSlipBtnText}>View Slip</Text>
                    </TouchableOpacity>

                    <View style={styles.cardActionGroup}>
                      <TouchableOpacity
                        style={styles.cardRejectBtn}
                        onPress={() => handleReject(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close" size={14} color="#DC2626" style={{ marginRight: 2 }} />
                        <Text style={styles.cardRejectBtnText}>Reject</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.cardApproveBtn}
                        onPress={() => handleApprove(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" style={{ marginRight: 2 }} />
                        <Text style={styles.cardApproveBtnText}>Approve</Text>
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
        visible={slipModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setSlipModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSlipModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            {selectedSlip && (
              <>
                <View style={styles.modalHeaderRow}>
                  <View>
                    <Text style={styles.modalHeaderTitle}>Offline Payment Verification</Text>
                    <Text style={styles.modalHeaderSub}>Bank Transfer / Counter Deposit</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={() => setSlipModalVisible(false)}
                  >
                    <Ionicons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={{ maxHeight: SCREEN_WIDTH * 1.3 }}
                  contentContainerStyle={styles.modalBody}
                  showsVerticalScrollIndicator={false}
                >
                  {selectedSlip.referenceSlip && (
                    <View style={styles.slipImageContainer}>
                      <Image
                        source={{ uri: selectedSlip.referenceSlip }}
                        style={styles.slipImage}
                        resizeMode="cover"
                      />
                    </View>
                  )}

                  <View style={styles.slipDetailsBox}>
                    <View style={styles.slipRow}>
                      <Text style={styles.slipLabel}>Applicant</Text>
                      <Text style={styles.slipValue}>{selectedSlip.user}</Text>
                    </View>
                    <View style={styles.slipRow}>
                      <Text style={styles.slipLabel}>Email</Text>
                      <Text style={styles.slipValue}>{selectedSlip.userEmail}</Text>
                    </View>
                    <View style={styles.slipRow}>
                      <Text style={styles.slipLabel}>Purpose / Fee</Text>
                      <Text style={styles.slipValue}>{selectedSlip.purpose}</Text>
                    </View>
                    <View style={styles.slipRow}>
                      <Text style={styles.slipLabel}>Amount Paid</Text>
                      <Text style={[styles.slipValue, { color: '#166534', fontWeight: '800' }]}>
                        {selectedSlip.amount}
                      </Text>
                    </View>
                    <View style={styles.slipRow}>
                      <Text style={styles.slipLabel}>Bank / Reference Details</Text>
                      <Text style={[styles.slipValue, { maxWidth: '55%' }]}>
                        {selectedSlip.transactionInfo}
                      </Text>
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.modalFooterRow}>
                  <TouchableOpacity
                    style={styles.modalRejectBtn}
                    onPress={() => {
                      setSlipModalVisible(false);
                      handleReject(selectedSlip);
                    }}
                  >
                    <Ionicons name="close" size={14} color="#DC2626" style={{ marginRight: 4 }} />
                    <Text style={styles.modalRejectBtnText}>Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalApproveBtn}
                    onPress={() => {
                      setSlipModalVisible(false);
                      handleApprove(selectedSlip);
                    }}
                  >
                    <Ionicons name="checkmark" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                    <Text style={styles.modalApproveBtnText}>Approve Payment</Text>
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
  typeBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E40AF',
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
  statusPendingBadge: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  statusPendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  txnInfoTableText: {
    fontSize: 11.5,
    color: '#475569',
  },
  actionIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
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
    width: 950,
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
  cardTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  cardTxnInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  cardTxnInfoText: {
    flex: 1,
    fontSize: 12,
    color: '#334155',
    fontWeight: '500',
  },
  cardDateSubText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 6,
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
  viewSlipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewSlipBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  cardActionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardRejectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  cardRejectBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#DC2626',
  },
  cardApproveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#166534',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  cardApproveBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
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
    fontSize: 16,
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
  slipImageContainer: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    marginBottom: 14,
  },
  slipImage: {
    width: '100%',
    height: '100%',
  },
  slipDetailsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 10,
  },
  slipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  slipLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  slipValue: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0F172A',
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
  modalRejectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  modalRejectBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  modalApproveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#166534',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 8,
  },
  modalApproveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
