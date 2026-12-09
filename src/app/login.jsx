import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Image,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { UNIVERSITY_INFO } from '../constants/mockData';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login: authLogin, isLoggedIn, user, logout } = useAuth();

  // Form State - Empty by default, 100% stable without focus-hopping
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = () => {
    Alert.prompt
      ? Alert.prompt(
          'Reset Password',
          'Enter your registered email address to receive password reset instructions:',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Send Reset Link',
              onPress: (val) =>
                Alert.alert(
                  'Password Reset Sent',
                  `Instructions have been dispatched to ${val || email || 'your email'}.`
                ),
            },
          ],
          'plain-text',
          email
        )
      : Alert.alert(
          'Forgot Password',
          'Please contact the university administrative cell at alumni@uuhf.ac.in or 01348-297808 to reset your account credentials.'
        );
  };

  const handleLogin = async (overrideEmail, overridePassword) => {
    const effectiveEmail = typeof overrideEmail === 'string' ? overrideEmail : email;
    const effectivePassword = typeof overridePassword === 'string' ? overridePassword : password;

    const loginEmail = (effectiveEmail || '').trim();
    const loginPass = (effectivePassword || '').trim();

    // Basic validations
    if (!loginEmail) {
      Alert.alert('Required Field', 'Please enter your registered email address.');
      return;
    }
    if (!loginEmail.includes('@') || !loginEmail.includes('.')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    if (!loginPass) {
      Alert.alert('Required Field', 'Please enter your account password.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login(loginEmail, loginPass);
      if (!res || !res.success) {
        const errorMsg =
          res?.message ||
          (res?.errors && Array.isArray(res.errors) ? res.errors.join('\n') : null) ||
          'Invalid email or password. Please check your credentials and try again.';
        Alert.alert('Login Failed', errorMsg);
        return;
      }

      // Strictly verified by backend server
      const uData = res.data?.user || res.data;
      authLogin({ ...uData, email: loginEmail });

      // Navigate to unified portal (renders role-tailored view based on user.isAdmin)
      router.replace('/admin');
    } catch (err) {
      console.warn('Login error:', err);
      Alert.alert(
        'Login Error',
        err?.message || 'Network error occurred while connecting to the server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      enabled={Platform.OS === 'ios'}
    >
      
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSub}>Central University Portal</Text>
        </View>

        <TouchableOpacity
          style={styles.homeShortcutButton}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.7}
        >
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        
        <LinearGradient
          colors={['#071D3F', '#0B3B82', '#1558B0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          
          <View style={styles.decorCircle1} />
          <View style={styles.decorCircle2} />

          
          <View style={styles.logoBadgeWrap}>
            <View style={styles.logoCircle}>
              <Image
                source={UNIVERSITY_INFO.logoImage}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
          </View>

          <Text style={styles.heroWelcomeTitle}>Welcome Back</Text>
          <Text style={styles.heroSubtext}>
            Veer Chandra Singh Garhwali Uttarakhand University of Horticulture & Forestry
          </Text>

          <View style={styles.portalTagPill}>
            <Ionicons name="shield-checkmark" size={13} color="#C89933" style={{ marginRight: 5 }} />
            <Text style={styles.portalTagText}>Official University Portal</Text>
          </View>
        </LinearGradient>

        
        <View style={styles.formContainer}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.formTitle}>Log In</Text>
              <Text style={styles.formSubtitle}>Sign in with your registered account</Text>
            </View>
          </View>

          
          <View style={styles.signupPromptRow}>
            <Text style={styles.signupPromptText}>Don't have an account? </Text>
            <TouchableOpacity
              onPress={() => router.push('/register')}
              activeOpacity={0.7}
            >
              <Text style={styles.signupLinkText}>Sign up</Text>
            </TouchableOpacity>
          </View>

          
          {isLoggedIn && user && (
            <View style={{
              backgroundColor: user.isAdmin ? '#FEF3C7' : '#EFF6FF',
              borderColor: user.isAdmin ? '#FDE68A' : '#BFDBFE',
              borderWidth: 1,
              borderRadius: 14,
              padding: 12,
              marginBottom: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={{ fontSize: 10.5, fontWeight: '800', color: user.isAdmin ? '#B45309' : '#1E40AF', letterSpacing: 0.5 }}>
                  LOGGED IN AS: {user.isAdmin ? 'ADMINISTRATOR' : 'ALUMNI MEMBER'}
                </Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                  {user.name} ({user.email})
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  logout();
                  setEmail('');
                  setPassword('');
                }}
                style={{
                  backgroundColor: '#FFFFFF',
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#EF4444' }}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          )}

          
          <View style={styles.inputFieldBlock}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <View style={styles.inputLeadingIcon}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color="#0B3B82"
                />
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your email"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                importantForAutofill="no"
                spellCheck={false}
              />
              {email.length > 0 && (
                <TouchableOpacity
                  onPress={() => setEmail('')}
                  style={styles.inputTrailingAction}
                >
                  <Ionicons name="close-circle" size={16} color="#CBD5E1" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          
          <View style={styles.inputFieldBlock}>
            <View style={styles.passwordLabelRow}>
              <Text style={styles.inputLabel}>Password</Text>
              <TouchableOpacity
                onPress={handleForgotPassword}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotPasswordLink}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputWrapper}>
              <View style={styles.inputLeadingIcon}>
                <Ionicons
                  name="key-outline"
                  size={19}
                  color="#0B3B82"
                />
              </View>
              <TextInput
                style={[styles.textInput, { paddingRight: 44 }]}
                placeholder="••••••••••••"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                importantForAutofill="no"
                spellCheck={false}
              />
              <TouchableOpacity
                style={styles.eyeToggleBtn}
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={19}
                  color={showPassword ? '#0B3B82' : '#94A3B8'}
                />
              </TouchableOpacity>
            </View>
          </View>

          
          <TouchableOpacity
            style={[styles.primaryLoginBtn, loading && { opacity: 0.7 }]}
            activeOpacity={0.85}
            onPress={() => handleLogin()}
            disabled={loading}
          >
            <LinearGradient
              colors={['#071D3F', '#0B3B82', '#1558B0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.loginBtnGradient}
            >
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.primaryLoginBtnText}>Verifying Credentials...</Text>
                </View>
              ) : (
                <>
                  <Text style={styles.primaryLoginBtnText}>Log In</Text>
                  <View style={styles.loginBtnArrowCircle}>
                    <Ionicons name="arrow-forward" size={16} color="#0B3B82" />
                  </View>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    backgroundColor: '#071D3F',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSub: {
    fontSize: 11,
    fontWeight: '500',
    color: '#93C5FD',
    marginTop: 1,
  },
  homeShortcutButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  heroBanner: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 28,
    paddingBottom: 40,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(200, 153, 51, 0.08)',
  },
  logoBadgeWrap: {
    marginBottom: 14,
  },
  logoCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    borderWidth: 2.5,
    borderColor: '#C89933',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  heroWelcomeTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    textAlign: 'center',
    marginBottom: 6,
  },
  heroSubtext: {
    fontSize: 12,
    fontWeight: '500',
    color: '#E0E7FF',
    textAlign: 'center',
    lineHeight: 17,
    maxWidth: 320,
    marginBottom: 14,
  },
  portalTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
  },
  portalTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F8FAFC',
    letterSpacing: 0.4,
  },

  formContainer: {
    marginTop: -20,
    marginHorizontal: SPACING.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    ...Platform.select({
      ios: {
        shadowColor: '#082552',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#071D3F',
    letterSpacing: 0.2,
  },
  formSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  shieldIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EAF3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  signupPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  signupPromptText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  signupLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
    textDecorationLine: 'underline',
  },

  // INPUT FIELDS
  inputFieldBlock: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 7,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  forgotPasswordLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 12,
  },
  inputLeadingIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  inputTrailingAction: {
    padding: 4,
  },
  eyeToggleBtn: {
    position: 'absolute',
    right: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  // CTA BUTTON
  primaryLoginBtn: {
    marginTop: 8,
    borderRadius: 14,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#0B3B82',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  loginBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    paddingHorizontal: 20,
  },
  primaryLoginBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    marginRight: 10,
  },
  loginBtnArrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  securityNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    marginBottom: 16,
  },
  securityNoticeText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },

  // CAMPUS HELPLINE FOOTER
  campusHelplineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  helplineIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EAF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  helplineTextCol: {
    flex: 1,
  },
  helplineTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
  },
  helplineSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },

  // DEMO CREDENTIALS SECTION
  demoSectionBox: {
    marginTop: 22,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  demoSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  demoSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
    letterSpacing: 0.3,
  },
  demoButtonsCol: {
    gap: 8,
  },
  demoFillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  demoFillBtnActive: {
    borderColor: '#0B3B82',
    backgroundColor: '#EFF6FF',
  },
  demoRoleIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EAF3FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  demoRoleTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  demoCredText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  demoActionChip: {
    backgroundColor: '#EAF3FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  demoActionChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
});
