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
  Linking,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { INITIAL_RECRUIT_CAMPUS_LEADS } from '../constants/csrData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BATCH_OPTIONS = [
  'All Batches / General Hiring',
  '2026 (Upcoming Graduating Batch)',
  '2025',
  '2024',
  '2023',
  '2022',
  '2021',
  '2020',
  '2019',
  '2018',
  '2017 & Earlier',
];

export default function RecruitCampusScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [contactNo, setContactNo] = useState(user?.mobile || user?.phone || '');
  const [selectedBatch, setSelectedBatch] = useState(BATCH_OPTIONS[0]);
  const [showBatchDropdown, setShowBatchDropdown] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please enter your contact name.');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Required Field', 'Please enter your official email address.');
      return;
    }
    if (!contactNo.trim()) {
      Alert.alert('Required Field', 'Please provide a contact phone number.');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Required Field', 'Please specify your recruitment requirements or message.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);

      // Record lead in memory/store
      const newLead = {
        id: `rc-${Date.now()}`,
        batch: selectedBatch.replace(/[^0-9]/g, '').slice(0, 4) || '2025',
        name: name.trim(),
        email: email.trim(),
        contactNo: contactNo.trim(),
        message: companyName.trim()
          ? `[${companyName.trim()}] ${message.trim()}`
          : message.trim(),
        date: new Date().toLocaleDateString('en-GB'),
        status: 'Pending',
      };
      INITIAL_RECRUIT_CAMPUS_LEADS.unshift(newLead);

      Alert.alert(
        'Proposal Dispatched',
        'Thank you! Your campus recruitment request has been submitted to the VCSG UUHF Training & Placement Cell. Our coordinator will contact you shortly.',
        [
          {
            text: 'View Admin Records',
            onPress: () => router.push('/admin/recruit-campus'),
          },
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    }, 700);
  };

  const handleOpenPlacementPortal = () => {
    Linking.openURL('https://placement.vcsguuhf.ac.in/').catch(() => {
      Alert.alert('Portal Link', 'https://placement.vcsguuhf.ac.in/');
    });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

        {/* Top Header */}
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
              <Text style={styles.headerUniTitle}>VCSG UUHF PLACEMENT CELL</Text>
              <Text style={styles.headerPageTitle}>Recruit From Campus</Text>
            </View>

            <TouchableOpacity
              style={styles.portalLinkBtn}
              onPress={handleOpenPlacementPortal}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="open-outline" size={15} color="#C89933" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.scrollBody}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Banner */}
          <View style={styles.heroBanner}>
            <View style={styles.badgeRow}>
              <View style={styles.heroBadge}>
                <Ionicons name="school" size={13} color="#C89933" />
                <Text style={styles.heroBadgeText}>TALENT ACQUISITION</Text>
              </View>
            </View>
            <Text style={styles.heroTitle}>Hire VCSG UUHF Graduates</Text>
            <Text style={styles.heroSubtitle}>
              Connect directly with high-caliber graduates in Horticulture, Forestry, Food Science, and Mountain Agribusiness.
            </Text>

            <TouchableOpacity
              style={styles.placementPill}
              onPress={handleOpenPlacementPortal}
              activeOpacity={0.8}
            >
              <Ionicons name="globe-outline" size={14} color="#0B3B82" />
              <Text style={styles.placementPillText}>
                Official Placement Portal: placement.vcsguuhf.ac.in
              </Text>
            </TouchableOpacity>
          </View>

          {/* Recruitment Form Card */}
          <View style={styles.formCard}>
            <Text style={styles.formCardTitle}>Recruitment Inquiry Form</Text>
            <Text style={styles.formCardSub}>
              Fill in your organization details to schedule a placement drive or invite applications.
            </Text>

            {/* Field: Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Full Name / Recruiter Name <Text style={styles.star}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Taru Negi"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Field: Company Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Company / Organization Name</Text>
              <TextInput
                style={styles.input}
                value={companyName}
                onChangeText={setCompanyName}
                placeholder="e.g. Himalayan Biofarms Pvt Ltd"
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Field: Email */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Official Email Address <Text style={styles.star}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="e.g. hr@company.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Field: Contact No */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Contact Phone Number <Text style={styles.star}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={contactNo}
                onChangeText={setContactNo}
                placeholder="e.g. +91 9876543210"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
              />
            </View>

            {/* Field: Target Batch */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Target Graduating Batch / Stream <Text style={styles.star}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownTrigger}
                onPress={() => setShowBatchDropdown(!showBatchDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.dropdownValText}>{selectedBatch}</Text>
                <Ionicons
                  name={showBatchDropdown ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#475569"
                />
              </TouchableOpacity>

              {showBatchDropdown && (
                <View style={styles.dropdownList}>
                  {BATCH_OPTIONS.map((batch) => (
                    <TouchableOpacity
                      key={batch}
                      style={[
                        styles.dropdownItem,
                        selectedBatch === batch && styles.dropdownItemActive,
                      ]}
                      onPress={() => {
                        setSelectedBatch(batch);
                        setShowBatchDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          selectedBatch === batch && styles.dropdownItemTextActive,
                        ]}
                      >
                        {batch}
                      </Text>
                      {selectedBatch === batch && (
                        <Ionicons name="checkmark" size={15} color="#0B3B82" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Field: Message */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Role Description, Openings & Package <Text style={styles.star}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={message}
                onChangeText={setMessage}
                placeholder="Specify job designation, number of openings, required qualifications (B.Sc./M.Sc.), stipend/CTC, and tentative drive schedule..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={5}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.85}
            >
              <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>
                {submitting ? 'Submitting Request...' : 'Submit Recruitment Request'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Quick Help Box */}
          <View style={styles.helpBox}>
            <Ionicons name="information-circle-outline" size={20} color="#0B3B82" />
            <View style={{ flex: 1 }}>
              <Text style={styles.helpTitle}>Need Immediate Placement Coordination?</Text>
              <Text style={styles.helpDesc}>
                Call the University Placement Helpline directly at 01348-297808 or write to placement@uuhf.ac.in
              </Text>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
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
  portalLinkBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  heroBanner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 5,
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 12,
  },
  placementPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  placementPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 16,
  },
  formCardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 2,
  },
  formCardSub: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  star: {
    color: '#DC2626',
  },
  input: {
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
    minHeight: 100,
    textAlignVertical: 'top',
  },
  dropdownTrigger: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownValText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },
  dropdownList: {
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
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  dropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownItemText: {
    fontSize: 13,
    color: '#334155',
  },
  dropdownItemTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: 10,
    gap: 8,
    marginTop: 8,
    shadowColor: '#0B3B82',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  helpBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  helpTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
    marginBottom: 2,
  },
  helpDesc: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
  },
});
