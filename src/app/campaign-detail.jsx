import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  StatusBar,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Alert,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { campaignApi } from '../services/api/campaignApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000];

export default function CampaignDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { user, isLoggedIn } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const campaignId = params.id;

  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('about'); // 'about' | 'donors' | 'comments'

  const [donateModalVisible, setDonateModalVisible] = useState(params.donate === '1');
  const [donateAmount, setDonateAmount] = useState('1000');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorComment, setDonorComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submittingDonation, setSubmittingDonation] = useState(false);

  // New Comment State
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const [successReceipt, setSuccessReceipt] = useState(null);

  // Initialize donor fields from auth
  useEffect(() => {
    if (user) {
      if (!donorName && user.name) setDonorName(user.name);
      if (!donorEmail && user.email) setDonorEmail(user.email);
      if (!donorPhone && user.mobile) setDonorPhone(user.mobile);
    }
  }, [user]);

  const loadCampaignDetail = useCallback(async (isRefresh = false) => {
    if (!campaignId) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await campaignApi.getCampaignDetail(campaignId);
      if (res?.data) {
        setCampaign(res.data);
      }
    } catch (err) {
      console.warn('Failed to load campaign detail:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [campaignId]);

  useEffect(() => {
    loadCampaignDetail();
  }, [loadCampaignDetail]);

  const handleShare = async () => {
    if (!campaign) return;
    try {
      await Share.share({
        title: campaign.title,
        message: `Support ${campaign.title} at VCSG UUHF: ${campaign.short_details || campaign.title}. Help make an institutional impact!`,
      });
    } catch (e) {
      console.warn('Share error:', e);
    }
  };

  const handleContributeSubmit = async () => {
    const numAmount = parseFloat(donateAmount);
    const minAmount = campaign?.minimum_amount || 10;

    if (isNaN(numAmount) || numAmount < minAmount) {
      Alert.alert('Invalid Amount', `Minimum contribution is ₹${minAmount}.`);
      return;
    }

    if (!donorName.trim()) {
      Alert.alert('Name Required', 'Please enter your name.');
      return;
    }

    if (!donorEmail.trim()) {
      Alert.alert('Email Required', 'Please enter your email address for the official receipt.');
      return;
    }

    setSubmittingDonation(true);
    try {
      const res = await campaignApi.donate(campaign.id, {
        amount: numAmount,
        name: donorName.trim(),
        email: donorEmail.trim(),
        phone: donorPhone.trim(),
        comment: donorComment.trim(),
        donation_type_anonymous: isAnonymous,
      });

      if (res?.data) {
        setDonateModalVisible(false);
        setSuccessReceipt(res.data);
        loadCampaignDetail(true);
      }
    } catch (err) {
      Alert.alert('Donation Error', err?.message || 'Could not process contribution. Please try again.');
    } finally {
      setSubmittingDonation(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    if (!isLoggedIn) {
      Alert.alert('Sign In Required', 'Please sign in to post words of support on this campaign.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => router.push('/login') },
      ]);
      return;
    }

    setSubmittingComment(true);
    try {
      await campaignApi.addComment(campaign.id, { comment: newComment.trim() });
      setNewComment('');
      loadCampaignDetail(true);
    } catch (err) {
      Alert.alert('Error', 'Could not post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading && !campaign) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#0B3B82" />
        <Text style={styles.loadingScreenText}>Loading campaign details...</Text>
      </View>
    );
  }

  if (!campaign) {
    return (
      <View style={styles.errorScreen}>
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.errorTitle}>Campaign Not Found</Text>
        <TouchableOpacity style={styles.errorBackBtn} onPress={() => router.back()}>
          <Text style={styles.errorBackBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const pct = Math.min(100, campaign.percentage || 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {campaign.category}
          </Text>
          <Text style={styles.headerSub}>University Giving & Endowments</Text>
        </View>

        <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.7}>
          <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadCampaignDetail(true)}
            colors={['#0B3B82']}
            tintColor="#0B3B82"
          />
        }
      >
        
        <View style={styles.heroImageContainer}>
          <Image source={{ uri: campaign.image }} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>{campaign.category}</Text>
          </View>
          {campaign.days_left !== null && (
            <View style={styles.daysLeftPill}>
              <Ionicons name="time-outline" size={12} color="#FFFFFF" style={{ marginRight: 3 }} />
              <Text style={styles.daysLeftPillText}>
                {campaign.days_left > 0 ? `${campaign.days_left} Days Left` : 'Completed'}
              </Text>
            </View>
          )}
        </View>

        
        <View style={styles.metaSection}>
          <Text style={styles.mainTitle}>{campaign.title}</Text>

          <View style={styles.locationMetaRow}>
            <Ionicons name="location" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
            <Text style={styles.locationMetaText}>{campaign.location}</Text>
            {campaign.deadline && (
              <>
                <Text style={styles.metaDivider}>•</Text>
                <Ionicons name="calendar-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                <Text style={styles.deadlineMetaText}>Ends {campaign.deadline}</Text>
              </>
            )}
          </View>
        </View>

        
        <View style={styles.progressCard}>
          <View style={styles.progressTopRow}>
            <View>
              <Text style={styles.raisedAmountLarge}>{campaign.raised_formatted}</Text>
              <Text style={styles.goalSubLarge}>raised towards {campaign.goal_formatted} goal</Text>
            </View>
            <View style={styles.percentageCircle}>
              <Text style={styles.percentageCircleText}>{pct}%</Text>
            </View>
          </View>

          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
          </View>

          <View style={styles.statsThreeCol}>
            <View style={styles.statCol}>
              <Text style={styles.statNumber}>{campaign.donors_count}</Text>
              <Text style={styles.statLabel}>Backers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={styles.statNumber}>{campaign.days_left !== null ? campaign.days_left : 'Active'}</Text>
              <Text style={styles.statLabel}>Days Left</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={styles.statNumber}>₹{campaign.minimum_amount}</Text>
              <Text style={styles.statLabel}>Min Giving</Text>
            </View>
          </View>

          
          <TouchableOpacity
            style={styles.contributeTriggerBtn}
            onPress={() => setDonateModalVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="heart" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.contributeTriggerBtnText}>Contribute / Donate Now</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'about' && styles.tabButtonActive]}
            onPress={() => setActiveTab('about')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabButtonText, activeTab === 'about' && styles.tabButtonTextActive]}>
              About Cause
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'donors' && styles.tabButtonActive]}
            onPress={() => setActiveTab('donors')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabButtonText, activeTab === 'donors' && styles.tabButtonTextActive]}>
              Donors ({campaign.recent_donors?.length || 0})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'comments' && styles.tabButtonActive]}
            onPress={() => setActiveTab('comments')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabButtonText, activeTab === 'comments' && styles.tabButtonTextActive]}>
              Words of Support ({campaign.comments?.length || 0})
            </Text>
          </TouchableOpacity>
        </View>

        
        {activeTab === 'about' && (
          <View style={styles.tabContentBox}>
            <Text style={styles.storyHeading}>Institutional Purpose</Text>
            <Text style={styles.storyBody}>
              {campaign.details || 'No detailed description available for this campaign.'}
            </Text>

            <View style={styles.taxNoticeBox}>
              <Ionicons name="shield-checkmark" size={18} color="#059669" style={{ marginRight: 8 }} />
              <Text style={styles.taxNoticeText}>
                Direct institutional contributions to VCSG UUHF are eligible for institutional tax deductions under applicable Government of Uttarakhand regulations.
              </Text>
            </View>
          </View>
        )}

        
        {activeTab === 'donors' && (
          <View style={styles.tabContentBox}>
            {campaign.recent_donors && campaign.recent_donors.length > 0 ? (
              campaign.recent_donors.map((donor, idx) => (
                <View key={donor.id || idx} style={styles.donorRow}>
                  <View style={styles.donorAvatarCircle}>
                    <Ionicons
                      name={donor.is_anonymous ? 'person-outline' : 'heart'}
                      size={18}
                      color="#0B3B82"
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={styles.donorHeaderRow}>
                      <Text style={styles.donorNameText}>{donor.name}</Text>
                      <Text style={styles.donorAmountText}>{donor.amount_formatted}</Text>
                    </View>
                    <Text style={styles.donorDateText}>{donor.created_at}</Text>
                    {!!donor.comment && (
                      <Text style={styles.donorCommentText}>"{donor.comment}"</Text>
                    )}
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptySubBox}>
                <Ionicons name="heart-outline" size={32} color="#94A3B8" />
                <Text style={styles.emptySubTitle}>Be the First Contributor</Text>
                <Text style={styles.emptySubText}>Join hands to support this university initiative.</Text>
              </View>
            )}
          </View>
        )}

        
        {activeTab === 'comments' && (
          <View style={styles.tabContentBox}>
            
            <View style={styles.commentInputBox}>
              <TextInput
                style={styles.commentTextInput}
                placeholder="Write words of encouragement or support..."
                placeholderTextColor="#94A3B8"
                value={newComment}
                onChangeText={setNewComment}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[styles.postCommentBtn, !newComment.trim() && styles.postCommentBtnDisabled]}
                onPress={handleAddComment}
                disabled={!newComment.trim() || submittingComment}
                activeOpacity={0.8}
              >
                {submittingComment ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.postCommentBtnText}>Post Support</Text>
                )}
              </TouchableOpacity>
            </View>

            
            {campaign.comments && campaign.comments.length > 0 ? (
              campaign.comments.map((c, idx) => (
                <View key={c.id || idx} style={styles.commentRow}>
                  <View style={styles.commentAvatarCircle}>
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color="#0B3B82" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <View style={styles.commentHeaderRow}>
                      <Text style={styles.commentAuthor}>{c.user_name}</Text>
                      <Text style={styles.commentDate}>{c.created_at}</Text>
                    </View>
                    <Text style={styles.commentText}>{c.comment}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptySubBox}>
                <Ionicons name="chatbubbles-outline" size={32} color="#94A3B8" />
                <Text style={styles.emptySubTitle}>No Words of Support Yet</Text>
                <Text style={styles.emptySubText}>Leave a word of encouragement for students and faculty.</Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>

      
      <Modal
        visible={donateModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDonateModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setDonateModalVisible(false)}
        >
          <View style={styles.modalSheet} onStartShouldSetResponder={() => true}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Contribute to Cause</Text>
                <Text style={styles.sheetSub} numberOfLines={1}>
                  {campaign.title}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeSheetBtn}
                onPress={() => setDonateModalVisible(false)}
              >
                <Ionicons name="close" size={20} color="#0F172A" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              
              <Text style={styles.fieldLabel}>Select Contribution Amount</Text>
              <View style={styles.presetsGrid}>
                {PRESET_AMOUNTS.map((amt) => {
                  const isSel = donateAmount === String(amt);
                  return (
                    <TouchableOpacity
                      key={amt}
                      style={[styles.presetChip, isSel && styles.presetChipActive]}
                      onPress={() => setDonateAmount(String(amt))}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.presetChipText, isSel && styles.presetChipTextActive]}>
                        ₹{amt.toLocaleString()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              
              <View style={styles.amountInputRow}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder={`Min ₹${campaign.minimum_amount}`}
                  placeholderTextColor="#94A3B8"
                  value={donateAmount}
                  onChangeText={setDonateAmount}
                  keyboardType="numeric"
                />
              </View>

              
              <Text style={styles.fieldLabel}>Your Full Name *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Dr. / Prof. / Alumni Name"
                placeholderTextColor="#94A3B8"
                value={donorName}
                onChangeText={setDonorName}
              />

              
              <Text style={styles.fieldLabel}>Email Address * (For official receipt)</Text>
              <TextInput
                style={styles.formInput}
                placeholder="your.email@example.com"
                placeholderTextColor="#94A3B8"
                value={donorEmail}
                onChangeText={setDonorEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              
              <Text style={styles.fieldLabel}>Phone Number (Optional)</Text>
              <TextInput
                style={styles.formInput}
                placeholder="+91 Mobile number"
                placeholderTextColor="#94A3B8"
                value={donorPhone}
                onChangeText={setDonorPhone}
                keyboardType="phone-pad"
              />

              
              <Text style={styles.fieldLabel}>Words of Support (Optional)</Text>
              <TextInput
                style={[styles.formInput, { height: 70, textAlignVertical: 'top' }]}
                placeholder="Leave an encouraging message for the campus..."
                placeholderTextColor="#94A3B8"
                value={donorComment}
                onChangeText={setDonorComment}
                multiline
                maxLength={400}
              />

              
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setIsAnonymous(!isAnonymous)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isAnonymous ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={isAnonymous ? '#0B3B82' : '#64748B'}
                />
                <Text style={styles.checkboxLabel}>
                  Make my donation anonymous on public donors board
                </Text>
              </TouchableOpacity>

              
              <TouchableOpacity
                style={[styles.submitDonationBtn, submittingDonation && styles.submitDonationBtnDisabled]}
                onPress={handleContributeSubmit}
                disabled={submittingDonation}
                activeOpacity={0.85}
              >
                {submittingDonation ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="lock-closed" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.submitDonationBtnText}>
                      Contribute ₹{donateAmount ? parseFloat(donateAmount).toLocaleString() : 0}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={Boolean(successReceipt)}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessReceipt(null)}
      >
        <View style={styles.receiptBackdrop}>
          <View style={styles.receiptCard}>
            <View style={styles.receiptCheckCircle}>
              <Ionicons name="checkmark" size={32} color="#FFFFFF" />
            </View>

            <Text style={styles.receiptTitle}>Contribution Received!</Text>
            <Text style={styles.receiptSub}>Thank you for supporting VCSG UUHF development.</Text>

            <View style={styles.receiptDetailsBox}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptRowLabel}>Campaign</Text>
                <Text style={styles.receiptRowValue} numberOfLines={1}>
                  {successReceipt?.campaign_title}
                </Text>
              </View>

              <View style={styles.receiptRow}>
                <Text style={styles.receiptRowLabel}>Amount</Text>
                <Text style={[styles.receiptRowValue, { color: '#059669', fontWeight: '800' }]}>
                  {successReceipt?.amount_formatted}
                </Text>
              </View>

              <View style={styles.receiptRow}>
                <Text style={styles.receiptRowLabel}>Transaction ID</Text>
                <Text style={styles.receiptRowValue}>{successReceipt?.transaction_id}</Text>
              </View>

              <View style={styles.receiptRow}>
                <Text style={styles.receiptRowLabel}>Donor</Text>
                <Text style={styles.receiptRowValue}>{successReceipt?.donor_name}</Text>
              </View>

              <View style={styles.receiptRow}>
                <Text style={styles.receiptRowLabel}>Date</Text>
                <Text style={styles.receiptRowValue}>{successReceipt?.created_at}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.receiptDoneBtn}
              onPress={() => setSuccessReceipt(null)}
              activeOpacity={0.85}
            >
              <Text style={styles.receiptDoneBtnText}>Done</Text>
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
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAF8F5',
  },
  loadingScreenText: {
    marginTop: 12,
    fontSize: 13,
    color: '#64748B',
  },
  errorScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FAF8F5',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 12,
    marginBottom: 16,
  },
  errorBackBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  errorBackBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#071D3F',
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#0E2E5C',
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
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 10.5,
    color: '#93C5FD',
    marginTop: 1,
  },
  shareBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  heroImageContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
    backgroundColor: '#E2E8F0',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  categoryPill: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(7, 29, 63, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  daysLeftPill: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  daysLeftPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  metaSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 26,
    marginBottom: 6,
  },
  locationMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationMetaText: {
    fontSize: 12.5,
    color: '#0B3B82',
    fontWeight: '600',
  },
  metaDivider: {
    marginHorizontal: 8,
    color: '#94A3B8',
  },
  deadlineMetaText: {
    fontSize: 12,
    color: '#64748B',
  },
  progressCard: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  raisedAmountLarge: {
    fontSize: 22,
    fontWeight: '800',
    color: '#071D3F',
  },
  goalSubLarge: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  percentageCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentageCircleText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0B3B82',
  },
  progressBarBg: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: '#0B3B82',
  },
  statsThreeCol: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 16,
  },
  statCol: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  contributeTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 12,
    borderRadius: 10,
  },
  contributeTriggerBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginHorizontal: 16,
  },
  tabButton: {
    paddingVertical: 10,
    marginRight: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#0B3B82',
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tabButtonTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  tabContentBox: {
    marginHorizontal: 16,
    marginTop: 14,
  },
  storyHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  storyBody: {
    fontSize: 13.5,
    color: '#334155',
    lineHeight: 22,
    marginBottom: 16,
  },
  taxNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  taxNoticeText: {
    flex: 1,
    fontSize: 11.5,
    color: '#065F46',
    lineHeight: 16,
  },
  donorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  donorAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  donorNameText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  donorAmountText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0B3B82',
  },
  donorDateText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  donorCommentText: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
    fontStyle: 'italic',
  },
  emptySubBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptySubTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginTop: 8,
    marginBottom: 2,
  },
  emptySubText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  commentInputBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  commentTextInput: {
    fontSize: 13,
    color: '#0F172A',
    minHeight: 60,
    textAlignVertical: 'top',
    padding: 0,
    marginBottom: 10,
  },
  postCommentBtn: {
    alignSelf: 'flex-end',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 6,
  },
  postCommentBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  postCommentBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  commentAvatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  commentAuthor: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  commentDate: {
    fontSize: 10.5,
    color: '#94A3B8',
  },
  commentText: {
    fontSize: 12.5,
    color: '#334155',
    lineHeight: 18,
    marginTop: 3,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: '90%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#071D3F',
  },
  sheetSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    maxWidth: SCREEN_WIDTH * 0.75,
  },
  closeSheetBtn: {
    padding: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
    marginTop: 10,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B3B82',
  },
  presetChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
  },
  presetChipTextActive: {
    color: '#0B3B82',
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0B3B82',
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    paddingVertical: 8,
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 16,
    gap: 8,
  },
  checkboxLabel: {
    fontSize: 12,
    color: '#475569',
    flex: 1,
  },
  submitDonationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 10,
  },
  submitDonationBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  submitDonationBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  receiptBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  receiptCheckCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  receiptTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  receiptSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
  },
  receiptDetailsBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    gap: 8,
    marginBottom: 16,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptRowLabel: {
    fontSize: 11.5,
    color: '#64748B',
  },
  receiptRowValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
    maxWidth: '65%',
  },
  receiptDoneBtn: {
    width: '100%',
    backgroundColor: '#0B3B82',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  receiptDoneBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
