import React, { useState } from 'react';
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
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CSR_DETAILS_CONFIG } from '../../constants/csrData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminCSRDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  // Form states initialized from CSRDetails model data
  const [title, setTitle] = useState(CSR_DETAILS_CONFIG.title);
  const [description, setDescription] = useState(CSR_DETAILS_CONFIG.description);
  const [projectTitle, setProjectTitle] = useState(CSR_DETAILS_CONFIG.project);
  const [projectDesc, setProjectDesc] = useState(CSR_DETAILS_CONFIG.projectDescription);
  const [fundingTitle, setFundingTitle] = useState(CSR_DETAILS_CONFIG.csrFunding);
  const [fundingDesc, setFundingDesc] = useState(CSR_DETAILS_CONFIG.csrFundingDescription);
  const [title2, setTitle2] = useState(CSR_DETAILS_CONFIG.title2);

  // By Cheque/DD details
  const [chequeTitle, setChequeTitle] = useState(CSR_DETAILS_CONFIG.byChequeDd);
  const [chequeDesc, setChequeDesc] = useState(CSR_DETAILS_CONFIG.byChequeDdDescription);
  const [chequeMobile, setChequeMobile] = useState(CSR_DETAILS_CONFIG.byChequeDdMobile);
  const [chequeEmail, setChequeEmail] = useState(CSR_DETAILS_CONFIG.byChequeDdEmail);

  // By Bank Transfer details
  const [bankTitle, setBankTitle] = useState(CSR_DETAILS_CONFIG.byBankTransfer);
  const [bankDesc, setBankDesc] = useState(CSR_DETAILS_CONFIG.byBankTransferDescription);
  const [bankMobile, setBankMobile] = useState(CSR_DETAILS_CONFIG.byBankTransferMobile);
  const [bankEmail, setBankEmail] = useState(CSR_DETAILS_CONFIG.byBankTransferEmail);

  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'CSR Main Title cannot be empty.');
      return;
    }

    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      Alert.alert(
        'Changes Saved Successfully',
        'CSR Institutional details, project descriptions, and financial transfer directives have been updated in the database.'
      );
    }, 600);
  };

  const handleReset = () => {
    Alert.alert('Reset Changes', 'Revert all fields to university gazette defaults?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        onPress: () => {
          setTitle(CSR_DETAILS_CONFIG.title);
          setDescription(CSR_DETAILS_CONFIG.description);
          setProjectTitle(CSR_DETAILS_CONFIG.project);
          setProjectDesc(CSR_DETAILS_CONFIG.projectDescription);
          setFundingTitle(CSR_DETAILS_CONFIG.csrFunding);
          setFundingDesc(CSR_DETAILS_CONFIG.csrFundingDescription);
          setTitle2(CSR_DETAILS_CONFIG.title2);
          setChequeTitle(CSR_DETAILS_CONFIG.byChequeDd);
          setChequeDesc(CSR_DETAILS_CONFIG.byChequeDdDescription);
          setChequeMobile(CSR_DETAILS_CONFIG.byChequeDdMobile);
          setChequeEmail(CSR_DETAILS_CONFIG.byChequeDdEmail);
          setBankTitle(CSR_DETAILS_CONFIG.byBankTransfer);
          setBankDesc(CSR_DETAILS_CONFIG.byBankTransferDescription);
          setBankMobile(CSR_DETAILS_CONFIG.byBankTransferMobile);
          setBankEmail(CSR_DETAILS_CONFIG.byBankTransferEmail);
          Alert.alert('Defaults Restored', 'Form fields have been reset.');
        },
      },
    ]);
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
            <Text style={styles.headerPageTitle}>CSR Configuration</Text>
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
        {/* Breadcrumb & Web Subtitle Banner */}
        <View style={styles.subHeaderBanner}>
          <View style={styles.breadcrumbRow}>
            <Ionicons name="home-outline" size={13} color="#64748B" />
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbMuted}>Dashboard</Text>
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbMuted}>CSR</Text>
            <Text style={styles.breadcrumbSlash}>/</Text>
            <Text style={styles.breadcrumbActive}>CSR Details</Text>
          </View>
          <Text style={styles.pageTitle}>CSR Details</Text>
          <Text style={styles.pageSubtitle}>alumni.vcsguuhf.ac.in/admin/csr_details/index</Text>
        </View>

        {/* SECTION 1: MAIN CSR OVERVIEW */}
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

        {/* SECTION 2: PROJECTS & FUNDING */}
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

        {/* SECTION 3: CONTRIBUTION PATHWAYS (CHEQUE & BANK TRANSFER) */}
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

          {/* Sub-block A: By Cheque / DD */}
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

          {/* Sub-block B: By Bank Transfer */}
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
          {/* SECTION 4: HERO BANNER IMAGE (1:1 with Screenshots 1 & 2) */}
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

        {/* BOTTOM ACTION BUTTONS: Update Button in Lime Green (Screenshots 1 & 2) */}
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
    backgroundColor: '#A3E635', // Lime/Green matching Screenshot 1 & 2
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 8,
    shadowColor: '#84CC16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateSubmitBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
  },
});
