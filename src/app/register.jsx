import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { authApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const COLLEGES = [
  'College of Horticulture, Bharsar',
  'College of Forestry, Ranichauri',
  'College of Agriculture',
  'College of Hill Agriculture',
];

const DEGREES = [
  'B.Sc. (Hons.) Horticulture',
  'B.Sc. (Hons.) Forestry',
  'B.Sc. (Hons.) Agriculture',
  'M.Sc. Fruit Science',
  'M.Sc. Vegetable Science',
  'M.Sc. Silviculture & Agroforestry',
  'Ph.D. Pomology & Horticulture',
  'Ph.D. Forestry & Wildlife Sciences',
];

const DISCIPLINES = [
  'Horticulture & Pomology',
  'Floriculture & Landscape',
  'Forest Biology & Tree Improvement',
  'Post Harvest Management',
  'Agroforestry & Ecology',
  'Agricultural Biotechnology',
];

const BATCHES = [
  '2026', '2025', '2024', '2023', '2022', '2021', '2020',
  '2019', '2018', '2017', '2016', '2015', '2014', '2013', '2012',
];

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [collegesList, setCollegesList] = useState(COLLEGES);
  const [coursesList, setCoursesList] = useState(DEGREES);
  const [disciplinesList, setDisciplinesList] = useState(DISCIPLINES);
  const [batchesList, setBatchesList] = useState(BATCHES);

  useEffect(() => {
    authApi.getRegistrationDropdowns().then((res) => {
      if (res?.data) {
        if (res.data.colleges?.length) setCollegesList(res.data.colleges.map((c) => c.name));
        if (res.data.courses?.length) setCoursesList(res.data.courses.map((c) => c.name));
        if (res.data.disciplines?.length) setDisciplinesList(res.data.disciplines.map((d) => d.name));
        if (res.data.batches?.length) setBatchesList(res.data.batches.map((b) => b.name));
      }
    });
  }, []);

  // Form State
  const [fullName, setFullName] = useState('');
  const [batch, setBatch] = useState('2025');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(DEGREES[0]);
  const [discipline, setDiscipline] = useState(DISCIPLINES[0]);
  const [passingYear, setPassingYear] = useState('2025');
  const [collegeName, setCollegeName] = useState(COLLEGES[0]);
  const [idNumber, setIdNumber] = useState('');
  const [gender, setGender] = useState('Male');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [consentChecked, setConsentChecked] = useState(true);

  // Captcha State
  const [captchaNum1, setCaptchaNum1] = useState(10);
  const [captchaNum2, setCaptchaNum2] = useState(6);
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  // Dropdown Modals / Selectors
  const [activeDropdown, setActiveDropdown] = useState(null);

  const refreshCaptcha = () => {
    const n1 = Math.floor(Math.random() * 12) + 1;
    const n2 = Math.floor(Math.random() * 9) + 1;
    setCaptchaNum1(n1);
    setCaptchaNum2(n2);
    setCaptchaAnswer('');
  };

  const handleRegister = () => {
    if (!fullName.trim()) {
      Alert.alert('Required Field', 'Please enter your Full Name.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Required Field', 'Please enter your Phone Number.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid Email Address.');
      return;
    }
    if (!password) {
      Alert.alert('Password Required', 'Please set your account password.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Password and Confirm Password do not match.');
      return;
    }
    const expected = captchaNum1 + captchaNum2;
    if (parseInt(captchaAnswer, 10) !== expected) {
      Alert.alert('Captcha Error', `Please solve the math puzzle correctly: ${captchaNum1} + ${captchaNum2} = ?`);
      return;
    }
    if (!consentChecked) {
      Alert.alert('Authorization Consent', 'Please accept the authorization consent to proceed with alumni registration.');
      return;
    }

    authApi.register({
      name: fullName.trim(),
      mobile: phone.trim(),
      email: email.trim(),
      password,
      password_confirmation: confirmPassword,
      college_id: 1,
      gender,
    });

    Alert.alert(
      'Registration Submitted!',
      `Dear ${fullName}, your alumni registration dossier has been submitted to the university registrar office for verification.\n\nYou will receive confirmation via SMS and Email at ${email}.`,
      [
        {
          text: 'Go to Profile',
          onPress: () => router.push('/(tabs)/profile'),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>

        <Text style={styles.navBarTitle} numberOfLines={1}>
          Alumni Registration
        </Text>

        <TouchableOpacity
          style={styles.signInTopBtn}
          onPress={() => router.push('/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.signInTopText}>Sign in</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        
        <LinearGradient
          colors={['#071D3F', '#0B3B82', '#1558B0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.logoWrap}>
              <Image
                source={UNIVERSITY_INFO.logoImage}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.gatewayBadge}>
              <Ionicons name="school" size={11} color="#F7D58B" style={{ marginRight: 4 }} />
              <Text style={styles.gatewayBadgeText}>ALUMNI GATEWAY</Text>
            </View>
          </View>

          <Text style={styles.heroUniversityTitle}>
            VCSG Uttarakhand University of Horticulture & Forestry
          </Text>
          <Text style={styles.heroSubtitle}>
            Register now to connect with alumni, batchmates, and faculty across Bharsar & Ranichauri campuses.
          </Text>

          
          <View style={styles.featurePillsRow}>
            <View style={styles.featurePill}>
              <Ionicons name="card-outline" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
              <Text style={styles.featurePillText}>Verified Credential</Text>
            </View>

            <View style={styles.featurePill}>
              <Ionicons name="globe-outline" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
              <Text style={styles.featurePillText}>Global Directory</Text>
            </View>

            <View style={styles.featurePill}>
              <Ionicons name="briefcase-outline" size={12} color="#F7D58B" style={{ marginRight: 4 }} />
              <Text style={styles.featurePillText}>Mentorship Network</Text>
            </View>
          </View>
        </LinearGradient>

        
        <View style={styles.formCard}>
          <View style={styles.formHeaderRow}>
            <View style={styles.createAccountBadge}>
              <Text style={styles.createAccountText}>CREATE ACCOUNT</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
              <Text style={styles.alreadyHaveText}>
                Already have an account? <Text style={styles.alreadyHaveHighlight}>Sign in</Text>
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.formMainHeading}>Alumni Registration</Text>
          <Text style={styles.formMainSub}>
            Fill in your academic and personal credentials to register for the portal.
          </Text>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="person-outline" size={12} color="#0B3B82" /> Full Name<Text style={styles.req}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Yogesh Pal"
              placeholderTextColor="#94A3B8"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          
          <View style={styles.rowTwoCols}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.inputLabel}>
                <Ionicons name="calendar-outline" size={12} color="#0B3B82" /> Batch Name<Text style={styles.req}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="2025"
                placeholderTextColor="#94A3B8"
                value={batch}
                onChangeText={setBatch}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>
                <Ionicons name="time-outline" size={12} color="#0B3B82" /> Passing Year<Text style={styles.req}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="2026"
                placeholderTextColor="#94A3B8"
                value={passingYear}
                onChangeText={setPassingYear}
                keyboardType="numeric"
              />
            </View>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="call-outline" size={12} color="#0B3B82" /> Phone Number<Text style={styles.req}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="+91 98765 43210"
              placeholderTextColor="#94A3B8"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="mail-outline" size={12} color="#0B3B82" /> Email Address<Text style={styles.req}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="alumni@domain.com"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="business-outline" size={12} color="#0B3B82" /> College Name<Text style={styles.req}>*</Text>
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
              {COLLEGES.map((col, idx) => {
                const isSelected = collegeName === col;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.choiceChip, isSelected && styles.choiceChipActive]}
                    onPress={() => setCollegeName(col)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.choiceChipText, isSelected && styles.choiceChipTextActive]}>
                      {col}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="school-outline" size={12} color="#0B3B82" /> Course / Degree<Text style={styles.req}>*</Text>
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
              {DEGREES.map((deg, idx) => {
                const isSelected = course === deg;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.choiceChip, isSelected && styles.choiceChipActive]}
                    onPress={() => setCourse(deg)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.choiceChipText, isSelected && styles.choiceChipTextActive]}>
                      {deg}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="leaf-outline" size={12} color="#0B3B82" /> Discipline<Text style={styles.req}>*</Text>
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
              {DISCIPLINES.map((disc, idx) => {
                const isSelected = discipline === disc;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.choiceChip, isSelected && styles.choiceChipActive]}
                    onPress={() => setDiscipline(disc)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.choiceChipText, isSelected && styles.choiceChipTextActive]}>
                      {disc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          
          <View style={styles.rowTwoCols}>
            <View style={[styles.inputGroup, { flex: 1.2, marginRight: 8 }]}>
              <Text style={styles.inputLabel}>
                <Ionicons name="barcode-outline" size={12} color="#0B3B82" /> ID / Enrollment
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="123123123"
                placeholderTextColor="#94A3B8"
                value={idNumber}
                onChangeText={setIdNumber}
              />
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>
                <Ionicons name="transgender-outline" size={12} color="#0B3B82" /> Gender<Text style={styles.req}>*</Text>
              </Text>
              <View style={styles.genderRow}>
                {['Male', 'Female'].map((g) => {
                  const isSelected = gender === g;
                  return (
                    <TouchableOpacity
                      key={g}
                      style={[styles.genderChip, isSelected && styles.genderChipActive]}
                      onPress={() => setGender(g)}
                    >
                      <Text style={[styles.genderChipText, isSelected && styles.genderChipTextActive]}>
                        {g}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="lock-closed-outline" size={12} color="#0B3B82" /> Password<Text style={styles.req}>*</Text>
            </Text>
            <View style={styles.passwordInputWrap}>
              <TextInput
                style={styles.passwordTextInput}
                placeholder="Enter password"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color="#64748B"
                />
              </TouchableOpacity>
            </View>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="shield-checkmark-outline" size={12} color="#0B3B82" /> Confirm Password<Text style={styles.req}>*</Text>
            </Text>
            <View style={styles.passwordInputWrap}>
              <TextInput
                style={styles.passwordTextInput}
                placeholder="Confirm password"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color="#64748B"
                />
              </TouchableOpacity>
            </View>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              <Ionicons name="shield-outline" size={12} color="#0B3B82" /> CAPTCHA Verification<Text style={styles.req}>*</Text>
            </Text>
            <View style={styles.captchaRow}>
              <View style={styles.captchaEquationBox}>
                <Text style={styles.captchaEquationText}>
                  {captchaNum1} + {captchaNum2} =
                </Text>
              </View>

              <TextInput
                style={styles.captchaInput}
                placeholder="Answer"
                placeholderTextColor="#94A3B8"
                value={captchaAnswer}
                onChangeText={setCaptchaAnswer}
                keyboardType="numeric"
              />

              <TouchableOpacity
                style={styles.captchaRefreshBtn}
                onPress={refreshCaptcha}
                activeOpacity={0.8}
              >
                <Ionicons name="refresh" size={18} color="#0B3B82" />
              </TouchableOpacity>
            </View>
          </View>

          
          <TouchableOpacity
            style={styles.consentRow}
            activeOpacity={0.8}
            onPress={() => setConsentChecked(!consentChecked)}
          >
            <View style={[styles.checkbox, consentChecked && styles.checkboxChecked]}>
              {consentChecked && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
            </View>

            <Text style={styles.consentText}>
              I authorize Veer Chandra Singh Garhwali Uttarakhand University of Horticulture & Forestry to contact me with updates and notifications via Email, SMS, WhatsApp and Call. This will override the registry on DND / NDNC.
            </Text>
          </TouchableOpacity>

          
          <TouchableOpacity
            style={styles.signUpBtn}
            activeOpacity={0.85}
            onPress={handleRegister}
          >
            <Ionicons name="person-add" size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.signUpBtnText}>Sign Up</Text>
          </TouchableOpacity>

          
          <View style={styles.bottomSignInRow}>
            <Text style={styles.bottomSignInText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/login')}>
              <Text style={styles.bottomSignInLink}>Sign in here</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 59, 130, 0.08)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.3,
  },
  signInTopBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  signInTopText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  
  heroBanner: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl + 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  logoWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    ...SHADOWS.small,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  gatewayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.4)',
  },
  gatewayBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.8,
  },
  heroUniversityTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 25,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#DCE7F5',
    lineHeight: 17,
    marginBottom: 12,
  },
  featurePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 4,
  },
  featurePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F7D58B',
  },

  /* FORM CARD */
  formCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: SPACING.md,
    marginTop: -22,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  formHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  createAccountBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  createAccountText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.5,
  },
  alreadyHaveText: {
    fontSize: 11,
    color: '#64748B',
  },
  alreadyHaveHighlight: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  formMainHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 3,
  },
  formMainSub: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
    lineHeight: 16.5,
  },

  /* Inputs */
  inputGroup: {
    marginBottom: 13,
  },
  inputLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 5,
  },
  req: {
    color: '#EF4444',
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 13,
    color: '#071D3F',
  },
  rowTwoCols: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  /* Chips selectors */
  chipsScroll: {
    flexDirection: 'row',
    marginTop: 2,
  },
  choiceChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  choiceChipActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  choiceChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  choiceChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* Gender */
  genderRow: {
    flexDirection: 'row',
    gap: 6,
  },
  genderChip: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B3B82',
  },
  genderChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  genderChipTextActive: {
    color: '#0B3B82',
    fontWeight: '800',
  },

  /* Password Wrap */
  passwordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 44,
  },
  passwordTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#071D3F',
  },

  /* Captcha */
  captchaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  captchaEquationBox: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captchaEquationText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0B3B82',
  },
  captchaInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#071D3F',
  },
  captchaRefreshBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Consent Checkbox */
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 6,
    marginBottom: 16,
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  consentText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: '#475569',
  },

  /* Sign Up Button */
  signUpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    ...SHADOWS.small,
    marginBottom: 14,
  },
  signUpBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  bottomSignInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSignInText: {
    fontSize: 12,
    color: '#64748B',
  },
  bottomSignInLink: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0B3B82',
  },
});
