import React, { useState, useEffect, useCallback } from 'react';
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
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminCSRDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states initialized blank (live API only)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [fundingTitle, setFundingTitle] = useState('');
  const [fundingDesc, setFundingDesc] = useState('');
  const [title2, setTitle2] = useState('');

  // By Cheque/DD details
  const [chequeTitle, setChequeTitle] = useState('');
  const [chequeDesc, setChequeDesc] = useState('');
  const [chequeMobile, setChequeMobile] = useState('');
  const [chequeEmail, setChequeEmail] = useState('');

  // By Bank Transfer details
  const [bankTitle, setBankTitle] = useState('');
  const [bankDesc, setBankDesc] = useState('');
  const [bankMobile, setBankMobile] = useState('');
  const [bankEmail, setBankEmail] = useState('');

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminDashboardApi.getCSRDetails();
      if (res && res.data) {
        const d = res.data;
        setTitle(d.title || '');
        setDescription(d.description || '');
        setProjectTitle(d.project || '');
        setProjectDesc(d.project_description || '');
        setFundingTitle(d.csr_funding || '');
        setFundingDesc(d.csr_funding_description || '');
        setTitle2(d.title2 || '');

        setChequeTitle(d.by_cheque_dd || '');
        setChequeDesc(d.by_cheque_dd_description || '');
        setChequeMobile(d.by_cheque_dd_mobile || '');
        setChequeEmail(d.by_cheque_dd_email || '');

        setBankTitle(d.by_bank_transfer || '');
        setBankDesc(d.by_bank_transfer_description || '');
        setBankMobile(d.by_bank_transfer_mobile || '');
        setBankEmail(d.by_bank_transfer_email || '');
      }
    } catch (err) {
      console.warn('[AdminCSRDetails] Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadDetails();
  }, [loadDetails]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'CSR Main Title cannot be empty.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        title: title.trim(),
        description: description.trim(),
        project: projectTitle.trim(),
        project_description: projectDesc.trim(),
        csr_funding: fundingTitle.trim(),
        csr_funding_description: fundingDesc.trim(),
        title2: title2.trim(),
        by_cheque_dd: chequeTitle.trim(),
        by_cheque_dd_description: chequeDesc.trim(),
        by_cheque_dd_mobile: chequeMobile.trim(),
        by_cheque_dd_email: chequeEmail.trim(),
        by_bank_transfer: bankTitle.trim(),
        by_bank_transfer_description: bankDesc.trim(),
        by_bank_transfer_mobile: bankMobile.trim(),
        by_bank_transfer_email: bankEmail.trim(),
      };

      const res = await adminDashboardApi.updateCSRDetails(payload);
      if (res && res.success !== false) {
        Alert.alert(
          'Changes Saved Successfully',
          'CSR Institutional details, project descriptions, and financial transfer directives have been updated in the database.'
        );
        loadDetails();
      } else {
        Alert.alert('Error', res?.message || 'Failed to save changes.');
      }
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    Alert.alert('Reload Defaults', 'Reload saved CSR details from the database?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reload',
        onPress: () => {
          loadDetails();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.topHeader, { paddingTop: topInset + 6 }]}>
        <View style={styles.topHeaderContent}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/admin');
              }
            }}
            activeOpacity={0.8}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerUniTitle}>VCSG UUHF BHARSAR</Text>
            <Text style={styles.headerPageTitle}>CSR Configuration</Text>
          </View>

          <TouchableOpacity
            style={styles.adminBadge}
            onPress={() => router.replace('/admin')}
            activeOpacity={0.7}
          >
            <Ionicons name="shield-checkmark" size={13} color="#C89933" />
            <Text style={styles.adminBadgeText}>ADMIN</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
        }
      >
        
        <View style={styles.subHeaderBanner}>
          <Text style={styles.pageTitle}>CSR Details</Text>
        </View>

        
        <View style={styles.formCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="ribbon-outline" size={18} color="#0B3B82" />
            <Text style={styles.cardHeaderTitle}>Institutional Overview</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Title <Text style={styles.star}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. CORPORATE SOCIAL RESPONSIBILITY (CSR)"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Institutional Description & Guidelines <Text style={styles.star}>*</Text>
            </Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter comprehensive CSR guidelines..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={6}
            />
          </View>
        </View>

        
        <View style={styles.formCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="briefcase-outline" size={18} color="#0B3B82" />
            <Text style={styles.cardHeaderTitle}>Projects & Funding Provisions</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Projects Section Title</Text>
            <TextInput
              style={styles.textInput}
              value={projectTitle}
              onChangeText={setProjectTitle}
              placeholder="e.g. Projects"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Projects Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={projectDesc}
              onChangeText={setProjectDesc}
              placeholder="Describe CSR project focus areas..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>CSR Funding Section Title</Text>
            <TextInput
              style={styles.textInput}
              value={fundingTitle}
              onChangeText={setFundingTitle}
              placeholder="e.g. CSR Funding"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>CSR Funding Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={fundingDesc}
              onChangeText={setFundingDesc}
              placeholder="Describe funding protocols and legal compliance..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
            />
          </View>
        </View>

        
        <View style={styles.formCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="wallet-outline" size={18} color="#0B3B82" />
            <Text style={styles.cardHeaderTitle}>Financial Contribution Modes</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Contribution Modes Headline</Text>
            <TextInput
              style={styles.textInput}
              value={title2}
              onChangeText={setTitle2}
              placeholder="Headline for contribution modes..."
              placeholderTextColor="#94A3B8"
            />
          </View>

          
          <View style={styles.subModeBox}>
            <View style={styles.subModeHeader}>
              <Ionicons name="document-text-outline" size={16} color="#0B3B82" />
              <Text style={styles.subModeTitle}>Mode 1: By Cheque / DD</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title</Text>
              <TextInput
                style={styles.textInput}
                value={chequeTitle}
                onChangeText={setChequeTitle}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Payee & Dispatch Instructions</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={chequeDesc}
                onChangeText={setChequeDesc}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.twoColumnRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Helpline Phone</Text>
                <TextInput
                  style={styles.textInput}
                  value={chequeMobile}
                  onChangeText={setChequeMobile}
                  keyboardType="phone-pad"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Helpline Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={chequeEmail}
                  onChangeText={setChequeEmail}
                  keyboardType="email-address"
                />
              </View>
            </View>
          </View>

          
          <View style={styles.subModeBox}>
            <View style={styles.subModeHeader}>
              <Ionicons name="card-outline" size={16} color="#059669" />
              <Text style={[styles.subModeTitle, { color: '#059669' }]}>
                Mode 2: By Bank Transfer (NEFT / RTGS)
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title</Text>
              <TextInput
                style={styles.textInput}
                value={bankTitle}
                onChangeText={setBankTitle}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Bank Transfer Instructions</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={bankDesc}
                onChangeText={setBankDesc}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.twoColumnRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Contact Phone</Text>
                <TextInput
                  style={styles.textInput}
                  value={bankMobile}
                  onChangeText={setBankMobile}
                  keyboardType="phone-pad"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Official Account Email</Text>
                <TextInput
                  style={styles.textInput}
                  value={bankEmail}
                  onChangeText={setBankEmail}
                  keyboardType="email-address"
                />
              </View>
            </View>
          </View>
          
          <View style={styles.bannerImageSection}>
            <View style={styles.subModeHeader}>
              <Ionicons name="image-outline" size={16} color="#0B3B82" />
              <Text style={styles.subModeTitle}>CSR Institutional Hero Banner</Text>
            </View>
            <View style={styles.landscapeBannerWrap}>
              <Image
                source={require('../../../assets/images/campus_orchards.jpg')}
                style={styles.landscapeBannerImg}
                resizeMode="cover"
              />
              <View style={styles.bannerOverlayBadge}>
                <Ionicons name="camera-outline" size={14} color="#FFFFFF" />
                <Text style={styles.bannerOverlayText}>Change Image Banner</Text>
              </View>
            </View>
          </View>
        </View>

        
        <View style={styles.bottomActionsRow}>
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={handleReset}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh-outline" size={16} color="#475569" />
            <Text style={styles.resetBtnText}>Reset Defaults</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.updateSubmitBtn}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            <Text style={styles.updateSubmitBtnText}>{saving ? 'Updating...' : 'Update'}</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#071D3F',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 12,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  star: {
    color: '#DC2626',
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  subModeBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  subModeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  subModeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B3B82',
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  bottomActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  resetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 13,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  bannerImageSection: {
    marginTop: 12,
  },
  landscapeBannerWrap: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#071D3F',
  },
  landscapeBannerImg: {
    width: '100%',
    height: '100%',
  },
  bannerOverlayBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(7, 29, 63, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bannerOverlayText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  updateSubmitBtn: {
    backgroundColor: '#0B3B82', // Standard Academic Blue Theme
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 8,
    shadowColor: '#071D3F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateSubmitBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
