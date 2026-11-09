import React, { useState } from 'react';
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
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login: authLogin } = useAuth();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Captcha State (e.g. 3 - 2 = 1, or dynamic)
  const [captchaNum1, setCaptchaNum1] = useState(8);
  const [captchaNum2, setCaptchaNum2] = useState(3);
  const [captchaOperator, setCaptchaOperator] = useState('-'); // '-' or '+'
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  const refreshCaptcha = () => {
    const isSub = Math.random() > 0.5;
    if (isSub) {
      const n1 = Math.floor(Math.random() * 8) + 3;
      const n2 = Math.floor(Math.random() * (n1 - 1)) + 1;
      setCaptchaNum1(n1);
      setCaptchaNum2(n2);
      setCaptchaOperator('-');
    } else {
      const n1 = Math.floor(Math.random() * 9) + 1;
      const n2 = Math.floor(Math.random() * 9) + 1;
      setCaptchaNum1(n1);
      setCaptchaNum2(n2);
      setCaptchaOperator('+');
    }
    setCaptchaAnswer('');
  };

  const handleForgotPassword = () => {
    Alert.prompt
      ? Alert.prompt(
          'Reset Password',
          'Enter your registered alumni email address to receive reset instructions:',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Send Reset Link',
              onPress: (val) =>
                Alert.alert(
                  'Password Reset Sent',
                  `Instructions have been dispatched to ${val || 'your email'}.`
                ),
            },
          ],
          'plain-text',
          email
        )
      : Alert.alert(
          'Forgot Password',
          'Please contact the alumni administrative cell at alumni@uuhf.ac.in or 01348-297808 to reset your account credentials.'
        );
  };

  const handleLogin = () => {
    // Basic validations
    if (!email.trim()) {
      Alert.alert('Required Field', 'Please enter your registered email address.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    if (!password.trim()) {
      Alert.alert('Required Field', 'Please enter your account password.');
      return;
    }

    // Verify Captcha
    const expected =
      captchaOperator === '+'
        ? captchaNum1 + captchaNum2
        : captchaNum1 - captchaNum2;

    if (parseInt(captchaAnswer.trim(), 10) !== expected) {
      Alert.alert(
        'Captcha Error',
        `Incorrect Captcha answer. Please solve: ${captchaNum1} ${captchaOperator} ${captchaNum2}`
      );
      refreshCaptcha();
      return;
    }

    // Successful login simulation
    authLogin({ email });

    Alert.alert(
      'Welcome Back!',
      `Logged in successfully as ${email}.\nWelcome to the VCSG UUHF Alumni Portal.`,
      [
        {
          text: 'Continue to Portal',
          onPress: () => router.replace('/(tabs)/profile'),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      {/* 1. TOP NAVBAR HEADER */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>

        <Text style={styles.navBarTitle}>Alumni Portal Login</Text>

        <TouchableOpacity
          style={styles.homeShortcutButton}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.8}
        >
          <Ionicons name="home-outline" size={18} color="#071D3F" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardContainer}>
          {/* ========================================================
              LEFT PANEL (Dark Blue Branding Card matching screenshot)
              ======================================================== */}
          <LinearGradient
            colors={['#071D3F', '#0B3B82', '#0A2540']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.leftPanel}
          >
            {/* Top row with Logo and ALUMNI GATEWAY badge */}
            <View style={styles.brandingHeaderRow}>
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

            {/* University Title & Description */}
            <Text style={styles.uniTitle}>
              VCSG Uttarakhand{'\n'}University of Horticulture &{'\n'}Forestry
            </Text>

            <Text style={styles.uniSubtitle}>
              Register now to see people who have attended or graduated from a particular school, college or university.
            </Text>

            <View style={styles.dividerLine} />

            {/* Bottom Campus Info Card */}
            <View style={styles.bottomCampusBox}>
              <View style={styles.campusIconBox}>
                <Ionicons name="business" size={16} color="#F7D58B" />
              </View>
              <View style={styles.campusTextBox}>
                <Text style={styles.campusBoxTitle}>
                  VCSG Uttarakhand University of Horticulture & Forestry
                </Text>
                <Text style={styles.campusBoxLocation}>
                  📍 Bharsar, Pauri Garhwal (Uttarakhand)
                </Text>
              </View>
            </View>
          </LinearGradient>

          {/* ========================================================
              RIGHT PANEL (White Login Form matching screenshot)
              ======================================================== */}
          <View style={styles.rightFormPanel}>
            {/* Sign In Pill Badge */}
            <View style={styles.signInBadge}>
              <Text style={styles.signInBadgeText}>SIGN IN</Text>
            </View>

            {/* Title & Subtitle */}
            <Text style={styles.formTitle}>Alumni Portal Login</Text>
            <View style={styles.switchRow}>
              <Text style={styles.switchQuestion}>Don't have an account? </Text>
              <TouchableOpacity
                onPress={() => router.push('/register')}
                activeOpacity={0.7}
              >
                <Text style={styles.switchLink}>Create Account</Text>
              </TouchableOpacity>
            </View>

            {/* INPUT 1: EMAIL ADDRESS */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="mail-outline" size={14} color="#0B3B82" style={{ marginRight: 5 }} />
                <Text style={styles.inputLabel}>
                  Email Address <Text style={styles.reqStar}>*</Text>
                </Text>
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="Your registered email address"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* INPUT 2: PASSWORD */}
            <View style={styles.inputGroup}>
              <View style={styles.passwordLabelRow}>
                <View style={styles.labelRow}>
                  <Ionicons name="lock-closed-outline" size={14} color="#0B3B82" style={{ marginRight: 5 }} />
                  <Text style={styles.inputLabel}>
                    Password <Text style={styles.reqStar}>*</Text>
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={handleForgotPassword}
                  activeOpacity={0.7}
                >
                  <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.passwordInputWrap}>
                <TextInput
                  style={[styles.textInput, { paddingRight: 45 }]}
                  placeholder="••••••••"
                  placeholderTextColor="#94A3B8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.eyeIconBtn}
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* INPUT 3: CAPTCHA */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="shield-checkmark-outline" size={14} color="#0B3B82" style={{ marginRight: 5 }} />
                <Text style={styles.inputLabel}>
                  CAPTCHA <Text style={styles.reqStar}>*</Text>
                </Text>
              </View>

              <View style={styles.captchaRow}>
                <View style={styles.captchaMathBox}>
                  <Text style={styles.captchaMathText}>
                    {captchaNum1} {captchaOperator} {captchaNum2} =
                  </Text>
                </View>

                <TextInput
                  style={styles.captchaInput}
                  placeholder="?"
                  placeholderTextColor="#94A3B8"
                  keyboardType="number-pad"
                  value={captchaAnswer}
                  onChangeText={setCaptchaAnswer}
                  maxLength={4}
                />

                <TouchableOpacity
                  style={styles.captchaRefreshBtn}
                  onPress={refreshCaptcha}
                  activeOpacity={0.7}
                  accessibilityLabel="Refresh Captcha"
                >
                  <Ionicons name="refresh-outline" size={18} color="#0B3B82" />
                </TouchableOpacity>
              </View>
            </View>

            {/* PRIMARY CTA BUTTON: SIGN IN TO PORTAL */}
            <TouchableOpacity
              style={styles.signInButton}
              activeOpacity={0.85}
              onPress={handleLogin}
            >
              <Ionicons name="log-in-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.signInButtonText}>Sign In to Portal</Text>
            </TouchableOpacity>

            {/* Quick Fill Test Credentials */}
            <View style={styles.quickCredentialsBox}>
              <Text style={styles.quickCredentialsTitle}>⚡ Quick Fill Test Alumni</Text>
              <View style={styles.quickCredentialsRow}>
                <TouchableOpacity
                  style={styles.quickFillPill}
                  activeOpacity={0.7}
                  onPress={() => {
                    setEmail('bhattshwetafri@gmail.com');
                    setPassword('123456789');
                    const expected =
                      captchaOperator === '+'
                        ? captchaNum1 + captchaNum2
                        : captchaNum1 - captchaNum2;
                    setCaptchaAnswer(expected.toString());
                  }}
                >
                  <Ionicons name="person" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                  <Text style={styles.quickFillText}>SHWETA (Alumni)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.quickFillPill}
                  activeOpacity={0.7}
                  onPress={() => {
                    setEmail('Vm6715115@gmail.com');
                    setPassword('123456');
                    const expected =
                      captchaOperator === '+'
                        ? captchaNum1 + captchaNum2
                        : captchaNum1 - captchaNum2;
                    setCaptchaAnswer(expected.toString());
                  }}
                >
                  <Ionicons name="person" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                  <Text style={styles.quickFillText}>Vishal (Alumni)</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bottom Alternative Link */}
            <View style={styles.bottomAlternateWrap}>
              <Text style={styles.bottomAlternateText}>
                New graduate or degree holder?{' '}
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/register')}
                activeOpacity={0.7}
              >
                <Text style={styles.bottomAlternateLink}>Register Here</Text>
              </TouchableOpacity>
            </View>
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
  homeShortcutButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingTop: SPACING.lg,
  },

  /* MAIN CARD WRAPPER */
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.medium,
  },

  /* LEFT BRANDING PANEL */
  leftPanel: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  brandingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  logoWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    borderWidth: 1.5,
    borderColor: '#F7D58B',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  gatewayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(247, 213, 139, 0.4)',
  },
  gatewayBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },
  uniTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 23,
    marginBottom: 8,
  },
  uniSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: '#DCE7F5',
    marginBottom: 14,
  },
  dividerLine: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginBottom: 14,
  },
  bottomCampusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  campusIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(247, 213, 139, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  campusTextBox: {
    flex: 1,
  },
  campusBoxTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  campusBoxLocation: {
    fontSize: 10,
    color: '#F7D58B',
  },

  /* RIGHT FORM PANEL */
  rightFormPanel: {
    padding: SPACING.lg,
  },
  signInBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    marginBottom: 10,
  },
  signInBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.8,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  switchQuestion: {
    fontSize: 12,
    color: '#64748B',
  },
  switchLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* INPUTS */
  inputGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  reqStar: {
    color: '#EF4444',
  },
  forgotPasswordText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#0B3B82',
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: '#071D3F',
  },
  passwordInputWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  eyeIconBtn: {
    position: 'absolute',
    right: 12,
    padding: 6,
  },

  /* CAPTCHA */
  captchaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  captchaMathBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  captchaMathText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 1,
  },
  captchaInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '700',
    color: '#071D3F',
    textAlign: 'center',
  },
  captchaRefreshBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* PRIMARY BUTTON */
  signInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    marginTop: 6,
    marginBottom: 14,
    ...SHADOWS.small,
  },
  signInButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* BOTTOM ALTERNATE */
  bottomAlternateWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomAlternateText: {
    fontSize: 12,
    color: '#64748B',
  },
  bottomAlternateLink: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0B3B82',
  },

  /* QUICK CREDENTIALS */
  quickCredentialsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  quickCredentialsTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quickCredentialsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickFillPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingVertical: 6,
    borderRadius: 6,
  },
  quickFillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
});
