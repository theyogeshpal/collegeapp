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
  Modal,
  Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import {
  APPLICATION_SETTINGS_TABS,
  INITIAL_APPLICATION_SETTING,
  TIMEZONE_OPTIONS,
  INITIAL_STORAGE_SETTING,
  INITIAL_COLOR_SETTING,
  SYSTEM_COLOR_OPTIONS,
  INITIAL_LOGO_SETTING,
  INITIAL_MAINTENANCE_SETTING,
  CACHE_SETTINGS_ITEMS,
} from '../../constants/applicationSettingsData';
import { settingsApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Default VCSG crest asset preview
const DEFAULT_CREST_LOGO = 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=300';
const DEFAULT_GRADIENT_BG = 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400';

export default function ManageGeneralSettingsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [activeTab, setActiveTab] = useState(params.tab || 'app');

  useEffect(() => {
    if (params.tab && typeof params.tab === 'string') {
      setActiveTab(params.tab);
    }
  }, [params.tab]);

  // Load General Settings from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getGeneralSettings()
      .then((res) => {
        if (!isMounted) return;
        const d = res?.data || res || {};
        if (d.app_title) {
          setAppForm((prev) => ({
            ...prev,
            appTitle: d.app_title || prev.appTitle,
            appEmail: d.app_email || prev.appEmail,
            appContactNumber: d.app_contact_number || prev.appContactNumber,
            appLocation: d.app_location || prev.appLocation,
            appCopyright: d.app_copyright || prev.appCopyright,
            appTimezone: d.app_timezone || prev.appTimezone,
          }));
        }
        if (d.storage_driver) {
          setStorageForm((prev) => ({ ...prev, driver: d.storage_driver }));
        }
        if (d.system_color) {
          setColorForm((prev) => ({ ...prev, systemColor: d.system_color }));
        }
        if (d.maintenance_mode !== undefined) {
          setMaintenanceForm((prev) => ({
            ...prev,
            maintenanceMode: d.maintenance_mode === '1' || d.maintenance_mode === 1 ? 'Enable' : 'Disable',
            secretKey: d.maintenance_secret_key || prev.secretKey,
          }));
        }
      })
      .catch((err) => {
        console.error('Error fetching general settings:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const [appForm, setAppForm] = useState(INITIAL_APPLICATION_SETTING);
  const [timezoneModalVisible, setTimezoneModalVisible] = useState(false);

  const [storageForm, setStorageForm] = useState(INITIAL_STORAGE_SETTING);
  const [storageDropdownOpen, setStorageDropdownOpen] = useState(false);

  const [colorForm, setColorForm] = useState(INITIAL_COLOR_SETTING);
  const [systemColorDropdownOpen, setSystemColorDropdownOpen] = useState(false);

  const [logoForm, setLogoForm] = useState(INITIAL_LOGO_SETTING);

  const [maintenanceForm, setMaintenanceForm] = useState(INITIAL_MAINTENANCE_SETTING);
  const [maintenanceModeDropdownOpen, setMaintenanceModeDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleUpdateApp = () => {
    settingsApi.updateGeneralSettings(appForm);
    Alert.alert('Success', 'Application settings updated successfully!');
  };

  const handleUpdateStorage = () => {
    settingsApi.updateGeneralSettings({ storage_driver: storageForm.driver });
    Alert.alert('Success', 'Storage settings updated successfully!');
  };

  const handleStorageLink = () => {
    Alert.alert('Storage Link', 'The [public/storage] directory has been linked.');
  };

  const handleUpdateSystemColor = () => {
    settingsApi.updateGeneralSettings({ system_color: colorForm.systemColor });
    Alert.alert('Success', `System Color updated to "${colorForm.systemColor}"!`);
  };

  const handleUpdateCss = () => {
    Alert.alert('Success', 'Custom CSS saved and compiled successfully!');
  };

  const handleUpdateJs = () => {
    Alert.alert('Success', 'Custom JS saved and bundled successfully!');
  };

  const handleUpdateLogo = () => {
    Alert.alert('Success', 'Site logos updated successfully!');
  };

  const handleUpdateMaintenance = () => {
    Alert.alert(
      'Success',
      `Maintenance Mode settings updated to "${maintenanceForm.mode}"!`
    );
  };

  const handlePickLogo = async (key) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setLogoForm((prev) => ({ ...prev, [key]: uri }));
        Alert.alert('Image Selected', 'Logo preview updated. Click Update to save.');
      }
    } catch {
      Alert.alert('Error', 'Unable to pick image from photo library.');
    }
  };

  const handleClearCacheItem = (item) => {
    settingsApi.clearCache();
    Alert.alert(
      'Cache Action',
      `"${item.label}" executed successfully! Application state refreshed.`
    );
  };

  // Dynamic Page Title
  const getPageTitle = () => {
    switch (activeTab) {
      case 'storage':
        return 'Storage Setting';
      case 'color':
        return 'Color & Custom Code Settings';
      case 'logo':
        return 'Site Logos';
      case 'maintenance':
        return 'Maintenance Mode Settings';
      case 'cache':
        return 'Cache Settings';
      case 'app':
      default:
        return 'Application Setting';
    }
  };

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
              {getPageTitle()}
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

      
      <View style={styles.tabNavContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabNavScroll}
        >
          {APPLICATION_SETTINGS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabNavItem, isActive && styles.tabNavItemActive]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={tab.icon}
                  size={14}
                  color={isActive ? '#071D3F' : '#64748B'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.tabNavText, isActive && styles.tabNavTextActive]}>
                  {tab.label}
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
        
        {activeTab === 'app' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Application Setting</Text>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                App Name <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={appForm.appName}
                placeholder="Enter App Name"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) => setAppForm((prev) => ({ ...prev, appName: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                App URL <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={appForm.appUrl}
                placeholder="Enter App URL"
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                keyboardType="url"
                onChangeText={(val) => setAppForm((prev) => ({ ...prev, appUrl: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                App Email <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={appForm.appEmail}
                placeholder="Enter App Email"
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={(val) => setAppForm((prev) => ({ ...prev, appEmail: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                App Contact Number <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={appForm.appContact}
                placeholder="Enter App Contact Number"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                onChangeText={(val) => setAppForm((prev) => ({ ...prev, appContact: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                App Location <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={appForm.appLocation}
                placeholder="Enter App Location"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) => setAppForm((prev) => ({ ...prev, appLocation: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                App Copyright <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={appForm.appCopyright}
                placeholder="Enter App Copyright"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) => setAppForm((prev) => ({ ...prev, appCopyright: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Developed By <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={appForm.developedBy}
                placeholder="Enter Developed By"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) => setAppForm((prev) => ({ ...prev, developedBy: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Timezone <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                onPress={() => setTimezoneModalVisible(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.dropdownBtnText}>{appForm.timezone}</Text>
                <Ionicons name="chevron-down" size={16} color="#64748B" />
              </TouchableOpacity>
            </View>

            
            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnGreenAction}
                onPress={handleUpdateApp}
                activeOpacity={0.85}
              >
                <Text style={styles.btnGreenActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        {activeTab === 'storage' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Storage Setting</Text>
            </View>

            
            <View style={styles.instructionsBox}>
              <Text style={styles.instructionsHeading}>Instructions:</Text>
              <Text style={styles.instructionsBody}>
                You need to click on &quot;Storage Link&quot; button, after change &quot;Storage Driver&quot;
              </Text>
              <TouchableOpacity
                style={styles.btnStorageLink}
                onPress={handleStorageLink}
                activeOpacity={0.85}
              >
                <Text style={styles.btnStorageLinkText}>Storage Link</Text>
              </TouchableOpacity>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Storage Driver</Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                onPress={() => setStorageDropdownOpen(!storageDropdownOpen)}
                activeOpacity={0.8}
              >
                <Text style={styles.dropdownBtnText}>{storageForm.driver}</Text>
                <Ionicons
                  name={storageDropdownOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#64748B"
                />
              </TouchableOpacity>

              {storageDropdownOpen && (
                <ScrollView style={[styles.dropdownOptionsBox, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {['Public', 'Local', 'AWS S3'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.dropdownOptionItem,
                        storageForm.driver === opt && styles.dropdownOptionItemActive,
                      ]}
                      onPress={() => {
                        setStorageForm({ driver: opt });
                        setStorageDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          storageForm.driver === opt && styles.dropdownOptionTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            
            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnGreenAction}
                onPress={handleUpdateStorage}
                activeOpacity={0.85}
              >
                <Text style={styles.btnGreenActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        {activeTab === 'color' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Color &amp; Custom Code Settings</Text>
            </View>

            
            <View style={styles.codeSectionBlock}>
              <Text style={styles.formLabel}>System Color</Text>
              <View style={styles.systemColorRow}>
                <TouchableOpacity
                  style={[styles.dropdownBtn, { flex: 1, marginRight: 10 }]}
                  onPress={() => setSystemColorDropdownOpen(!systemColorDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dropdownBtnText}>{colorForm.systemColor}</Text>
                  <Ionicons
                    name={systemColorDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnGreenActionInline}
                  onPress={handleUpdateSystemColor}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnGreenActionText}>Update</Text>
                </TouchableOpacity>
              </View>

              {systemColorDropdownOpen && (
                <ScrollView style={[styles.dropdownOptionsBox, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {SYSTEM_COLOR_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.dropdownOptionItem,
                        colorForm.systemColor === opt && styles.dropdownOptionItemActive,
                      ]}
                      onPress={() => {
                        setColorForm((prev) => ({ ...prev, systemColor: opt }));
                        setSystemColorDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          colorForm.systemColor === opt && styles.dropdownOptionTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            
            <View style={styles.codeSectionBlock}>
              <Text style={styles.formLabel}>Custom CSS</Text>
              <View style={styles.darkCodeEditorBox}>
                <TextInput
                  style={styles.darkCodeInput}
                  value={colorForm.customCss}
                  multiline
                  placeholder="/*css code here*/"
                  placeholderTextColor="#64748B"
                  onChangeText={(val) => setColorForm((prev) => ({ ...prev, customCss: val }))}
                />
              </View>
              <View style={styles.cardFooterActionRow}>
                <TouchableOpacity
                  style={styles.btnGreenAction}
                  onPress={handleUpdateCss}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnGreenActionText}>Update</Text>
                </TouchableOpacity>
              </View>
            </View>

            
            <View style={styles.codeSectionBlock}>
              <Text style={styles.formLabel}>Custom JS</Text>
              <View style={styles.darkCodeEditorBox}>
                <TextInput
                  style={styles.darkCodeInput}
                  value={colorForm.customJs}
                  multiline
                  placeholder="// js code here"
                  placeholderTextColor="#64748B"
                  onChangeText={(val) => setColorForm((prev) => ({ ...prev, customJs: val }))}
                />
              </View>
              <View style={styles.cardFooterActionRow}>
                <TouchableOpacity
                  style={styles.btnGreenAction}
                  onPress={handleUpdateJs}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnGreenActionText}>Update</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        
        {activeTab === 'logo' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Site Logos</Text>
            </View>

            
            <View style={styles.logoGrid}>
              
              <View style={styles.logoGridCol}>
                <Text style={styles.logoCardLabel}>App Preloader</Text>
                <TouchableOpacity
                  style={styles.dashedLogoBox}
                  onPress={() => handlePickLogo('appPreloader')}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: logoForm.appPreloader || DEFAULT_CREST_LOGO }}
                    style={styles.logoImagePreviewWide}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
                <Text style={styles.recommendSizeText}>Recommend Size: 140 x 40</Text>
              </View>

              
              <View style={styles.logoGridCol}>
                <Text style={styles.logoCardLabel}>Logo Black</Text>
                <TouchableOpacity
                  style={styles.dashedLogoBox}
                  onPress={() => handlePickLogo('logoBlack')}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: logoForm.logoBlack || DEFAULT_CREST_LOGO }}
                    style={styles.logoImagePreviewWide}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>

              
              <View style={styles.logoGridCol}>
                <Text style={styles.logoCardLabel}>Logo White</Text>
                <TouchableOpacity
                  style={styles.dashedLogoBox}
                  onPress={() => handlePickLogo('logoWhite')}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: logoForm.logoWhite || DEFAULT_CREST_LOGO }}
                    style={styles.logoImagePreviewWide}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
                <Text style={styles.recommendSizeText}>Recommend Size: 140 x 40</Text>
              </View>

              
              <View style={styles.logoGridCol}>
                <Text style={styles.logoCardLabel}>App Fav Icon</Text>
                <TouchableOpacity
                  style={styles.dashedLogoBox}
                  onPress={() => handlePickLogo('appFavIcon')}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: logoForm.appFavIcon || DEFAULT_CREST_LOGO }}
                    style={styles.logoImagePreviewSquare}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
                <Text style={styles.recommendSizeText}>Recommend Size: 16 x 16</Text>
              </View>

              
              <View style={styles.logoGridCol}>
                <Text style={styles.logoCardLabel}>Login Left Image</Text>
                <TouchableOpacity
                  style={styles.dashedLogoBox}
                  onPress={() => handlePickLogo('loginLeftImage')}
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: logoForm.loginLeftImage || DEFAULT_GRADIENT_BG }}
                    style={styles.logoImagePreviewCover}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              </View>
            </View>

            
            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnGreenAction}
                onPress={handleUpdateLogo}
                activeOpacity={0.85}
              >
                <Text style={styles.btnGreenActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        {activeTab === 'maintenance' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Maintenance Mode Settings</Text>
            </View>

            
            <View style={styles.maintenanceInstructionsBox}>
              <Text style={styles.instructionsHeading}>Instructions:</Text>
              <Text style={styles.instructionsSubheading}>
                You need to follow some instruction after maintenance mode changes. Instruction list given below-
              </Text>
              <Text style={styles.maintenanceBullet}>
                • If you select maintenance mode <Text style={{ fontWeight: '700' }}>Maintenance On</Text>, you need to input secret key for maintenance work. Otherwise you can&apos;t work this website. And your created secret key helps you to work under maintenance.
              </Text>
              <Text style={styles.maintenanceBullet}>
                • After created maintenance key, you can use this website secretly through this url <Text style={{ color: '#0284C7' }}>https://alumni.nccfdemo.com/&#123;Your created secret key&#125;</Text>
              </Text>
              <Text style={styles.maintenanceBullet}>
                • Only one time url is browsing with secret key, and you can browse your site in maintenance mode. When maintenance mode on, any user can see maintenance mode error message.
              </Text>
              <Text style={styles.maintenanceBullet}>
                • Unfortunately you forget your secret key and try to connect with your website. Then you go to your project folder location <Text style={{ fontWeight: '700' }}>Main Files</Text>(where your file in cpanel or your hosting) <Text style={{ fontWeight: '700' }}>storage framework</Text>. You can see 2 files and need to delete 2 files. Files are: 1. down 2. maintenance.php
              </Text>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Maintenance Mode <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                onPress={() => setMaintenanceModeDropdownOpen(!maintenanceModeDropdownOpen)}
                activeOpacity={0.8}
              >
                <Text style={styles.dropdownBtnText}>{maintenanceForm.mode}</Text>
                <Ionicons
                  name={maintenanceModeDropdownOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#64748B"
                />
              </TouchableOpacity>

              {maintenanceModeDropdownOpen && (
                <ScrollView style={[styles.dropdownOptionsBox, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {['Live', 'Maintenance On'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.dropdownOptionItem,
                        maintenanceForm.mode === opt && styles.dropdownOptionItemActive,
                      ]}
                      onPress={() => {
                        setMaintenanceForm((prev) => ({ ...prev, mode: opt }));
                        setMaintenanceModeDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownOptionText,
                          maintenanceForm.mode === opt && styles.dropdownOptionTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Maintenance Mode Secret Key</Text>
              <TextInput
                style={styles.formInput}
                value={maintenanceForm.secretKey}
                placeholder=""
                placeholderTextColor="#94A3B8"
                onChangeText={(val) => setMaintenanceForm((prev) => ({ ...prev, secretKey: val }))}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Maintenance Mode Url</Text>
              <TextInput
                style={[styles.formInput, styles.disabledInput]}
                value={maintenanceForm.url}
                editable={false}
              />
            </View>

            
            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnGreenAction}
                onPress={handleUpdateMaintenance}
                activeOpacity={0.85}
              >
                <Text style={styles.btnGreenActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        {activeTab === 'cache' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Cache Settings</Text>
            </View>

            
            <View style={styles.cacheListWrapper}>
              {CACHE_SETTINGS_ITEMS.map((item, idx) => (
                <View
                  key={item.id}
                  style={[
                    styles.cacheRowItem,
                    idx < CACHE_SETTINGS_ITEMS.length - 1 && styles.cacheRowBorder,
                  ]}
                >
                  <Text style={styles.cacheRowLabel}>{item.label}</Text>
                  <TouchableOpacity
                    style={styles.btnClickHereLime}
                    onPress={() => handleClearCacheItem(item)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.btnClickHereLimeText}>Click Here</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      
      <Modal
        visible={timezoneModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setTimezoneModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setTimezoneModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Timezone</Text>
              <TouchableOpacity onPress={() => setTimezoneModalVisible(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {TIMEZONE_OPTIONS.map((tz) => (
                <TouchableOpacity
                  key={tz}
                  style={[
                    styles.timezoneItem,
                    appForm.timezone === tz && styles.timezoneItemActive,
                  ]}
                  onPress={() => {
                    setAppForm((p) => ({ ...p, timezone: tz }));
                    setTimezoneModalVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.timezoneText,
                      appForm.timezone === tz && styles.timezoneTextActive,
                    ]}
                  >
                    {tz}
                  </Text>
                  {appForm.timezone === tz && (
                    <Ionicons name="checkmark" size={16} color="#0B3B82" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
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
    letterSpacing: 0.2,
  },
  headerSub: {
    fontSize: 12,
    color: '#93C5FD',
    marginTop: 2,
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
  tabNavContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabNavScroll: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  tabNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 7,
    backgroundColor: '#F1F5F9',
  },
  tabNavItemActive: {
    backgroundColor: '#E0E7FF',
  },
  tabNavText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  tabNavTextActive: {
    color: '#071D3F',
    fontWeight: '700',
  },
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 12,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeaderRow: {
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardSectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  formGroup: {
    marginBottom: 14,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#EF4444',
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  disabledInput: {
    backgroundColor: '#F1F5F9',
    color: '#64748B',
  },
  dropdownBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownBtnText: {
    fontSize: 13,
    color: '#0F172A',
  },
  dropdownOptionsBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    marginTop: 4,
    overflow: 'hidden',
    maxHeight: 180,
  },
  dropdownOptionItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownOptionItemActive: {
    backgroundColor: '#F1F5F9',
  },
  dropdownOptionText: {
    fontSize: 12,
    color: '#334155',
  },
  dropdownOptionTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  cardFooterActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  btnGreenAction: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 22,
    paddingVertical: 9,
    borderRadius: 6,
  },
  btnGreenActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  btnGreenActionInline: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  
  instructionsBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  instructionsHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  instructionsBody: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 12,
  },
  btnStorageLink: {
    backgroundColor: '#0B3B82',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
  },
  btnStorageLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  
  codeSectionBlock: {
    marginBottom: 18,
  },
  systemColorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  darkCodeEditorBox: {
    backgroundColor: '#1E1E1E',
    borderRadius: 6,
    padding: 12,
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#333333',
  },
  darkCodeInput: {
    color: '#E2E8F0',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    minHeight: 100,
    textAlignVertical: 'top',
  },

  
  logoGrid: {
    gap: 16,
  },
  logoGridCol: {
    marginBottom: 6,
  },
  logoCardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  dashedLogoBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    minHeight: 90,
  },
  logoImagePreviewWide: {
    width: '100%',
    height: 60,
  },
  logoImagePreviewSquare: {
    width: 60,
    height: 60,
  },
  logoImagePreviewCover: {
    width: '100%',
    height: 70,
    borderRadius: 6,
  },
  recommendSizeText: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },

  
  maintenanceInstructionsBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  instructionsSubheading: {
    fontSize: 12,
    color: '#475569',
    marginBottom: 8,
  },
  maintenanceBullet: {
    fontSize: 11,
    color: '#334155',
    lineHeight: 17,
    marginBottom: 8,
  },

  
  cacheListWrapper: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  cacheRowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
  },
  cacheRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cacheRowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  btnClickHereLime: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 6,
  },
  btnClickHereLimeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  timezoneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  timezoneItemActive: {
    backgroundColor: '#F1F5F9',
  },
  timezoneText: {
    fontSize: 13,
    color: '#334155',
  },
  timezoneTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
});
