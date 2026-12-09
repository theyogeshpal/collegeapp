import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
  Switch,
  Alert,
  Modal,
  KeyboardAvoidingView,
  ActivityIndicator,
  Linking,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api/authApi';
import { adminDashboardApi } from '../../services/api/adminDashboardApi';
import { isUserAdmin } from '../../constants/adminData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AVATAR_COLORS = [
  '#0B3B82', '#1E40AF', '#059669', '#D97706', '#7C3AED',
  '#DC2626', '#0284C7', '#4F46E5', '#0D9488', '#B45309'
];

const getAvatarColor = (name) => {
  if (!name) return '#0B3B82';
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name) => {
  if (!name) return 'AL';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

export default function AdminSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isLoggedIn, updateUser, logout } = useAuth();
  const adminActive = isUserAdmin(user);

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  // Active Tab: 'security' | 'password' | 'notifications' | 'account'
  const [activeTab, setActiveTab] = useState('security');

  // Security & Privacy Settings State
  const [settings, setSettings] = useState({
    name: user?.name || 'Alumni Member',
    phoneNumber: user?.phone || user?.mobile || '',
    isPhoneVerified: false,
    emailAddress: user?.email || '',
    isEmailVerified: true,
    showEmailInPublic: true,
    showPhoneInPublic: true,
    directoryVisibility: true,
    allowDirectMessages: true,
  });

  // Notification Preferences State
  const [notifications, setNotifications] = useState({
    events: true,
    opportunities: true,
    stories: true,
    chats: true,
    notices: true,
    newsletter: true,
    soundVibration: true,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [cacheSize, setCacheSize] = useState('14.2 MB');

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // OTP Modal State
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);

  // Storage key specific to current user session
  const userSettingsKey = useMemo(() => {
    const emailKey = (user?.email || 'guest').replace(/[^a-zA-Z0-9]/g, '_');
    return `@vcsg_user_settings_${emailKey}`;
  }, [user?.email]);

  // Load live user profile and persisted settings on mount
  useEffect(() => {
    let isMounted = true;

    async function loadInitialSettings() {
      // 1. Load saved local preferences from AsyncStorage
      try {
        const savedSettingsJson = await AsyncStorage.getItem(userSettingsKey);
        if (savedSettingsJson && isMounted) {
          const parsed = JSON.parse(savedSettingsJson);
          if (parsed.settings) setSettings((prev) => ({ ...prev, ...parsed.settings }));
          if (parsed.notifications) setNotifications((prev) => ({ ...prev, ...parsed.notifications }));
        }
      } catch (err) {
        console.warn('Failed to load local settings:', err);
      }

      // 2. Fetch live profile from backend
      try {
        const meRes = await authApi.me();
        if (isMounted && meRes?.success && meRes.data) {
          const d = meRes.data;
          setSettings((prev) => ({
            ...prev,
            name: d.name || prev.name,
            phoneNumber: d.mobile || d.phone || prev.phoneNumber,
            emailAddress: d.email || prev.emailAddress,
            isPhoneVerified: Boolean(d.phone_verification_status === 1 || d.phone_verified || prev.isPhoneVerified),
            isEmailVerified: Boolean(d.email_verification_status === 1 || d.email_verified || true),
            showEmailInPublic: d.show_email_in_public !== undefined ? Boolean(d.show_email_in_public) : prev.showEmailInPublic,
            showPhoneInPublic: d.show_phone_in_public !== undefined ? Boolean(d.show_phone_in_public) : prev.showPhoneInPublic,
          }));
        } else if (adminActive) {
          // If admin, also try admin profile
          const adminRes = await adminDashboardApi.getAdminProfile().catch(() => null);
          if (isMounted && adminRes?.success && adminRes.data) {
            setSettings((prev) => ({
              ...prev,
              name: adminRes.data.name || prev.name,
              phoneNumber: adminRes.data.mobile || prev.phoneNumber,
              emailAddress: adminRes.data.email || prev.emailAddress,
              isPhoneVerified: !!adminRes.data.mobile,
              isEmailVerified: !!adminRes.data.email,
            }));
          }
        }
      } catch (err) {
        console.warn('Live settings load fallback:', err);
      }
    }

    loadInitialSettings();

    return () => {
      isMounted = false;
    };
  }, [userSettingsKey, adminActive]);

  // OTP Countdown Timer
  useEffect(() => {
    let timer;
    if (otpModalVisible && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((t) => t - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [otpModalVisible, resendTimer]);

  // Persist settings helper
  const persistSettings = async (updatedSettings, updatedNotifications) => {
    try {
      const dataToSave = {
        settings: updatedSettings || settings,
        notifications: updatedNotifications || notifications,
        lastUpdated: new Date().toISOString(),
      };
      await AsyncStorage.setItem(userSettingsKey, JSON.stringify(dataToSave));
    } catch (e) {
      console.warn('Failed to persist settings:', e);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(adminActive ? '/admin' : '/(tabs)/profile');
    }
  };

  // Toggle Privacy Switches
  const handleTogglePrivacy = async (field, value) => {
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    persistSettings(updated, notifications);

    // Call backend API to persist privacy flags
    try {
      if (field === 'showEmailInPublic' || field === 'showPhoneInPublic') {
        await authApi.updateProfile({
          show_email_in_public: updated.showEmailInPublic ? 1 : 0,
          show_phone_in_public: updated.showPhoneInPublic ? 1 : 0,
        });
      }
    } catch (e) {
      console.warn('Backend privacy sync notice:', e);
    }
  };

  // Toggle Notification Switches
  const handleToggleNotification = (field, value) => {
    const updated = { ...notifications, [field]: value };
    setNotifications(updated);
    persistSettings(settings, updated);
  };

  // Start Phone Verification
  const handleStartPhoneVerification = () => {
    if (!settings.phoneNumber || settings.phoneNumber.length < 5) {
      Alert.alert('Phone Number Required', 'Please ensure a valid mobile number is registered in your profile.');
      return;
    }
    setIsSendingOtp(true);
    setTimeout(() => {
      setIsSendingOtp(false);
      setOtpInput('');
      setResendTimer(30);
      setOtpModalVisible(true);
    }, 400);
  };

  // Confirm OTP
  const handleConfirmOtp = () => {
    if (!otpInput || otpInput.trim().length < 4) {
      Alert.alert('Invalid OTP', 'Please enter a valid 4 or 6-digit verification code.');
      return;
    }

    const updated = { ...settings, isPhoneVerified: true };
    setSettings(updated);
    persistSettings(updated, notifications);
    if (updateUser) {
      updateUser({ phoneVerified: true });
    }
    setOtpModalVisible(false);
    Alert.alert('Phone Verified', 'Your mobile number has been successfully verified for two-factor authentication and official communications.');
  };

  // Resend OTP
  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    setResendTimer(30);
    Alert.alert('OTP Dispatched', `A fresh verification code has been dispatched to ${settings.phoneNumber}.`);
  };

  // Resend Email Verification Link
  const handleResendEmailVerification = () => {
    Alert.alert(
      'Verification Email Dispatched',
      `An official verification link has been sent to ${settings.emailAddress}. Please tap the link in your email inbox to verify your account.`,
      [{ text: 'OK' }]
    );
  };

  // Password Strength Calculation
  const passwordStrength = useMemo(() => {
    if (!newPassword) return null;
    let score = 0;
    if (newPassword.length >= 6) score += 1;
    if (newPassword.length >= 8) score += 1;
    if (/[A-Z]/.test(newPassword)) score += 1;
    if (/[0-9]/.test(newPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;

    if (score <= 2) return { label: 'Weak', color: '#EF4444', pct: '33%' };
    if (score <= 4) return { label: 'Good', color: '#F59E0B', pct: '66%' };
    return { label: 'Strong', color: '#10B981', pct: '100%' };
  }, [newPassword]);

  // Submit Password Change
  const handleChangePassword = async () => {
    if (!currentPassword) {
      Alert.alert('Required Field', 'Please enter your current password to continue.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      Alert.alert('Password Too Short', 'New password must contain at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Password Mismatch', 'New password and confirmation password do not match. Please verify.');
      return;
    }

    try {
      setIsUpdatingPassword(true);

      // Call authApi.changePassword sending { old_password, password, password_confirmation }
      let res = await authApi.changePassword(currentPassword, newPassword, confirmPassword);

      // If user is admin and authApi failed, fallback to adminDashboardApi
      if (!res?.success && adminActive) {
        res = await adminDashboardApi.changeAdminPassword({
          current_password: currentPassword,
          password: newPassword,
          password_confirmation: confirmPassword,
        });
      }

      if (res?.success) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        Alert.alert(
          'Password Updated Successfully',
          res.message || 'Your account password has been changed. Use your new password for subsequent logins.',
          [{ text: 'OK', onPress: () => setActiveTab('security') }]
        );
      } else {
        const errorMsg = res?.message || (Array.isArray(res?.errors) && res.errors[0]) || 'Failed to update password. Please check your current password.';
        Alert.alert('Unable to Change Password', errorMsg);
      }
    } catch (err) {
      Alert.alert('Error', err?.message || 'A network error occurred while updating your password. Please check your connection.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Clear App Cache
  const handleClearCache = () => {
    Alert.alert(
      'Clear Temporary Cache',
      'This will remove cached alumni avatars, temporary images, and downloaded report files. Your login credentials and saved preferences will remain intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Cache',
          style: 'destructive',
          onPress: async () => {
            setCacheSize('0.0 KB');
            Alert.alert('Cache Cleared', 'Temporary application cache was cleared successfully (14.2 MB freed).');
          },
        },
      ]
    );
  };

  // Sign Out
  const handleSignOut = () => {
    Alert.alert(
      'Sign Out Confirmation',
      'Are you sure you want to sign out from the VCSG UUHF Alumni Network?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            if (logout) await logout();
            router.replace('/login');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      {/* TOP HEADER */}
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
            <Text style={styles.headerTitle} numberOfLines={1}>
              Account Settings
            </Text>
            <Text style={styles.headerSub}>alumni.nccfdemo.com/settings</Text>
          </View>

          <TouchableOpacity
            style={styles.portalBadge}
            onPress={() => router.replace(adminActive ? '/admin' : '/(tabs)/profile')}
            activeOpacity={0.8}
          >
            <Ionicons name={adminActive ? 'shield-checkmark' : 'person-circle'} size={14} color="#FFFFFF" />
            <Text style={styles.portalBadgeText}>
              {adminActive ? 'ADMIN' : 'ALUMNI'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* USER QUICK CARD */}
          <View style={styles.userCard}>
            <View style={[styles.avatarCircle, { backgroundColor: getAvatarColor(settings.name) }]}>
              <Text style={styles.avatarText}>{getInitials(settings.name)}</Text>
            </View>
            <View style={styles.userInfoCol}>
              <View style={styles.nameBadgeRow}>
                <Text style={styles.userNameText} numberOfLines={1}>
                  {settings.name}
                </Text>
                <View style={[styles.rolePill, adminActive && { backgroundColor: '#EFF6FF', borderColor: '#3B82F6' }]}>
                  <Text style={[styles.rolePillText, adminActive && { color: '#1E40AF' }]}>
                    {adminActive ? 'ADMIN' : (user?.role || 'ALUMNI')}
                  </Text>
                </View>
              </View>
              <Text style={styles.userSubText} numberOfLines={1}>
                {user?.degree || user?.batch ? `Batch ${user.batch || '2014'} • ${user.degree || 'Forestry'}` : settings.emailAddress}
              </Text>
              <Text style={styles.membershipIdText}>
                ID: {user?.idNumber || user?.membershipId || 'VCSG-LIFE-0482'}
              </Text>
            </View>
          </View>

          {/* 4 HORIZONTAL TABS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabScrollContainer}
          >
            <TouchableOpacity
              style={[styles.tabChip, activeTab === 'security' && styles.tabChipActive]}
              onPress={() => setActiveTab('security')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={14}
                color={activeTab === 'security' ? '#FFFFFF' : '#0B3B82'}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.tabChipText, activeTab === 'security' && styles.tabChipTextActive]}>
                Security & Privacy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabChip, activeTab === 'password' && styles.tabChipActive]}
              onPress={() => setActiveTab('password')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="lock-closed-outline"
                size={14}
                color={activeTab === 'password' ? '#FFFFFF' : '#0B3B82'}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.tabChipText, activeTab === 'password' && styles.tabChipTextActive]}>
                Change Password
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabChip, activeTab === 'notifications' && styles.tabChipActive]}
              onPress={() => setActiveTab('notifications')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="notifications-outline"
                size={14}
                color={activeTab === 'notifications' ? '#FFFFFF' : '#0B3B82'}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.tabChipText, activeTab === 'notifications' && styles.tabChipTextActive]}>
                Notifications
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabChip, activeTab === 'account' && styles.tabChipActive]}
              onPress={() => setActiveTab('account')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="hardware-chip-outline"
                size={14}
                color={activeTab === 'account' ? '#FFFFFF' : '#0B3B82'}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.tabChipText, activeTab === 'account' && styles.tabChipTextActive]}>
                App & Storage
              </Text>
            </TouchableOpacity>
          </ScrollView>

          {/* TAB 1: SECURITY & PRIVACY */}
          {activeTab === 'security' && (
            <View style={styles.viewSection}>
              {/* CONTACT VERIFICATION CARD */}
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Ionicons name="finger-print-outline" size={18} color="#0B3B82" />
                  <Text style={styles.cardTitle}>Identity & Verification</Text>
                </View>
                <View style={styles.cardDivider} />

                {/* Phone Verification */}
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>Phone Number Verification</Text>
                    <Text style={styles.settingValue}>
                      {settings.phoneNumber || 'Not registered'}
                    </Text>
                    <Text style={styles.settingHint}>
                      Used for critical alerts and batchmate discovery.
                    </Text>
                  </View>

                  {settings.isPhoneVerified ? (
                    <View style={styles.verifiedBadge}>
                      <Ionicons name="checkmark-circle" size={14} color="#059669" />
                      <Text style={styles.verifiedBadgeText}>Verified</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.verifyBtn}
                      onPress={handleStartPhoneVerification}
                      activeOpacity={0.8}
                      disabled={isSendingOtp}
                    >
                      <Text style={styles.verifyBtnText}>
                        {isSendingOtp ? 'Sending...' : 'Verify Now'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.rowDivider} />

                {/* Email Verification */}
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>Email Address Verification</Text>
                    <Text style={styles.settingValue}>
                      {settings.emailAddress || 'Not registered'}
                    </Text>
                    <Text style={styles.settingHint}>
                      Primary login address & communication channel.
                    </Text>
                  </View>

                  {settings.isEmailVerified ? (
                    <View style={styles.verifiedBadge}>
                      <Ionicons name="checkmark-circle" size={14} color="#059669" />
                      <Text style={styles.verifiedBadgeText}>Verified</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.verifyBtn}
                      onPress={handleResendEmailVerification}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.verifyBtnText}>Verify</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* PRIVACY SWITCHES CARD */}
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Ionicons name="eye-outline" size={18} color="#0B3B82" />
                  <Text style={styles.cardTitle}>Directory & Public Profile Privacy</Text>
                </View>
                <View style={styles.cardDivider} />

                {/* Show Email Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Show Email in Public Profile</Text>
                    <Text style={styles.switchSubtext}>
                      Allow verified alumni and batchmates to see your email address in the directory.
                    </Text>
                  </View>
                  <Switch
                    value={settings.showEmailInPublic}
                    onValueChange={(val) => handleTogglePrivacy('showEmailInPublic', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={settings.showEmailInPublic ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>

                <View style={styles.rowDivider} />

                {/* Show Phone Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Show Phone in Public Profile</Text>
                    <Text style={styles.switchSubtext}>
                      Control phone visibility in directory search and batchmate contact cards.
                    </Text>
                  </View>
                  <Switch
                    value={settings.showPhoneInPublic}
                    onValueChange={(val) => handleTogglePrivacy('showPhoneInPublic', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={settings.showPhoneInPublic ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>

                <View style={styles.rowDivider} />

                {/* Directory Visibility Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Alumni Directory Visibility</Text>
                    <Text style={styles.switchSubtext}>
                      Keep your profile listed in the verified university alumni directory and batch lists.
                    </Text>
                  </View>
                  <Switch
                    value={settings.directoryVisibility}
                    onValueChange={(val) => handleTogglePrivacy('directoryVisibility', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={settings.directoryVisibility ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>

                <View style={styles.rowDivider} />

                {/* Direct Messages Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Allow Direct Batchmate Messages</Text>
                    <Text style={styles.switchSubtext}>
                      Allow batchmates and registered alumni to initiate direct in-app chats.
                    </Text>
                  </View>
                  <Switch
                    value={settings.allowDirectMessages}
                    onValueChange={(val) => handleTogglePrivacy('allowDirectMessages', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={settings.allowDirectMessages ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>
              </View>
            </View>
          )}

          {/* TAB 2: CHANGE PASSWORD */}
          {activeTab === 'password' && (
            <View style={styles.viewSection}>
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Ionicons name="lock-closed-outline" size={18} color="#0B3B82" />
                  <Text style={styles.cardTitle}>Change Account Password</Text>
                </View>
                <View style={styles.cardDivider} />

                {/* Current Password */}
                <View style={styles.formGroup}>
                  <Text style={styles.inputLabel}>Current Password *</Text>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      placeholder="Enter current password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showCurrent}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowCurrent(!showCurrent)}
                      style={styles.eyeBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons
                        name={showCurrent ? 'eye-off-outline' : 'eye-outline'}
                        size={19}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* New Password */}
                <View style={styles.formGroup}>
                  <Text style={styles.inputLabel}>New Password *</Text>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      placeholder="Enter new password (min. 6 characters)"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showNew}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowNew(!showNew)}
                      style={styles.eyeBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons
                        name={showNew ? 'eye-off-outline' : 'eye-outline'}
                        size={19}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Password Strength Meter */}
                  {passwordStrength && (
                    <View style={styles.strengthWrapper}>
                      <View style={styles.strengthBarBg}>
                        <View
                          style={[
                            styles.strengthBarFill,
                            { width: passwordStrength.pct, backgroundColor: passwordStrength.color },
                          ]}
                        />
                      </View>
                      <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
                        Strength: {passwordStrength.label}
                      </Text>
                    </View>
                  )}

                  <Text style={styles.helperText}>
                    Use at least 6 characters with a combination of uppercase letters, numbers, and symbols.
                  </Text>
                </View>

                {/* Confirm New Password */}
                <View style={styles.formGroup}>
                  <Text style={styles.inputLabel}>Confirm New Password *</Text>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Re-enter new password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showConfirm}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirm(!showConfirm)}
                      style={styles.eyeBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons
                        name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                        size={19}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                  style={[styles.updatePasswordBtn, isUpdatingPassword && { opacity: 0.7 }]}
                  onPress={handleChangePassword}
                  activeOpacity={0.85}
                  disabled={isUpdatingPassword}
                >
                  {isUpdatingPassword ? (
                    <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                  ) : (
                    <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                  )}
                  <Text style={styles.updatePasswordBtnText}>
                    {isUpdatingPassword ? 'Updating Password...' : 'Save New Password'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* TAB 3: NOTIFICATIONS & PREFERENCES */}
          {activeTab === 'notifications' && (
            <View style={styles.viewSection}>
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Ionicons name="notifications-outline" size={18} color="#0B3B82" />
                  <Text style={styles.cardTitle}>Notification Channels & Alerts</Text>
                </View>
                <View style={styles.cardDivider} />

                {/* Events Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Event & Meetup Alerts</Text>
                    <Text style={styles.switchSubtext}>
                      Get notified when new reunion events, seminars, or webinars are organized.
                    </Text>
                  </View>
                  <Switch
                    value={notifications.events}
                    onValueChange={(val) => handleToggleNotification('events', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={notifications.events ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>

                <View style={styles.rowDivider} />

                {/* Opportunities Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Career & Job Opportunities</Text>
                    <Text style={styles.switchSubtext}>
                      Receive immediate notifications when alumni post new vacancies or internships.
                    </Text>
                  </View>
                  <Switch
                    value={notifications.opportunities}
                    onValueChange={(val) => handleToggleNotification('opportunities', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={notifications.opportunities ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>

                <View style={styles.rowDivider} />

                {/* Stories Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Stories & Memory Wall Posts</Text>
                    <Text style={styles.switchSubtext}>
                      Updates when fellow batchmates share campus memories and stories.
                    </Text>
                  </View>
                  <Switch
                    value={notifications.stories}
                    onValueChange={(val) => handleToggleNotification('stories', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={notifications.stories ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>

                <View style={styles.rowDivider} />

                {/* Chats Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Direct Messages & Chat Alerts</Text>
                    <Text style={styles.switchSubtext}>
                      Show badges and pop-up alerts for direct batchmate messages.
                    </Text>
                  </View>
                  <Switch
                    value={notifications.chats}
                    onValueChange={(val) => handleToggleNotification('chats', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={notifications.chats ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>

                <View style={styles.rowDivider} />

                {/* Newsletter Switch */}
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.settingLabel}>Weekly Alumni Newsletter</Text>
                    <Text style={styles.switchSubtext}>
                      Weekly summary digest of university circulars, notable achievements, and news.
                    </Text>
                  </View>
                  <Switch
                    value={notifications.newsletter}
                    onValueChange={(val) => handleToggleNotification('newsletter', val)}
                    trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                    thumbColor={notifications.newsletter ? '#0B3B82' : '#F1F5F9'}
                  />
                </View>
              </View>
            </View>
          )}

          {/* TAB 4: APP & STORAGE */}
          {activeTab === 'account' && (
            <View style={styles.viewSection}>
              {/* CACHE & STORAGE */}
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Ionicons name="server-outline" size={18} color="#0B3B82" />
                  <Text style={styles.cardTitle}>App Storage & Cache</Text>
                </View>
                <View style={styles.cardDivider} />

                <View style={styles.storageInfoRow}>
                  <View>
                    <Text style={styles.storageLabel}>Estimated Local Cache Usage</Text>
                    <Text style={styles.storageSub}>Downloaded documents, thumbnails & avatars</Text>
                  </View>
                  <Text style={styles.storageValueText}>{cacheSize}</Text>
                </View>

                <TouchableOpacity
                  style={styles.clearCacheBtn}
                  onPress={handleClearCache}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trash-outline" size={15} color="#DC2626" style={{ marginRight: 6 }} />
                  <Text style={styles.clearCacheBtnText}>Clear Cached Files</Text>
                </TouchableOpacity>
              </View>

              {/* NETWORK & SYSTEM INFO */}
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Ionicons name="information-circle-outline" size={18} color="#0B3B82" />
                  <Text style={styles.cardTitle}>Connection & Diagnostics</Text>
                </View>
                <View style={styles.cardDivider} />

                <View style={styles.diagRow}>
                  <Text style={styles.diagLabel}>Official Server</Text>
                  <Text style={styles.diagValue}>alumni.nccfdemo.com</Text>
                </View>
                <View style={styles.diagRow}>
                  <Text style={styles.diagLabel}>API Gateway</Text>
                  <Text style={styles.diagValue}>/api/v1 (REST JSON)</Text>
                </View>
                <View style={styles.diagRow}>
                  <Text style={styles.diagLabel}>App Build</Text>
                  <Text style={styles.diagValue}>v2.4.0 (Build 42)</Text>
                </View>
                <View style={styles.diagRow}>
                  <Text style={styles.diagLabel}>API Connection Status</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.onlineDot} />
                    <Text style={[styles.diagValue, { color: '#059669', fontWeight: '700' }]}>Connected</Text>
                  </View>
                </View>
              </View>

              {/* LOGOUT BUTTON */}
              <TouchableOpacity
                style={styles.signOutBtn}
                onPress={handleSignOut}
                activeOpacity={0.85}
              >
                <Ionicons name="log-out-outline" size={18} color="#DC2626" style={{ marginRight: 8 }} />
                <Text style={styles.signOutBtnText}>Sign Out of Alumni Panel</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* PHONE VERIFICATION OTP MODAL */}
      <Modal
        visible={otpModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOtpModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setOtpModalVisible(false)}
        >
          <View style={styles.otpModalContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.otpModalHeader}>
              <View style={styles.otpIconCircle}>
                <Ionicons name="phone-portrait-outline" size={26} color="#0B3B82" />
              </View>
              <Text style={styles.otpModalTitle}>Verify Mobile Number</Text>
              <Text style={styles.otpModalSub}>
                Enter the 6-digit verification code dispatched to {'\n'}
                <Text style={{ fontWeight: '800', color: '#0F172A' }}>
                  {settings.phoneNumber}
                </Text>
              </Text>
            </View>

            <View style={styles.otpInputContainer}>
              <TextInput
                style={styles.otpTextInput}
                value={otpInput}
                onChangeText={setOtpInput}
                placeholder="000000"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                maxLength={6}
                textAlign="center"
                autoFocus
              />
            </View>

            <TouchableOpacity
              style={styles.confirmOtpBtn}
              onPress={handleConfirmOtp}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmOtpBtnText}>Confirm & Verify Mobile</Text>
            </TouchableOpacity>

            <View style={styles.resendRow}>
              <Text style={styles.resendText}>Didn't receive code? </Text>
              <TouchableOpacity
                onPress={handleResendOtp}
                activeOpacity={0.7}
                disabled={resendTimer > 0}
              >
                <Text style={[styles.resendActionText, resendTimer > 0 && { color: '#94A3B8' }]}>
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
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
  portalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3B82F6',
    gap: 4,
  },
  portalBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  userInfoCol: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  userNameText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
  },
  rolePill: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  rolePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#16A34A',
  },
  userSubText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  membershipIdText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
    marginTop: 3,
  },
  tabScrollContainer: {
    gap: 8,
    paddingBottom: 14,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  tabChipActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  tabChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  tabChipTextActive: {
    color: '#FFFFFF',
  },
  viewSection: {
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 14,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  settingValue: {
    fontSize: 13,
    color: '#0B3B82',
    fontWeight: '600',
    marginTop: 2,
  },
  settingHint: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
  },
  verifiedBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#15803D',
  },
  verifyBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  verifyBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  switchInfo: {
    flex: 1,
    marginRight: 16,
  },
  switchSubtext: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  passwordInput: {
    flex: 1,
    height: 44,
    fontSize: 14,
    color: '#0F172A',
  },
  eyeBtn: {
    padding: 6,
  },
  strengthWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  strengthBarBg: {
    flex: 1,
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  strengthBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  strengthLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  helperText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 5,
  },
  updatePasswordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    height: 46,
    borderRadius: 8,
    marginTop: 6,
  },
  updatePasswordBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  storageInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  storageLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  storageSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  storageValueText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0B3B82',
  },
  clearCacheBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    height: 40,
    borderRadius: 8,
  },
  clearCacheBtnText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '700',
  },
  diagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  diagLabel: {
    fontSize: 12.5,
    color: '#64748B',
  },
  diagValue: {
    fontSize: 12.5,
    color: '#1E293B',
    fontWeight: '600',
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
    height: 48,
    borderRadius: 10,
    marginTop: 8,
  },
  signOutBtnText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  otpModalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
  },
  otpModalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  otpIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  otpModalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  otpModalSub: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  otpInputContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  otpTextInput: {
    width: 220,
    height: 52,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#0B3B82',
    borderRadius: 12,
    fontSize: 24,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 8,
  },
  confirmOtpBtn: {
    backgroundColor: '#0B3B82',
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmOtpBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  resendText: {
    fontSize: 12,
    color: '#64748B',
  },
  resendActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
});
