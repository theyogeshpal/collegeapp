import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  RefreshControl,
  TextInput,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const [metrics, setMetrics] = useState({
    total_alumni: 0,
    current_members: 0,
    upcoming_events: 0,
    members_this_month: 0,
    transaction_this_month: '0.00',
  });

  const [pendingList, setPendingList] = useState([
    { key: 'event', name: 'Event', pendingCount: 0, route: '/admin/event-pending' },
    { key: 'share_opportunities', name: 'Share Opportunities', pendingCount: 0, route: '/admin/opportunity-pending' },
    { key: 'story', name: 'Story', pendingCount: 0, route: '/admin/story-pending' },
    { key: 'be_mentor', name: 'Be a Mentor', pendingCount: 0, route: '/admin/mentor-pending' },
    { key: 'book_guest_house', name: 'Book the Guest House', pendingCount: 0, route: '/admin/guest-house-pending' },
    { key: 'alumni_talk', name: 'Alumni Talk', pendingCount: 0, route: '/admin/guest-lecture-pending' },
    { key: 'share_achievement', name: 'Share Achievement', pendingCount: 0, route: '/admin/share-achievement-pending' },
    { key: 'visit_campus', name: 'Visit the Campus', pendingCount: 0, route: '/admin/visit-campus-pending' },
    { key: 'alumni', name: 'Alumni', pendingCount: 0, route: '/admin/manage-alumni-pending' },
    { key: 'transcript', name: 'Transcript', pendingCount: 0, route: '/admin/transcript-pending' },
  ]);

  const [paymentSummary, setPaymentSummary] = useState({
    days: [],
    amounts: [],
  });

  const [eventTicketSummary, setEventTicketSummary] = useState({
    labels: ['Alumni Get Together'],
    counts: [1],
  });

  const [latestTransactions, setLatestTransactions] = useState([]);
  const [txnSearch, setTxnSearch] = useState('');

  // Fetch Live Telemetry from Backend
  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminDashboardApi.getDashboardStats();
      if (res?.success && res.data) {
        if (res.data.metrics) {
          setMetrics(res.data.metrics);
        }
        if (Array.isArray(res.data.pending_list) && res.data.pending_list.length > 0) {
          setPendingList(res.data.pending_list);
        }
        if (res.data.payment_summary) {
          setPaymentSummary(res.data.payment_summary);
        }
        if (res.data.event_ticket_summary) {
          setEventTicketSummary(res.data.event_ticket_summary);
        }
        if (Array.isArray(res.data.latest_transactions)) {
          setLatestTransactions(res.data.latest_transactions);
        }
      }
    } catch (err) {
      console.warn('[AdminDashboard] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    if (!txnSearch.trim()) return latestTransactions;
    const q = txnSearch.toLowerCase().trim();
    return latestTransactions.filter(
      (tx) =>
        (tx.name && tx.name.toLowerCase().includes(q)) ||
        (tx.purpose && tx.purpose.toLowerCase().includes(q)) ||
        (tx.transaction_id && tx.transaction_id.toLowerCase().includes(q)) ||
        (tx.payment_method && tx.payment_method.toLowerCase().includes(q))
    );
  }, [latestTransactions, txnSearch]);

  // Max value calculation for Payment Chart
  const maxPaymentAmount = useMemo(() => {
    if (!paymentSummary.amounts || paymentSummary.amounts.length === 0) return 20;
    const maxVal = Math.max(...paymentSummary.amounts);
    return maxVal > 0 ? Math.ceil(maxVal * 1.25) : 20;
  }, [paymentSummary.amounts]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.topBar, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/admin');
            }
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Dashboard</Text>
          <Text style={styles.topBarSub}>admin/dashboard</Text>
        </View>

        <TouchableOpacity
          style={styles.portalBadge}
          onPress={() => router.replace('/admin')}
          activeOpacity={0.7}
        >
          <Ionicons name="shield-checkmark" size={13} color="#C89933" />
          <Text style={styles.portalBadgeText}>ADMIN</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
        }
      >
        
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Dashboard</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.metricsScrollRow}
        >
          
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardTitle}>Total Alumni</Text>
              <View style={[styles.metricIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="people-outline" size={18} color="#0B3B82" />
              </View>
            </View>
            <Text style={styles.metricCardValue}>{metrics.total_alumni ?? 0}</Text>
          </View>

          
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardTitle}>Current Members</Text>
              <View style={[styles.metricIconWrap, { backgroundColor: '#F0FDF4' }]}>
                <Ionicons name="school-outline" size={18} color="#16A34A" />
              </View>
            </View>
            <Text style={styles.metricCardValue}>{metrics.current_members ?? 0}</Text>
          </View>

          
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardTitle}>Upcoming Event</Text>
              <View style={[styles.metricIconWrap, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="calendar-outline" size={18} color="#D97706" />
              </View>
            </View>
            <Text style={styles.metricCardValue}>{metrics.upcoming_events ?? 0}</Text>
          </View>

          
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardTitle}>Member</Text>
              <View style={[styles.metricIconWrap, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="person-add-outline" size={18} color="#7C3AED" />
              </View>
            </View>
            <Text style={styles.metricCardValue}>{metrics.members_this_month ?? 0}</Text>
          </View>

          
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Text style={styles.metricCardTitle}>Transaction</Text>
              <View style={[styles.metricIconWrap, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="card-outline" size={18} color="#059669" />
              </View>
            </View>
            <Text style={styles.metricCardValue}>{metrics.transaction_this_month ?? '0.00'}</Text>
          </View>
        </ScrollView>

        
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>All Pending List</Text>
          </View>

          
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Name</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'center' }]}>Pending Count</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'center' }]}>View</Text>
          </View>

          
          {pendingList.map((item, idx) => (
            <View
              key={item.key || idx}
              style={[
                styles.tableRow,
                idx % 2 === 1 && { backgroundColor: '#F8FAFC' },
                idx === pendingList.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <Text style={[styles.tableCellName, { flex: 2 }]}>{item.name}</Text>

              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <View
                  style={[
                    styles.pendingBadge,
                    item.pendingCount > 0 ? styles.pendingBadgeActive : styles.pendingBadgeZero,
                  ]}
                >
                  <Text
                    style={[
                      styles.pendingBadgeText,
                      item.pendingCount > 0 ? styles.pendingBadgeTextActive : styles.pendingBadgeTextZero,
                    ]}
                  >
                    {item.pendingCount}
                  </Text>
                </View>
              </View>

              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <TouchableOpacity
                  style={styles.viewActionBtn}
                  onPress={() => router.push(item.route)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="eye-outline" size={17} color="#0B3B82" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        
        
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="trending-up-outline" size={16} color="#0B3B82" />
              <Text style={styles.cardHeading}>Payment Summary</Text>
            </View>
            <Text style={styles.chartSubtitleText}>Last 15 Days Collections</Text>
          </View>

          
          <View style={styles.chartBody}>
            
            <View style={styles.chartYAxis}>
              <Text style={styles.chartYAxisText}>{maxPaymentAmount}</Text>
              <Text style={styles.chartYAxisText}>{Math.round(maxPaymentAmount * 0.75)}</Text>
              <Text style={styles.chartYAxisText}>{Math.round(maxPaymentAmount * 0.5)}</Text>
              <Text style={styles.chartYAxisText}>{Math.round(maxPaymentAmount * 0.25)}</Text>
              <Text style={styles.chartYAxisText}>0</Text>
            </View>

            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chartBarsScroll}>
              <View style={styles.chartBarsContainer}>
                
                <View style={[styles.chartGridLine, { top: '0%' }]} />
                <View style={[styles.chartGridLine, { top: '25%' }]} />
                <View style={[styles.chartGridLine, { top: '50%' }]} />
                <View style={[styles.chartGridLine, { top: '75%' }]} />
                <View style={[styles.chartGridLine, { top: '100%' }]} />

                {paymentSummary.days.map((day, idx) => {
                  const amt = paymentSummary.amounts[idx] ?? 0;
                  const barHeightRatio = maxPaymentAmount > 0 ? Math.min(amt / maxPaymentAmount, 1) : 0;
                  const barHeight = Math.max(barHeightRatio * 110, amt > 0 ? 8 : 2);

                  return (
                    <View key={day + idx} style={styles.barColumn}>
                      {amt > 0 && (
                        <Text style={styles.barValueLabel}>₹{amt}</Text>
                      )}
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            {
                              height: barHeight,
                              backgroundColor: amt > 0 ? '#0B3B82' : '#CBD5E1',
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.barDayText}>{day}</Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>

        
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="pie-chart-outline" size={16} color="#0B3B82" />
              <Text style={styles.cardHeading}>Event Ticket Summary</Text>
            </View>
          </View>

          <View style={styles.eventTicketChartBody}>
            
            <View style={styles.donutCircle}>
              <View style={styles.donutHole}>
                <Text style={styles.donutPercentageText}>100.0%</Text>
              </View>
            </View>

            
            <View style={styles.donutLegendContainer}>
              {eventTicketSummary.labels.map((label, idx) => (
                <View key={label + idx} style={styles.donutLegendItem}>
                  <View style={[styles.donutLegendDot, { backgroundColor: '#0284C7' }]} />
                  <Text style={styles.donutLegendText}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="receipt-outline" size={16} color="#0B3B82" />
              <Text style={styles.cardHeading}>Latest Transaction Summary</Text>
            </View>
          </View>

          
          <View style={styles.searchBarBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search transaction..."
              placeholderTextColor="#94A3B8"
              value={txnSearch}
              onChangeText={setTxnSearch}
            />
            {txnSearch.length > 0 && (
              <TouchableOpacity onPress={() => setTxnSearch('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          
          <ScrollView horizontal showsHorizontalScrollIndicator={true} style={{ marginTop: 8 }}>
            <View style={styles.transactionTable}>
              
              <View style={styles.transactionHeaderRow}>
                <Text style={[styles.txnHeaderCell, { width: 130 }]}>Name</Text>
                <Text style={[styles.txnHeaderCell, { width: 140 }]}>Purpose</Text>
                <Text style={[styles.txnHeaderCell, { width: 140 }]}>Transaction ID</Text>
                <Text style={[styles.txnHeaderCell, { width: 130 }]}>Payment Method</Text>
                <Text style={[styles.txnHeaderCell, { width: 150 }]}>Date and Time</Text>
                <Text style={[styles.txnHeaderCell, { width: 100, textAlign: 'right' }]}>Amount</Text>
              </View>

              
              {filteredTransactions.length === 0 ? (
                <View style={styles.emptyTableBox}>
                  <Text style={styles.emptyTableText}>No data available in table</Text>
                </View>
              ) : (
                filteredTransactions.map((tx, idx) => (
                  <View
                    key={tx.id || idx}
                    style={[
                      styles.txnRow,
                      idx % 2 === 1 && { backgroundColor: '#F8FAFC' },
                    ]}
                  >
                    <Text style={[styles.txnCell, { width: 130, fontWeight: '600' }]}>{tx.name}</Text>
                    <Text style={[styles.txnCell, { width: 140 }]}>{tx.purpose}</Text>
                    <Text style={[styles.txnCell, { width: 140, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 11.5 }]}>
                      {tx.transaction_id}
                    </Text>
                    <Text style={[styles.txnCell, { width: 130 }]}>{tx.payment_method}</Text>
                    <Text style={[styles.txnCell, { width: 150, color: '#64748B', fontSize: 11.5 }]}>{tx.date_time}</Text>
                    <Text style={[styles.txnCell, { width: 100, textAlign: 'right', fontWeight: '700', color: '#0B3B82' }]}>
                      ₹{tx.amount}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </ScrollView>

          
          <View style={styles.tableFooterRow}>
            <Text style={styles.tableFooterText}>
              Showing {filteredTransactions.length} of {latestTransactions.length} entries
            </Text>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 10,
  },
  topBarTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  topBarSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  portalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.18)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C89933',
    gap: 4,
  },
  portalBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C89933',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  sectionHeaderRow: {
    marginBottom: 10,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  metricsScrollRow: {
    paddingRight: 10,
    gap: 10,
    marginBottom: 14,
  },
  metricCard: {
    width: 150,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  metricCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metricCardTitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
    flex: 1,
  },
  metricIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricCardValue: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 10,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  chartSubtitleText: {
    fontSize: 11,
    color: '#64748B',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tableCellName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1E293B',
  },
  pendingBadge: {
    minWidth: 26,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBadgeActive: {
    backgroundColor: '#FEE2E2',
  },
  pendingBadgeZero: {
    backgroundColor: '#F1F5F9',
  },
  pendingBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pendingBadgeTextActive: {
    color: '#DC2626',
  },
  pendingBadgeTextZero: {
    color: '#64748B',
  },
  viewActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  // Charts
  chartBody: {
    flexDirection: 'row',
    height: 160,
    paddingTop: 10,
  },
  chartYAxis: {
    width: 26,
    height: 125,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 4,
  },
  chartYAxisText: {
    fontSize: 9.5,
    color: '#94A3B8',
    fontWeight: '600',
  },
  chartBarsScroll: {
    flex: 1,
    marginLeft: 6,
  },
  chartBarsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 135,
    paddingRight: 10,
    position: 'relative',
  },
  chartGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  barColumn: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 135,
    marginRight: 6,
  },
  barTrack: {
    width: 14,
    height: 110,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: 14,
    borderRadius: 3,
  },
  barValueLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#0B3B82',
    marginBottom: 2,
  },
  barDayText: {
    fontSize: 9.5,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },
  // Event Ticket Donut
  eventTicketChartBody: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  donutCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#0284C7',
        shadowOpacity: 0.3,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      },
      android: {
        elevation: 3,
      },
    }),
  },
  donutHole: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPercentageText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0284C7',
  },
  donutLegendContainer: {
    marginTop: 14,
    alignItems: 'center',
  },
  donutLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  donutLegendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  donutLegendText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#1E293B',
  },
  // Transaction Table
  searchBarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    padding: 0,
  },
  transactionTable: {
    minWidth: 790,
  },
  transactionHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
  },
  txnHeaderCell: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  txnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  txnCell: {
    fontSize: 12,
    color: '#1E293B',
  },
  emptyTableBox: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableText: {
    fontSize: 12.5,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  tableFooterRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  tableFooterText: {
    fontSize: 11,
    color: '#64748B',
  },
});
