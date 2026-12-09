import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
  StatusBar,
  Platform,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminMembershipScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [hasMembership, setHasMembership] = useState(false);
  const [membershipDetails, setMembershipDetails] = useState(null);

  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [applicantName, setApplicantName] = useState('Administrator Alumni');
  const [paymentMode, setPaymentMode] = useState('Online UPI');
  const [utrNumber, setUtrNumber] = useState('');
  const [contactPhone, setContactPhone] = useState('+91 98765 43210');

  const loadMembershipData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const userRes = await adminDashboardApi.getUserMembershipPlan();
      const userPlan = userRes?.data;
      if (userPlan && userPlan.membershipId) {
        setHasMembership(true);
        setMembershipDetails(userPlan);
      } else {
        setHasMembership(false);
        setMembershipDetails(null);
      }

      const plansRes = await adminDashboardApi.getMembershipPlans();
      const plansData = plansRes?.data || plansRes || [];
      const planList = Array.isArray(plansData) ? plansData : (plansData?.data || []);
      setPlans(planList);
      if (planList.length > 0) {
        setSelectedPlan(planList[0]);
      }
    } catch (err) {
      console.log('Error loading membership data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMembershipData();
  }, []);

  const handleApplyMembership = async () => {
    if (!applicantName.trim()) {
      Alert.alert('Required Field', 'Please enter your full name.');
      return;
    }

    try {
      const planId = selectedPlan ? selectedPlan.id : 1;
      const res = await adminDashboardApi.applyUserMembership({
        membership_id: planId,
        payment_method: paymentMode,
        utr_number: utrNumber || `UPI-${Date.now()}`,
      });

      const enrolled = res?.data;
      if (enrolled) {
        setHasMembership(true);
        setMembershipDetails(enrolled);
      }
      setCheckoutModalVisible(false);
      Alert.alert(
        'Membership Activated',
        'Congratulations! Your VCSG UUHF Life Membership has been successfully enrolled.'
      );
      loadMembershipData();
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to enroll membership');
    }
  };

  const handleCancelPlan = () => {
    Alert.alert(
      'Membership Info',
      'Please contact university administrator to modify or transfer active membership.',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      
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
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>MEMBERSHIP PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarBadge}
          onPress={() => router.replace('/admin')}
          activeOpacity={0.7}
        >
          <Ionicons name="shield-checkmark" size={13} color="#C89933" />
          <Text style={styles.topBarBadgeText}>PORTAL</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadMembershipData(true)} tintColor="#0B3B82" />
        }
      >
        
        <View style={styles.pageHeaderRow}>
          <Text style={styles.pageTitle}>Membership</Text>
        </View>

        
        <View style={styles.mainCardContainer}>
          
          {!hasMembership ? (
            <View style={styles.alertBanner}>
              <View style={styles.alertIconCircle}>
                <Text style={styles.alertIconText}>!</Text>
              </View>
              <Text style={styles.alertBannerText}>
                Currently you have no membership plan
              </Text>
            </View>
          ) : (
            <View style={styles.activeBanner}>
              <View style={styles.activeIconCircle}>
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.activeBannerTitle}>Active Life Membership</Text>
                <Text style={styles.activeBannerSub}>
                  ID: {membershipDetails?.membershipId} • Enrolled: {membershipDetails?.joinedDate}
                </Text>
              </View>
              <TouchableOpacity onPress={handleCancelPlan} activeOpacity={0.7}>
                <Ionicons name="refresh-outline" size={18} color="#0B3B82" />
              </TouchableOpacity>
            </View>
          )}

          
          <View style={styles.packageCard}>
            
            <View style={styles.badgeWrapper}>
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.badgeBox}
              >
                <Text style={styles.badgeTopText}>Lifetime</Text>
                <Text style={styles.badgeBottomText}>MEMBERSHIP</Text>
              </LinearGradient>
            </View>

            
            <Text style={styles.packageTitle}>
              VCSG UUHF Alumni Association Life Membership
            </Text>

            
            <Text style={styles.packagePrice}>₹5000.00</Text>

            
            <TouchableOpacity
              style={[
                styles.getMembershipBtn,
                hasMembership && styles.getMembershipBtnActive,
              ]}
              onPress={() => {
                if (hasMembership) {
                  Alert.alert('Active Plan', `You are already enrolled as a Life Member (${membershipDetails?.membershipId}).`);
                } else {
                  setCheckoutModalVisible(true);
                }
              }}
              activeOpacity={0.85}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons
                  name={hasMembership ? 'checkmark-circle' : 'card-outline'}
                  size={16}
                  color={hasMembership ? '#0B3B82' : '#FFFFFF'}
                />
                <Text
                  style={[
                    styles.getMembershipBtnText,
                    hasMembership && styles.getMembershipBtnTextActive,
                  ]}
                >
                  {hasMembership ? 'Enrolled Active' : 'Get Membership'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      
      <Modal
        visible={checkoutModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setCheckoutModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitleWrap}>
                <Ionicons name="card-outline" size={20} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.modalTitleText}>Enroll Life Membership</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setCheckoutModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            
            <ScrollView style={styles.modalFormScroll} showsVerticalScrollIndicator={false}>
              
              <View style={styles.planSummaryBox}>
                <Text style={styles.planSummaryLabel}>Selected Package:</Text>
                <Text style={styles.planSummaryTitle}>
                  VCSG UUHF Alumni Association Life Membership
                </Text>
                <Text style={styles.planSummaryAmount}>₹5000.00 (One-time Fee)</Text>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Member / Alumni Name <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={applicantName}
                  onChangeText={setApplicantName}
                  placeholder="Enter full name"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Contact Mobile</Text>
                <TextInput
                  style={styles.formInput}
                  value={contactPhone}
                  onChangeText={setContactPhone}
                  placeholder="+91..."
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                />
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Payment Mode</Text>
                <View style={styles.paymentModesRow}>
                  {['Online UPI', 'Net Banking', 'NEFT / RTGS'].map((mode) => (
                    <TouchableOpacity
                      key={mode}
                      style={[
                        styles.paymentModePill,
                        paymentMode === mode && styles.paymentModePillActive,
                      ]}
                      onPress={() => setPaymentMode(mode)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.paymentModeText,
                          paymentMode === mode && styles.paymentModeTextActive,
                        ]}
                      >
                        {mode}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Transaction Reference / UTR (Optional)</Text>
                <TextInput
                  style={styles.formInput}
                  value={utrNumber}
                  onChangeText={setUtrNumber}
                  placeholder="e.g. 5214896324"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              
              <View style={styles.modalNoteBox}>
                <Ionicons name="information-circle-outline" size={15} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.modalNoteText}>
                  Your life membership kit & official credentials will be dispatched to your registered address upon clearance.
                </Text>
              </View>
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setCheckoutModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleApplyMembership}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSubmitBtnText}>Proceed & Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.25)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    marginLeft: 12,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C89933',
    letterSpacing: 0.8,
  },
  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  topBarBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  pageHeaderRow: {
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  mainCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 24,
    maxWidth: 520,
  },
  alertIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  alertIconText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#DC2626',
    lineHeight: 18,
  },
  alertBannerText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 24,
    maxWidth: 520,
    gap: 10,
  },
  activeIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#071D3F',
  },
  activeBannerSub: {
    fontSize: 11,
    color: '#0B3B82',
    marginTop: 2,
  },
  packageCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 20,
    marginBottom: 28,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  badgeWrapper: {
    marginBottom: 16,
  },
  badgeBox: {
    width: 76,
    height: 64,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  badgeTopText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  badgeBottomText: {
    fontSize: 7.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  packageTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 22,
    marginBottom: 12,
  },
  packagePrice: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
    marginBottom: 20,
  },
  getMembershipBtn: {
    backgroundColor: '#0B3B82',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    shadowColor: '#0B3B82',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  getMembershipBtnActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#0B3B82',
    shadowOpacity: 0,
    elevation: 0,
  },
  getMembershipBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  getMembershipBtnTextActive: {
    color: '#0B3B82',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 14,
  },
  modalHeaderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitleText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalCloseCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFormScroll: {
    maxHeight: 420,
  },
  planSummaryBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  planSummaryLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  planSummaryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
    marginTop: 2,
  },
  planSummaryAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginTop: 4,
  },
  formGroup: {
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 5,
  },
  requiredStar: {
    color: '#DC2626',
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  paymentModesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  paymentModePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  paymentModePillActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B3B82',
  },
  paymentModeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  paymentModeTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  modalNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalNoteText: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    flex: 1,
  },
  modalFooterRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  modalSubmitBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
