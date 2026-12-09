import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { campaignApi } from '../services/api/campaignApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function MyDonationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLoggedIn } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const loadDonations = useCallback(async (isRefresh = false) => {
    if (!isLoggedIn) {
      setDonations([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await campaignApi.getMyDonations();
      const list = res?.data || [];
      setDonations(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('Failed to load my donations:', err);
      setDonations([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  const totalDonated = useMemo(() => {
    return donations.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0);
  }, [donations]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/campaigns');
    }
  };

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
            <Text style={styles.headerTitle}>My Giving History</Text>
            <Text style={styles.headerSub}>Endowment Contributions & Receipts</Text>
          </View>

          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => router.push('/campaigns')}
            activeOpacity={0.7}
          >
            <Ionicons name="heart" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.exploreBtnText}>Campaigns</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDonations(true)}
            colors={['#0B3B82']}
            tintColor="#0B3B82"
          />
        }
      >
        
        {isLoggedIn && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryTopRow}>
              <View>
                <Text style={styles.summaryLabel}>Lifetime Institutional Giving</Text>
                <Text style={styles.summaryAmount}>₹{totalDonated.toLocaleString()}</Text>
              </View>
              <View style={styles.summaryBadge}>
                <Ionicons name="ribbon" size={20} color="#C89933" />
                <Text style={styles.summaryBadgeText}>Patron</Text>
              </View>
            </View>

            <View style={styles.summaryStatsRow}>
              <View style={styles.summaryStatItem}>
                <Text style={styles.summaryStatNum}>{donations.length}</Text>
                <Text style={styles.summaryStatLabel}>Initiatives Supported</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.summaryStatItem}>
                <Text style={styles.summaryStatNum}>100%</Text>
                <Text style={styles.summaryStatLabel}>Direct Impact</Text>
              </View>
            </View>
          </View>
        )}

        
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0B3B82" />
            <Text style={styles.loadingText}>Loading donation records...</Text>
          </View>
        ) : !isLoggedIn ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="lock-closed-outline" size={40} color="#0B3B82" />
            </View>
            <Text style={styles.emptyTitle}>Sign In Required</Text>
            <Text style={styles.emptySubtitle}>
              Please sign in to view your institutional contribution history and download tax receipts.
            </Text>
            <TouchableOpacity
              style={styles.signInBtn}
              onPress={() => router.push('/login')}
              activeOpacity={0.8}
            >
              <Text style={styles.signInBtnText}>Sign In Now</Text>
            </TouchableOpacity>
          </View>
        ) : donations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="heart-outline" size={42} color="#CBD5E1" />
            </View>
            <Text style={styles.emptyTitle}>No Giving Records Yet</Text>
            <Text style={styles.emptySubtitle}>
              You have not contributed to any university campaigns yet. Support scholarships or research labs today.
            </Text>
            <TouchableOpacity
              style={styles.exploreCampaignsBtn}
              onPress={() => router.push('/campaigns')}
              activeOpacity={0.85}
            >
              <Ionicons name="compass-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.exploreCampaignsBtnText}>Explore Active Campaigns</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.donationsList}>
            <Text style={styles.sectionHeading}>Contribution Records</Text>

            {donations.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.donationCard}
                onPress={() => setSelectedReceipt(item)}
                activeOpacity={0.85}
              >
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardIconBox}>
                    <Ionicons name="heart-circle" size={24} color="#059669" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.campaign_title}
                    </Text>
                    <Text style={styles.cardDate}>{item.date}</Text>
                  </View>
                  <Text style={styles.cardAmount}>{item.amount_formatted}</Text>
                </View>

                <View style={styles.cardFooterRow}>
                  <View style={styles.tnxBadge}>
                    <Text style={styles.tnxText}>{item.transaction_id}</Text>
                  </View>

                  <View style={styles.statusPill}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>{item.status}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.viewReceiptLink}
                    onPress={() => setSelectedReceipt(item)}
                  >
                    <Text style={styles.viewReceiptLinkText}>Receipt</Text>
                    <Ionicons name="chevron-forward" size={13} color="#0B3B82" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      
      <Modal
        visible={Boolean(selectedReceipt)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedReceipt(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.receiptCard}>
            <View style={styles.receiptHeader}>
              <View>
                <Text style={styles.receiptUniversityName}>VCSG UUHF</Text>
                <Text style={styles.receiptOfficialTitle}>Official Contribution Receipt</Text>
              </View>
              <TouchableOpacity
                style={styles.closeReceiptBtn}
                onPress={() => setSelectedReceipt(null)}
              >
                <Ionicons name="close" size={20} color="#0F172A" />
              </TouchableOpacity>
            </View>

            <View style={styles.receiptAmountRow}>
              <Text style={styles.receiptAmountLabel}>Amount Contributed</Text>
              <Text style={styles.receiptAmountBig}>{selectedReceipt?.amount_formatted}</Text>
            </View>

            <View style={styles.receiptDetailsList}>
              <View style={styles.receiptDetailRow}>
                <Text style={styles.receiptDetailLabel}>Campaign / Fund</Text>
                <Text style={styles.receiptDetailValue} numberOfLines={2}>
                  {selectedReceipt?.campaign_title}
                </Text>
              </View>

              <View style={styles.receiptDetailRow}>
                <Text style={styles.receiptDetailLabel}>Transaction ID</Text>
                <Text style={styles.receiptDetailValue}>{selectedReceipt?.transaction_id}</Text>
              </View>

              <View style={styles.receiptDetailRow}>
                <Text style={styles.receiptDetailLabel}>Date & Time</Text>
                <Text style={styles.receiptDetailValue}>{selectedReceipt?.date}</Text>
              </View>

              <View style={styles.receiptDetailRow}>
                <Text style={styles.receiptDetailLabel}>Status</Text>
                <Text style={[styles.receiptDetailValue, { color: '#059669', fontWeight: '800' }]}>
                  {selectedReceipt?.status}
                </Text>
              </View>

              {Boolean(selectedReceipt?.comment) && (
                <View style={styles.receiptDetailRow}>
                  <Text style={styles.receiptDetailLabel}>Donor Note</Text>
                  <Text style={styles.receiptDetailValue} numberOfLines={2}>
                    "{selectedReceipt?.comment}"
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.taxExemptionNotice}>
              <Ionicons name="shield-checkmark" size={16} color="#065F46" style={{ marginRight: 6 }} />
              <Text style={styles.taxExemptionNoticeText}>
                Eligible for institutional exemption under Uttarakhand State University Act.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.doneReceiptBtn}
              onPress={() => setSelectedReceipt(null)}
              activeOpacity={0.85}
            >
              <Text style={styles.doneReceiptBtnText}>Close Receipt</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 1,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  summaryCard: {
    backgroundColor: '#071D3F',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#0E2E5C',
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#93C5FD',
    fontWeight: '600',
  },
  summaryAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  summaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  summaryBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#C89933',
  },
  summaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  summaryStatItem: {
    alignItems: 'center',
  },
  summaryStatNum: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summaryStatLabel: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: '#64748B',
  },
  emptyContainer: {
    paddingVertical: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 24,
    marginBottom: 18,
    lineHeight: 18,
  },
  signInBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  signInBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  exploreCampaignsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  exploreCampaignsBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  donationsList: {
    gap: 10,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  donationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardDate: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  cardAmount: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0B3B82',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  tnxBadge: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tnxText: {
    fontSize: 10.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    color: '#475569',
    fontWeight: '600',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22C55E',
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#15803D',
  },
  viewReceiptLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewReceiptLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
    marginRight: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 12,
    marginBottom: 14,
  },
  receiptUniversityName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  receiptOfficialTitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  closeReceiptBtn: {
    padding: 4,
  },
  receiptAmountRow: {
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    marginBottom: 14,
  },
  receiptAmountLabel: {
    fontSize: 11.5,
    color: '#64748B',
  },
  receiptAmountBig: {
    fontSize: 26,
    fontWeight: '800',
    color: '#059669',
    marginTop: 2,
  },
  receiptDetailsList: {
    gap: 8,
    marginBottom: 14,
  },
  receiptDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptDetailLabel: {
    fontSize: 11.5,
    color: '#64748B',
  },
  receiptDetailValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    maxWidth: '60%',
    textAlign: 'right',
  },
  taxExemptionNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  taxExemptionNoticeText: {
    flex: 1,
    fontSize: 11,
    color: '#065F46',
    lineHeight: 15,
  },
  doneReceiptBtn: {
    backgroundColor: '#0B3B82',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  doneReceiptBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13.5,
  },
});
