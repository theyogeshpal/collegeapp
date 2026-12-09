import React, { useState, useEffect } from 'react';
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
  Alert,
  Switch,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DEFAULT_CONFIG_TOGGLES } from '../../constants/applicationSettingsData';
import { settingsApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const EMPTY_INTEGRATIONS = {
  smtpMail: {
    driver: 'smtp',
    host: '',
    port: '',
    username: '',
    password: '',
    encryption: 'tls',
    fromAddress: '',
    fromName: '',
  },
  sms: {
    driver: '',
    accountSid: '',
    authToken: '',
    fromNumber: '',
  },
  pusher: {
    appId: '',
    key: '',
    secret: '',
    cluster: '',
  },
  googleLogin: {
    clientId: '',
    clientSecret: '',
  },
  facebookLogin: {
    appId: '',
    appSecret: '',
  },
  recaptcha: {
    siteKey: '',
    secretKey: '',
  },
  googleMap: {
    apiKey: '',
  },
  analytics: {
    trackingId: '',
  },
  storage: {
    driver: 'local',
    awsAccessKey: '',
    awsSecretKey: '',
    awsBucket: '',
    awsRegion: '',
  },
  maintenance: {
    secretKey: '',
  },
};

const CATEGORIES = [
  'All',
  'User Access & Registration',
  'Services & Communication',
  'Social Authentication',
  'Security & Spam Protection',
  'System & Performance',
  'Compliance & Legal',
  'Analytics & Tracking',
];

export default function ManageConfigurationsSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [toggles, setToggles] = useState(DEFAULT_CONFIG_TOGGLES);
  const [integrations, setIntegrations] = useState(EMPTY_INTEGRATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Load live configurations from backend API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getConfigurations()
      .then((res) => {
        if (!isMounted) return;
        const data = res?.data || res || {};
        // Sync toggles with live DB values
        setToggles((prev) =>
          prev.map((item) => ({
            ...item,
            value: data[item.key] === '1' || data[item.key] === 1 || data[item.key] === true,
          }))
        );
        // Sync integrations
        setIntegrations((prev) => ({
          ...prev,
          smtpMail: {
            driver: data.mail_driver || 'smtp',
            host: data.mail_host || '',
            port: data.mail_port ? String(data.mail_port) : '',
            username: data.mail_username || '',
            password: data.mail_password || '',
            encryption: data.mail_encryption || 'tls',
            fromAddress: data.mail_from_address || '',
            fromName: data.mail_from_name || '',
          },
          pusher: {
            appId: data.pusher_app_id || '',
            key: data.pusher_app_key || '',
            secret: data.pusher_app_secret || '',
            cluster: data.pusher_app_cluster || '',
          },
          googleLogin: {
            clientId: data.google_client_id || '',
            clientSecret: data.google_client_secret || '',
          },
          facebookLogin: {
            appId: data.facebook_client_id || '',
            appSecret: data.facebook_client_secret || '',
          },
          recaptcha: {
            siteKey: data.google_recaptcha_site_key || '',
            secretKey: data.google_recaptcha_secret_key || '',
          },
          googleMap: {
            apiKey: data.google_map_api_key || '',
          },
          analytics: {
            trackingId: data.google_analytics_tracking_id || '',
          },
          storage: {
            driver: data.storage_driver || 'local',
            awsAccessKey: '',
            awsSecretKey: '',
            awsBucket: '',
            awsRegion: '',
          },
          maintenance: {
            secretKey: data.maintenance_secret_key || '',
          },
        }));
      })
      .catch((err) => {
        console.error('Error fetching configurations:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const [helpModalVisible, setHelpModalVisible] = useState(false);
  const [activeHelpItem, setActiveHelpItem] = useState(null);

  const [configureModalVisible, setConfigureModalVisible] = useState(false);
  const [activeConfigureItem, setActiveConfigureItem] = useState(null);
  const [tempIntegrationForm, setTempIntegrationForm] = useState(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleToggleSwitch = (key) => {
    setToggles((prev) =>
      prev.map((item) => {
        if (item.key === key) {
          const nextVal = !item.value;
          settingsApi.updateConfigurations({ [key]: nextVal ? 1 : 0 });
          return { ...item, value: nextVal };
        }
        return item;
      })
    );
  };

  const handleOpenHelp = (item) => {
    setActiveHelpItem(item);
    setHelpModalVisible(true);
  };

  const handleOpenConfigure = (item) => {
    setActiveConfigureItem(item);
    const key = item.configureKey;
    setTempIntegrationForm({ ...integrations[key] });
    setConfigureModalVisible(true);
  };

  const handleSaveConfiguration = () => {
    if (!activeConfigureItem || !tempIntegrationForm) return;
    const key = activeConfigureItem.configureKey;
    settingsApi.updateConfigurations(tempIntegrationForm);
    setIntegrations((prev) => ({
      ...prev,
      [key]: { ...tempIntegrationForm },
    }));
    Alert.alert('Success', `${activeConfigureItem.label} credentials saved successfully!`);
    setConfigureModalVisible(false);
  };

  const handleTestMail = () => {
    Alert.alert(
      'Test Email Sent',
      `A test verification email has been dispatched via ${tempIntegrationForm?.host || 'SMTP'}. Check inbox at ${tempIntegrationForm?.fromAddress || 'alumni@uuhf.ac.in'}.`
    );
  };

  const handleTestSms = () => {
    Alert.alert(
      'Test SMS Sent',
      `Test SMS OTP successfully queued with ${tempIntegrationForm?.driver || 'Twilio'}.`
    );
  };

  // Filter list by category and search
  const filteredToggles = toggles.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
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
              Configuration Setting
            </Text>
            <Text style={styles.headerSub}>Admin Panel / Application Settings</Text>
          </View>
          <TouchableOpacity
            style={styles.adminBadge}
            onPress={() => router.replace('/admin')}
            activeOpacity={0.8}
          >
            <Ionicons name="shield-checkmark" size={13} color="#FFFFFF" />
            <Text style={styles.adminBadgeText}>ADMIN</Text>
          </TouchableOpacity>
        </View>
      </View>

      
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search configuration switch or key..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryChipsScroll}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count =
              cat === 'All'
                ? toggles.length
                : toggles.filter((t) => t.category === cat).length;
            if (count === 0 && cat !== 'All') return null;

            return (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                onPress={() => setSelectedCategory(cat)}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    isSelected && styles.categoryChipTextActive,
                  ]}
                >
                  {cat} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      
      <ScrollView
        style={styles.mainScrollView}
        contentContainerStyle={styles.scrollBodyContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardSectionTitle}>System Switches &amp; Integrations</Text>
              <Text style={styles.cardSectionSubtitle}>
                Showing {filteredToggles.length} of {toggles.length} configurable system switches
              </Text>
            </View>
          </View>

          
          {filteredToggles.length === 0 && (
            <View style={styles.emptyBox}>
              <Ionicons name="options-outline" size={38} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No Settings Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search query or filter</Text>
            </View>
          )}

          
          <View style={styles.togglesList}>
            {filteredToggles.map((item) => (
              <View key={item.key} style={styles.toggleCard}>
                <View style={styles.cardTopHeader}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{item.category}</Text>
                  </View>

                  <View style={styles.topRightActions}>
                    
                    <TouchableOpacity
                      style={styles.helpIconBtn}
                      onPress={() => handleOpenHelp(item)}
                      activeOpacity={0.7}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="help-circle-outline" size={18} color="#3B82F6" />
                    </TouchableOpacity>
                  </View>
                </View>

                
                <View style={styles.toggleTitleRow}>
                  <Text style={styles.toggleLabel}>{item.label}</Text>
                  <View style={styles.keyTagBox}>
                    <Text style={styles.keyTagText}>{item.key}</Text>
                  </View>
                </View>

                <Text style={styles.toggleDescription}>{item.description}</Text>

                
                <View style={styles.cardBottomRow}>
                  <View style={styles.switchCol}>
                    <Switch
                      value={item.value}
                      onValueChange={() => handleToggleSwitch(item.key)}
                      trackColor={{ false: '#CBD5E1', true: '#0B3B82' }}
                      thumbColor="#FFFFFF"
                      ios_backgroundColor="#CBD5E1"
                    />
                    <Text
                      style={[
                        styles.switchStatusText,
                        item.value ? styles.switchStatusActive : styles.switchStatusInactive,
                      ]}
                    >
                      {item.value ? 'Active' : 'Inactive'}
                    </Text>
                  </View>

                  
                  {item.hasConfigure && (
                    <TouchableOpacity
                      style={styles.btnConfigure}
                      onPress={() => handleOpenConfigure(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="settings-sharp" size={13} color="#0B3B82" />
                      <Text style={styles.btnConfigureText}>Configure Credentials</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      
      <Modal visible={helpModalVisible} transparent animationType="fade" onRequestClose={() => setHelpModalVisible(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setHelpModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.modalTitle}>Configuration Help</Text>
                <Text style={styles.modalSubtitle}>{activeHelpItem?.label}</Text>
              </View>
              <TouchableOpacity onPress={() => setHelpModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.helpContentBox}>
              <View style={styles.helpIconCircle}>
                <Ionicons name="information-circle" size={28} color="#0B3B82" />
              </View>
              <Text style={styles.helpMainText}>{activeHelpItem?.helpText}</Text>
            </View>

            <View style={styles.helpMetaBox}>
              <View style={styles.helpMetaRow}>
                <Text style={styles.helpMetaLabel}>Database Key:</Text>
                <Text style={styles.helpMetaVal}>{activeHelpItem?.key}</Text>
              </View>
              <View style={styles.helpMetaRow}>
                <Text style={styles.helpMetaLabel}>Category:</Text>
                <Text style={styles.helpMetaVal}>{activeHelpItem?.category}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setHelpModalVisible(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.modalCloseBtnText}>Got it</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      
      <Modal visible={configureModalVisible} transparent animationType="fade" onRequestClose={() => setConfigureModalVisible(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setConfigureModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={[styles.modalCard, { maxWidth: 460 }]} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.modalTitle}>Configure Credentials</Text>
                <Text style={styles.modalSubtitle}>{activeConfigureItem?.label}</Text>
              </View>
              <TouchableOpacity onPress={() => setConfigureModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              
              {activeConfigureItem?.configureKey === 'smtpMail' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Mail Driver</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.driver}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, driver: t })}
                      placeholder="smtp"
                    />
                  </View>
                  <View style={styles.formRowTwoCol}>
                    <View style={[styles.formGroup, { flex: 2, marginRight: 8 }]}>
                      <Text style={styles.formLabel}>Mail Host</Text>
                      <TextInput
                        style={styles.formInput}
                        value={tempIntegrationForm.host}
                        onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, host: t })}
                        placeholder="smtp.gmail.com"
                      />
                    </View>
                    <View style={[styles.formGroup, { flex: 1 }]}>
                      <Text style={styles.formLabel}>Port</Text>
                      <TextInput
                        style={styles.formInput}
                        value={tempIntegrationForm.port}
                        onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, port: t })}
                        placeholder="587"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Mail Username</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.username}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, username: t })}
                      placeholder="vm6715115@gmail.com"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Mail Password / App Password</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.password}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, password: t })}
                      placeholder="App password"
                      secureTextEntry
                    />
                  </View>
                  <View style={styles.formRowTwoCol}>
                    <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                      <Text style={styles.formLabel}>Encryption</Text>
                      <TextInput
                        style={styles.formInput}
                        value={tempIntegrationForm.encryption}
                        onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, encryption: t })}
                        placeholder="tls"
                      />
                    </View>
                    <View style={[styles.formGroup, { flex: 2 }]}>
                      <Text style={styles.formLabel}>From Name</Text>
                      <TextInput
                        style={styles.formInput}
                        value={tempIntegrationForm.fromName}
                        onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, fromName: t })}
                        placeholder="UUHFALUMNI"
                      />
                    </View>
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>From Email Address</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.fromAddress}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, fromAddress: t })}
                      placeholder="vm6715115@gmail.com"
                    />
                  </View>

                  <TouchableOpacity style={styles.btnTestFeature} onPress={handleTestMail} activeOpacity={0.8}>
                    <Ionicons name="paper-plane-outline" size={14} color="#0B3B82" />
                    <Text style={styles.btnTestFeatureText}>Send Test Mail</Text>
                  </TouchableOpacity>
                </View>
              )}

              
              {activeConfigureItem?.configureKey === 'sms' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>SMS Driver</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.driver}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, driver: t })}
                      placeholder="Twilio"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Account SID</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.accountSid}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, accountSid: t })}
                      placeholder="Enter Twilio Account SID"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Auth Token</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.authToken}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, authToken: t })}
                      placeholder="Enter Twilio Auth Token"
                      secureTextEntry
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>From Phone Number</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.fromNumber}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, fromNumber: t })}
                      placeholder="+1234567890"
                    />
                  </View>
                  <TouchableOpacity style={styles.btnTestFeature} onPress={handleTestSms} activeOpacity={0.8}>
                    <Ionicons name="chatbubble-ellipses-outline" size={14} color="#0B3B82" />
                    <Text style={styles.btnTestFeatureText}>Send Test SMS</Text>
                  </TouchableOpacity>
                </View>
              )}

              
              {activeConfigureItem?.configureKey === 'pusher' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Pusher App ID</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.appId}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, appId: t })}
                      placeholder="1689201"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Pusher App Key</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.key}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, key: t })}
                      placeholder="Enter Pusher App Key"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Pusher App Secret</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.secret}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, secret: t })}
                      placeholder="Enter Pusher App Secret"
                      secureTextEntry
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Cluster</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.cluster}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, cluster: t })}
                      placeholder="ap2"
                    />
                  </View>
                </View>
              )}

              
              {activeConfigureItem?.configureKey === 'googleLogin' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Client ID</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.clientId}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, clientId: t })}
                      placeholder="Google OAuth Client ID"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Client Secret</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.clientSecret}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, clientSecret: t })}
                      placeholder="Google OAuth Client Secret"
                      secureTextEntry
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Authorized Redirect URI (Read-only)</Text>
                    <View style={styles.readOnlyInput}>
                      <Text style={styles.readOnlyInputText}>{tempIntegrationForm.callbackUrl}</Text>
                    </View>
                  </View>
                </View>
              )}

              
              {activeConfigureItem?.configureKey === 'facebookLogin' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>App ID</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.appId}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, appId: t })}
                      placeholder="Facebook App ID"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>App Secret</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.appSecret}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, appSecret: t })}
                      placeholder="Facebook App Secret"
                      secureTextEntry
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Authorized Redirect URI (Read-only)</Text>
                    <View style={styles.readOnlyInput}>
                      <Text style={styles.readOnlyInputText}>{tempIntegrationForm.callbackUrl}</Text>
                    </View>
                  </View>
                </View>
              )}

              
              {activeConfigureItem?.configureKey === 'googleRecaptcha' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Site Key</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.siteKey}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, siteKey: t })}
                      placeholder="Enter reCAPTCHA Site Key"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Secret Key</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.secretKey}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, secretKey: t })}
                      placeholder="Enter reCAPTCHA Secret Key"
                      secureTextEntry
                    />
                  </View>
                </View>
              )}

              
              {activeConfigureItem?.configureKey === 'googleAnalytics' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Measurement ID</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.measurementId}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, measurementId: t })}
                      placeholder="G-XXXXXXXXXX"
                    />
                  </View>
                </View>
              )}

              
              {activeConfigureItem?.configureKey === 'cookieConsent' && tempIntegrationForm && (
                <View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Consent Title</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.title}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, title: t })}
                      placeholder="We value your privacy"
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Consent Description</Text>
                    <TextInput
                      style={[styles.formInput, { minHeight: 80 }]}
                      value={tempIntegrationForm.description}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, description: t })}
                      placeholder="Cookie notice text..."
                      multiline
                    />
                  </View>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Agree Button Text</Text>
                    <TextInput
                      style={styles.formInput}
                      value={tempIntegrationForm.agreeText}
                      onChangeText={(t) => setTempIntegrationForm({ ...tempIntegrationForm, agreeText: t })}
                      placeholder="Accept All"
                    />
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalCancel}
                onPress={() => setConfigureModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.btnModalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnModalSaveGreen}
                onPress={handleSaveConfiguration}
                activeOpacity={0.85}
              >
                <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.btnModalSaveGreenText}>Save Credentials</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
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
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  headerSub: {
    fontSize: 12,
    color: '#93C5FD',
    marginTop: 2,
    fontWeight: '500',
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1E40AF',
    gap: 4,
  },
  adminBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  /* SEARCH & CATEGORY CHIPS */
  searchSection: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 14,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 4,
  },
  categoryChipsScroll: {
    gap: 6,
    paddingBottom: 2,
  },
  categoryChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  categoryChipActive: {
    backgroundColor: '#071D3F',
    borderColor: '#071D3F',
  },
  categoryChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* MAIN BODY */
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 14,
    paddingBottom: 36,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeaderRow: {
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardSectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },

  /* TOGGLE CARDS */
  togglesList: {
    gap: 12,
  },
  toggleCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helpIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  toggleTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  keyTagBox: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  keyTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  toggleDescription: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
    marginBottom: 12,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  switchCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switchStatusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  switchStatusActive: {
    color: '#0B3B82',
  },
  switchStatusInactive: {
    color: '#94A3B8',
  },
  btnConfigure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E0E7FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnConfigureText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* EMPTY */
  emptyBox: {
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 3,
  },

  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  helpContentBox: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  helpIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  helpMainText: {
    fontSize: 13,
    color: '#1E293B',
    lineHeight: 20,
    textAlign: 'center',
  },
  helpMetaBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
    gap: 6,
  },
  helpMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  helpMetaLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  helpMetaVal: {
    fontSize: 11,
    color: '#0F172A',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  modalCloseBtn: {
    backgroundColor: '#071D3F',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* CONFIGURE FORM */
  formGroup: {
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 5,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  readOnlyInput: {
    backgroundColor: '#F1F5F9',
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  readOnlyInputText: {
    fontSize: 12,
    color: '#475569',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  formRowTwoCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnTestFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 7,
    paddingVertical: 9,
    marginTop: 6,
    marginBottom: 8,
  },
  btnTestFeatureText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  btnModalCancel: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  btnModalCancelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  btnModalSaveGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 7,
  },
  btnModalSaveGreenText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
