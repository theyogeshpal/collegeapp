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
import { adminDashboardApi } from '../../services/api';

import {
  WEBSITE_SETTING_TABS,
  INITIAL_COMMON_SETTING,
  INITIAL_SLIDER_SETTING,
  INITIAL_WHY_JOIN_SETTING,
  INITIAL_ABOUT_US_SETTING,
  INITIAL_PRIVACY_POLICY,
  INITIAL_COOKIE_POLICY,
  INITIAL_TERMS_SETTING,
  INITIAL_REFUND_SETTING,
  INITIAL_WELCOME_SPEECH_SETTING,
} from '../../constants/websiteSettingsData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageWebsiteSettingsScreen() {
  const router = useRouter();
  const searchParams = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [activeTab, setActiveTab] = useState(searchParams.tab || 'common');

  useEffect(() => {
    if (searchParams.tab && typeof searchParams.tab === 'string') {
      setActiveTab(searchParams.tab);
    }
  }, [searchParams.tab]);

  // View Mode for lists: 'table' or 'cards' (defaults to 'cards' for responsive mobile view)
  const [viewMode, setViewMode] = useState('cards');

  
  const [commonForm, setCommonForm] = useState(INITIAL_COMMON_SETTING);

  
  const [sliderForm, setSliderForm] = useState(INITIAL_SLIDER_SETTING);
  const [sliderImages, setSliderImages] = useState([]);
  const [sliderSearch, setSliderSearch] = useState('');
  const [sliderModalVisible, setSliderModalVisible] = useState(false);
  const [editingSlider, setEditingSlider] = useState(null);
  const [sliderModalPhoto, setSliderModalPhoto] = useState('');
  const [sliderModalStatus, setSliderModalStatus] = useState('Active');
  const [sliderStatusDropdownOpen, setSliderStatusDropdownOpen] = useState(false);

  
  const [whyJoinForm, setWhyJoinForm] = useState(INITIAL_WHY_JOIN_SETTING);

  
  const [aboutUsForm, setAboutUsForm] = useState(INITIAL_ABOUT_US_SETTING);

  
  const [galleryCategories, setGalleryCategories] = useState([]);
  const [catSearch, setCatSearch] = useState('');
  const [catModalVisible, setCatModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [catModalName, setCatModalName] = useState('');
  const [catModalPhoto, setCatModalPhoto] = useState('');
  const [catModalStatus, setCatModalStatus] = useState('Active');
  const [catStatusDropdownOpen, setCatStatusDropdownOpen] = useState(false);

  
  const [photoGallery, setPhotoGallery] = useState([]);
  const [pgSearch, setPgSearch] = useState('');
  const [pgModalVisible, setPgModalVisible] = useState(false);
  const [editingPg, setEditingPg] = useState(null);
  const [pgModalCategory, setPgModalCategory] = useState('Alumni Talk');
  const [pgModalPhoto, setPgModalPhoto] = useState('');
  const [pgCatDropdownOpen, setPgCatDropdownOpen] = useState(false);

  
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [ytSearch, setYtSearch] = useState('');
  const [ytModalVisible, setYtModalVisible] = useState(false);
  const [editingYt, setEditingYt] = useState(null);
  const [ytModalTitle, setYtModalTitle] = useState('');
  const [ytModalLink, setYtModalLink] = useState('');
  const [ytModalStatus, setYtModalStatus] = useState('Active');
  const [ytStatusDropdownOpen, setYtStatusDropdownOpen] = useState(false);

  
  const [otherVideos, setOtherVideos] = useState([]);
  const [ovSearch, setOvSearch] = useState('');
  const [ovModalVisible, setOvModalVisible] = useState(false);
  const [editingOv, setEditingOv] = useState(null);
  const [ovModalTitle, setOvModalTitle] = useState('');
  const [ovModalLink, setOvModalLink] = useState('');
  const [ovModalStatus, setOvModalStatus] = useState('Active');
  const [ovStatusDropdownOpen, setOvStatusDropdownOpen] = useState(false);

  
  const [privacyPolicyForm, setPrivacyPolicyForm] = useState(INITIAL_PRIVACY_POLICY);

  
  const [cookiePolicyForm, setCookiePolicyForm] = useState(INITIAL_COOKIE_POLICY);

  
  const [termsForm, setTermsForm] = useState(INITIAL_TERMS_SETTING);

  
  const [refundForm, setRefundForm] = useState(INITIAL_REFUND_SETTING);

  
  const [feedbackList, setFeedbackList] = useState([]);
  const [feedbackSearch, setFeedbackSearch] = useState('');

  
  const [welcomeSpeechForm, setWelcomeSpeechForm] =
    useState(INITIAL_WELCOME_SPEECH_SETTING);

  // Load website settings from API
  useEffect(() => {
    let isMounted = true;
    adminDashboardApi.getWebsiteSettings()
      .then((res) => {
        if (!isMounted) return;
        const d = res?.data || res || {};
        if (d.common_setting) {
          try {
            setCommonForm((prev) => ({ ...prev, ...JSON.parse(d.common_setting) }));
          } catch (_) {}
        }
        if (d.slider_setting) {
          try {
            setSliderForm((prev) => ({ ...prev, ...JSON.parse(d.slider_setting) }));
          } catch (_) {}
        }
        if (d.why_join_setting) {
          try {
            setWhyJoinForm((prev) => ({ ...prev, ...JSON.parse(d.why_join_setting) }));
          } catch (_) {}
        }
        if (d.about_us_setting) {
          try {
            setAboutUsForm((prev) => ({ ...prev, ...JSON.parse(d.about_us_setting) }));
          } catch (_) {}
        }
        if (d.welcome_speech_setting) {
          try {
            setWelcomeSpeechForm((prev) => ({ ...prev, ...JSON.parse(d.welcome_speech_setting) }));
          } catch (_) {}
        }
        if (d.privacy_policy) {
          try {
            setPrivacyPolicyForm((prev) => ({ ...prev, ...JSON.parse(d.privacy_policy) }));
          } catch (_) {
            setPrivacyPolicyForm((prev) => ({ ...prev, description: d.privacy_policy }));
          }
        }
        if (d.cookie_policy) {
          try {
            setCookiePolicyForm((prev) => ({ ...prev, ...JSON.parse(d.cookie_policy) }));
          } catch (_) {
            setCookiePolicyForm((prev) => ({ ...prev, description: d.cookie_policy }));
          }
        }
        if (d.terms_condition || d.terms_and_conditions) {
          const tc = d.terms_condition || d.terms_and_conditions;
          try {
            setTermsForm((prev) => ({ ...prev, ...JSON.parse(tc) }));
          } catch (_) {
            setTermsForm((prev) => ({ ...prev, description: tc }));
          }
        }
        if (d.refund_policy) {
          try {
            setRefundForm((prev) => ({ ...prev, ...JSON.parse(d.refund_policy) }));
          } catch (_) {
            setRefundForm((prev) => ({ ...prev, description: d.refund_policy }));
          }
        }
      })
      .catch((err) => {
        console.error('Error fetching website settings:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Back Navigation
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  
  const pickImage = async (onSuccess) => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Photo library access is required to select an image.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onSuccess(result.assets[0].uri);
      }
    } catch (err) {
      console.warn('ImagePicker error:', err);
      Alert.alert('Error', 'Unable to open image picker.');
    }
  };

  
  const handleUpdateCommon = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings(commonForm);
      Alert.alert('Success', 'Common Settings updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update common settings.');
    }
  };

  
  const handleUpdateSliderSetting = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ slider_setting: JSON.stringify(sliderForm) });
      Alert.alert('Success', 'Slider Setting updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update slider settings.');
    }
  };

  const handleOpenAddSliderModal = () => {
    setEditingSlider(null);
    setSliderModalPhoto('');
    setSliderModalStatus('Active');
    setSliderStatusDropdownOpen(false);
    setSliderModalVisible(true);
  };

  const handleOpenEditSliderModal = (item) => {
    setEditingSlider(item);
    setSliderModalPhoto(item.photo);
    setSliderModalStatus(item.status || 'Active');
    setSliderStatusDropdownOpen(false);
    setSliderModalVisible(true);
  };

  const handleSaveSliderImage = () => {
    if (!sliderModalPhoto) {
      Alert.alert('Validation Error', 'Please upload a photo for the slider.');
      return;
    }

    if (editingSlider) {
      setSliderImages((prev) =>
        prev.map((s) =>
          s.id === editingSlider.id
            ? { ...s, photo: sliderModalPhoto, status: sliderModalStatus }
            : s
        )
      );
      Alert.alert('Success', 'Slider image updated successfully.');
    } else {
      const newSlide = {
        id: `slide-${Date.now()}`,
        sl: sliderImages.length + 1,
        photo: sliderModalPhoto,
        status: sliderModalStatus,
      };
      setSliderImages([newSlide, ...sliderImages]);
      Alert.alert('Success', 'New slider image added successfully.');
    }
    setSliderModalVisible(false);
  };

  const handleDeleteSliderImage = (item) => {
    Alert.alert(
      'Delete Slider Image',
      `Are you sure you want to remove Slider #${item.sl}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setSliderImages((prev) => prev.filter((s) => s.id !== item.id));
            Alert.alert('Deleted', 'Slider image deleted successfully.');
          },
        },
      ]
    );
  };

  
  const handleUpdateWhyJoin = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ why_join_us: JSON.stringify(whyJoinForm) });
      Alert.alert('Success', 'Why Join With Us content updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update content.');
    }
  };

  
  const handleUpdateAboutUs = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ about_us: JSON.stringify(aboutUsForm) });
      Alert.alert('Success', 'About Us content updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update content.');
    }
  };

  
  const handleOpenAddCategoryModal = () => {
    setEditingCategory(null);
    setCatModalName('');
    setCatModalPhoto('');
    setCatModalStatus('Active');
    setCatStatusDropdownOpen(false);
    setCatModalVisible(true);
  };

  const handleOpenEditCategoryModal = (item) => {
    setEditingCategory(item);
    setCatModalName(item.name);
    setCatModalPhoto(item.photo);
    setCatModalStatus(item.status || 'Active');
    setCatStatusDropdownOpen(false);
    setCatModalVisible(true);
  };

  const handleSaveCategory = () => {
    if (!catModalName.trim()) {
      Alert.alert('Validation Error', 'Category Name is required.');
      return;
    }

    if (editingCategory) {
      setGalleryCategories((prev) =>
        prev.map((c) =>
          c.id === editingCategory.id
            ? {
                ...c,
                name: catModalName.trim(),
                photo: catModalPhoto || c.photo,
                status: catModalStatus,
              }
            : c
        )
      );
      Alert.alert('Success', 'Category updated successfully.');
    } else {
      const newCat = {
        id: `cat-${Date.now()}`,
        sl: galleryCategories.length + 1,
        name: catModalName.trim(),
        photo:
          catModalPhoto ||
          'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600&auto=format&fit=crop',
        status: catModalStatus,
      };
      setGalleryCategories([newCat, ...galleryCategories]);
      Alert.alert('Success', 'Photo gallery category added successfully.');
    }
    setCatModalVisible(false);
  };

  const handleDeleteCategory = (item) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to remove "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setGalleryCategories((prev) => prev.filter((c) => c.id !== item.id));
            Alert.alert('Deleted', 'Category removed successfully.');
          },
        },
      ]
    );
  };

  
  const handleOpenAddPgModal = () => {
    setEditingPg(null);
    setPgModalCategory(galleryCategories[0]?.name || 'Alumni Talk');
    setPgModalPhoto('');
    setPgCatDropdownOpen(false);
    setPgModalVisible(true);
  };

  const handleOpenEditPgModal = (item) => {
    setEditingPg(item);
    setPgModalCategory(item.categoryName);
    setPgModalPhoto(item.photo);
    setPgCatDropdownOpen(false);
    setPgModalVisible(true);
  };

  const handleSavePg = () => {
    if (!pgModalPhoto) {
      Alert.alert('Validation Error', 'Please upload a photo for the gallery.');
      return;
    }

    if (editingPg) {
      setPhotoGallery((prev) =>
        prev.map((p) =>
          p.id === editingPg.id
            ? { ...p, categoryName: pgModalCategory, photo: pgModalPhoto }
            : p
        )
      );
      Alert.alert('Success', 'Photo updated successfully.');
    } else {
      const newPhoto = {
        id: `pg-${Date.now()}`,
        sl: photoGallery.length + 1,
        categoryName: pgModalCategory,
        photo: pgModalPhoto,
      };
      setPhotoGallery([newPhoto, ...photoGallery]);
      Alert.alert('Success', 'New photo added to gallery.');
    }
    setPgModalVisible(false);
  };

  const handleDeletePg = (item) => {
    Alert.alert(
      'Delete Photo',
      `Are you sure you want to remove Photo #${item.sl} from "${item.categoryName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPhotoGallery((prev) => prev.filter((p) => p.id !== item.id));
            Alert.alert('Deleted', 'Photo removed successfully.');
          },
        },
      ]
    );
  };

  
  const handleOpenAddYtModal = () => {
    setEditingYt(null);
    setYtModalTitle('');
    setYtModalLink('');
    setYtModalStatus('Active');
    setYtStatusDropdownOpen(false);
    setYtModalVisible(true);
  };

  const handleOpenEditYtModal = (item) => {
    setEditingYt(item);
    setYtModalTitle(item.title);
    setYtModalLink(item.link);
    setYtModalStatus(item.status || 'Active');
    setYtStatusDropdownOpen(false);
    setYtModalVisible(true);
  };

  const handleSaveYt = () => {
    if (!ytModalTitle.trim()) {
      Alert.alert('Validation Error', 'Video Title is required.');
      return;
    }
    if (!ytModalLink.trim()) {
      Alert.alert('Validation Error', 'Video Link is required.');
      return;
    }

    if (editingYt) {
      setYoutubeVideos((prev) =>
        prev.map((y) =>
          y.id === editingYt.id
            ? {
                ...y,
                title: ytModalTitle.trim(),
                link: ytModalLink.trim(),
                status: ytModalStatus,
              }
            : y
        )
      );
      Alert.alert('Success', 'Video updated successfully.');
    } else {
      const newVideo = {
        id: `yt-${Date.now()}`,
        sl: youtubeVideos.length + 1,
        title: ytModalTitle.trim(),
        link: ytModalLink.trim(),
        status: ytModalStatus,
      };
      setYoutubeVideos([newVideo, ...youtubeVideos]);
      Alert.alert('Success', 'New video added successfully.');
    }
    setYtModalVisible(false);
  };

  const handleDeleteYt = (item) => {
    Alert.alert('Delete Video', `Are you sure you want to delete "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setYoutubeVideos((prev) => prev.filter((y) => y.id !== item.id));
          Alert.alert('Deleted', 'Video removed successfully.');
        },
      },
    ]);
  };

  
  const handleOpenAddOvModal = () => {
    setEditingOv(null);
    setOvModalTitle('');
    setOvModalLink('');
    setOvModalStatus('Active');
    setOvStatusDropdownOpen(false);
    setOvModalVisible(true);
  };

  const handleOpenEditOvModal = (item) => {
    setEditingOv(item);
    setOvModalTitle(item.title);
    setOvModalLink(item.link);
    setOvModalStatus(item.status || 'Active');
    setOvStatusDropdownOpen(false);
    setOvModalVisible(true);
  };

  const handleSaveOv = () => {
    if (!ovModalTitle.trim()) {
      Alert.alert('Validation Error', 'Video Title is required.');
      return;
    }
    if (!ovModalLink.trim()) {
      Alert.alert('Validation Error', 'Video Link is required.');
      return;
    }

    if (editingOv) {
      setOtherVideos((prev) =>
        prev.map((o) =>
          o.id === editingOv.id
            ? {
                ...o,
                title: ovModalTitle.trim(),
                link: ovModalLink.trim(),
                status: ovModalStatus,
              }
            : o
        )
      );
      Alert.alert('Success', 'Video updated successfully.');
    } else {
      const newVideo = {
        id: `ov-${Date.now()}`,
        sl: otherVideos.length + 1,
        title: ovModalTitle.trim(),
        link: ovModalLink.trim(),
        status: ovModalStatus,
      };
      setOtherVideos([newVideo, ...otherVideos]);
      Alert.alert('Success', 'New video added successfully.');
    }
    setOvModalVisible(false);
  };

  const handleDeleteOv = (item) => {
    Alert.alert('Delete Video', `Are you sure you want to delete "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setOtherVideos((prev) => prev.filter((o) => o.id !== item.id));
          Alert.alert('Deleted', 'Video removed successfully.');
        },
      },
    ]);
  };

  
  const handleUpdatePrivacyPolicy = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ privacy_policy: JSON.stringify(privacyPolicyForm) });
      Alert.alert('Success', 'Privacy Policy updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update policy.');
    }
  };

  
  const handleUpdateCookiePolicy = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ cookie_policy: JSON.stringify(cookiePolicyForm) });
      Alert.alert('Success', 'Cookie Policy updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update policy.');
    }
  };

  
  const handleUpdateTerms = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ terms_and_conditions: JSON.stringify(termsForm) });
      Alert.alert('Success', 'Terms and Conditions updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update terms.');
    }
  };

  
  const handleUpdateRefund = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ refund_policy: JSON.stringify(refundForm) });
      Alert.alert('Success', 'Refund Policy updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update refund policy.');
    }
  };

  
  const handleUpdateWelcomeSpeech = async () => {
    try {
      await adminDashboardApi.updateWebsiteSettings({ welcome_speech: JSON.stringify(welcomeSpeechForm) });
      Alert.alert('Success', 'Welcome Speech updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update welcome speech.');
    }
  };

  // Filtered Lists
  const filteredSliders = sliderImages.filter((s) =>
    s.sl.toString().includes(sliderSearch.trim())
  );

  const filteredCategories = galleryCategories.filter((c) =>
    c.name.toLowerCase().includes(catSearch.toLowerCase().trim())
  );

  const filteredPg = photoGallery.filter(
    (p) =>
      p.categoryName.toLowerCase().includes(pgSearch.toLowerCase().trim()) ||
      p.sl.toString().includes(pgSearch.trim())
  );

  const filteredYt = youtubeVideos.filter(
    (y) =>
      y.title.toLowerCase().includes(ytSearch.toLowerCase().trim()) ||
      y.link.toLowerCase().includes(ytSearch.toLowerCase().trim()) ||
      y.sl.toString().includes(ytSearch.trim())
  );

  const filteredOv = otherVideos.filter(
    (o) =>
      o.title.toLowerCase().includes(ovSearch.toLowerCase().trim()) ||
      o.link.toLowerCase().includes(ovSearch.toLowerCase().trim()) ||
      o.sl.toString().includes(ovSearch.trim())
  );

  const filteredFeedback = feedbackList.filter(
    (f) =>
      f.name.toLowerCase().includes(feedbackSearch.toLowerCase().trim()) ||
      f.email.toLowerCase().includes(feedbackSearch.toLowerCase().trim()) ||
      f.message.toLowerCase().includes(feedbackSearch.toLowerCase().trim())
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" />

      
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Website Setting</Text>
            <Text style={styles.headerSub}>Admin Panel • Website Settings</Text>
          </View>

          <View style={styles.badgePill}>
            <Ionicons name="globe-outline" size={13} color="#93C5FD" />
            <Text style={styles.badgePillText}>Portal</Text>
          </View>
        </View>
      </View>

      
      <View style={styles.tabBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScrollContent}
        >
          {WEBSITE_SETTING_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabButton, isActive && styles.tabButtonActive]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={tab.icon}
                  size={14}
                  color={isActive ? '#FFFFFF' : '#475569'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[styles.tabButtonText, isActive && styles.tabButtonTextActive]}
                >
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
        
        
        
        {activeTab === 'common' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Common Setting</Text>
            </View>

            
            <View style={styles.gridTwoCol}>
              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Site Facebook Url <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={commonForm.siteFacebookUrl}
                  placeholder="https://facebook.com/..."
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, siteFacebookUrl: val }))
                  }
                />
              </View>

              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Site Linkedin Url <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={commonForm.siteLinkedinUrl}
                  placeholder="https://linkedin.com/..."
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, siteLinkedinUrl: val }))
                  }
                />
              </View>
            </View>

            
            <View style={styles.gridTwoCol}>
              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Site Twitter Url <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={commonForm.siteTwitterUrl}
                  placeholder="https://x.com/..."
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, siteTwitterUrl: val }))
                  }
                />
              </View>

              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Site Instagram Url <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={commonForm.siteInstagramUrl}
                  placeholder="https://instagram.com/..."
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, siteInstagramUrl: val }))
                  }
                />
              </View>
            </View>

            
            <View style={styles.gridTwoCol}>
              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Auth Page Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={commonForm.authPageTitle}
                  placeholder="Welcome Back"
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, authPageTitle: val }))
                  }
                />
              </View>

              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Join Our Community Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={commonForm.joinOurCommunityTitle}
                  placeholder="Join Our Community Now"
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, joinOurCommunityTitle: val }))
                  }
                />
              </View>
            </View>

            
            <View style={styles.gridTwoCol}>
              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Auth Page Subtitle <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  value={commonForm.authPageSubtitle}
                  placeholder="Subtitle for auth page..."
                  placeholderTextColor="#94A3B8"
                  multiline={true}
                  numberOfLines={3}
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, authPageSubtitle: val }))
                  }
                />
              </View>

              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Join Our Community Text <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  value={commonForm.joinOurCommunityText}
                  placeholder="Join our community description..."
                  placeholderTextColor="#94A3B8"
                  multiline={true}
                  numberOfLines={3}
                  onChangeText={(val) =>
                    setCommonForm((prev) => ({ ...prev, joinOurCommunityText: val }))
                  }
                />
              </View>
            </View>

            
            <View style={styles.formGroupFull}>
              <Text style={styles.formLabel}>
                Footer Left Text <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea, { minHeight: 70 }]}
                value={commonForm.footerLeftText}
                placeholder="Footer text..."
                placeholderTextColor="#94A3B8"
                multiline={true}
                numberOfLines={3}
                onChangeText={(val) =>
                  setCommonForm((prev) => ({ ...prev, footerLeftText: val }))
                }
              />
            </View>

            
            <View style={styles.gridTwoCol}>
              
              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Page Breadcrumb Background (jpg,jpeg,png){' '}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.uploadDropBox}
                  onPress={() =>
                    pickImage((uri) =>
                      setCommonForm((prev) => ({ ...prev, pageBreadcrumbBg: uri }))
                    )
                  }
                  activeOpacity={0.8}
                >
                  {commonForm.pageBreadcrumbBg ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: commonForm.pageBreadcrumbBg }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={12} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={26} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              
              <View style={styles.gridCol}>
                <Text style={styles.formLabel}>
                  Our Upcoming Events Background (jpg,jpeg,png){' '}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.uploadDropBox}
                  onPress={() =>
                    pickImage((uri) =>
                      setCommonForm((prev) => ({ ...prev, upcomingEventsBg: uri }))
                    )
                  }
                  activeOpacity={0.8}
                >
                  {commonForm.upcomingEventsBg ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: commonForm.upcomingEventsBg }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={12} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={26} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            
            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdateCommon}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'slider' && (
          <View>
            
            <View style={styles.cardContainer}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardSectionTitle}>Slider Setting</Text>
              </View>

              <View style={styles.gridTwoCol}>
                
                <View style={styles.gridCol}>
                  <View style={{ marginBottom: 12 }}>
                    <Text style={styles.formLabel}>Title</Text>
                    <TextInput
                      style={[styles.formInput, styles.formTextArea, { minHeight: 65 }]}
                      value={sliderForm.title}
                      placeholder="Slider title..."
                      placeholderTextColor="#94A3B8"
                      multiline={true}
                      onChangeText={(val) =>
                        setSliderForm((prev) => ({ ...prev, title: val }))
                      }
                    />
                  </View>

                  <View>
                    <Text style={styles.formLabel}>Description</Text>
                    <TextInput
                      style={[styles.formInput, styles.formTextArea, { minHeight: 75 }]}
                      value={sliderForm.description}
                      placeholder="Slider description..."
                      placeholderTextColor="#94A3B8"
                      multiline={true}
                      onChangeText={(val) =>
                        setSliderForm((prev) => ({ ...prev, description: val }))
                      }
                    />
                  </View>
                </View>

                
                <View style={styles.gridCol}>
                  <Text style={styles.formLabel}>
                    Banner Breadcrumb Background (jpg,jpeg,png){' '}
                    <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={[styles.uploadDropBox, { minHeight: 160 }]}
                    onPress={() =>
                      pickImage((uri) =>
                        setSliderForm((prev) => ({ ...prev, bannerBreadcrumbBg: uri }))
                      )
                    }
                    activeOpacity={0.8}
                  >
                    {sliderForm.bannerBreadcrumbBg ? (
                      <View style={styles.imagePreviewWrap}>
                        <Image
                          source={{ uri: sliderForm.bannerBreadcrumbBg }}
                          style={styles.previewImage}
                          resizeMode="cover"
                        />
                        <View style={styles.changeOverlayPill}>
                          <Ionicons name="camera" size={12} color="#FFFFFF" />
                          <Text style={styles.changeOverlayPillText}>Change</Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.uploadPlaceholder}>
                        <Ionicons name="cloud-upload-outline" size={28} color="#64748B" />
                        <Text style={styles.uploadPlaceholderText}>
                          Drag & drop files here
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.cardFooterActionRow}>
                <TouchableOpacity
                  style={styles.btnPrimaryAction}
                  onPress={handleUpdateSliderSetting}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnPrimaryActionText}>Update</Text>
                </TouchableOpacity>
              </View>
            </View>

            
            <View style={[styles.cardContainer, { marginTop: 16 }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardSectionTitle}>Slider Image</Text>
                <TouchableOpacity
                  style={styles.btnAddNew}
                  onPress={handleOpenAddSliderModal}
                  activeOpacity={0.85}
                >
                  <Ionicons name="add" size={16} color="#FFFFFF" />
                  <Text style={styles.btnAddNewText}>Add New</Text>
                </TouchableOpacity>
              </View>

              
              <View style={styles.searchBox}>
                <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search Photo / SL#"
                  placeholderTextColor="#94A3B8"
                  value={sliderSearch}
                  onChangeText={setSliderSearch}
                />
                {sliderSearch ? (
                  <TouchableOpacity onPress={() => setSliderSearch('')}>
                    <Ionicons name="close-circle" size={16} color="#94A3B8" />
                  </TouchableOpacity>
                ) : null}
              </View>

              
              <View style={styles.viewToggleBar}>
                <TouchableOpacity
                  style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
                  onPress={() => setViewMode('cards')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="apps-outline"
                    size={14}
                    color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.viewToggleBtnText,
                      viewMode === 'cards' && styles.viewToggleBtnTextActive,
                    ]}
                  >
                    Cards View
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                  onPress={() => setViewMode('table')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="list-outline"
                    size={14}
                    color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.viewToggleBtnText,
                      viewMode === 'table' && styles.viewToggleBtnTextActive,
                    ]}
                  >
                    Table View
                  </Text>
                </TouchableOpacity>
              </View>

              
              {viewMode === 'table' ? (
                <View style={styles.tableCard}>
                  <View style={styles.tableScrollHint}>
                    <Ionicons name="swap-horizontal" size={13} color="#0B3B82" />
                    <Text style={styles.tableScrollHintText}>Scroll horizontally to view all columns</Text>
                  </View>

                  <ScrollView horizontal showsHorizontalScrollIndicator={true} persistentScrollbar={true}>
                    <View style={{ minWidth: 460 }}>
                      <View style={styles.tableHeaderRow}>
                        <Text style={[styles.thCell, { width: 70 }]}>SL#</Text>
                        <Text style={[styles.thCell, { width: 250 }]}>PHOTO</Text>
                        <Text style={[styles.thCell, { width: 140, textAlign: 'center' }]}>
                          ACTION
                        </Text>
                      </View>

                      {filteredSliders.length === 0 ? (
                        <View style={styles.emptyTableState}>
                          <Text style={styles.emptyTableText}>No slider images found</Text>
                        </View>
                      ) : (
                        filteredSliders.map((item, index) => (
                          <View
                            key={item.id}
                            style={[
                              styles.tableRow,
                              index % 2 === 1 && styles.tableRowEven,
                            ]}
                          >
                            <Text style={[styles.tdCell, { width: 70, fontWeight: '600' }]}>
                              {item.sl}
                            </Text>

                            <View style={[styles.tdCell, { width: 250 }]}>
                              <Image
                                source={{ uri: item.photo }}
                                style={styles.tableImageThumb}
                                resizeMode="cover"
                              />
                            </View>

                            <View
                              style={[
                                styles.tdCell,
                                {
                                  width: 140,
                                  flexDirection: 'row',
                                  justifyContent: 'center',
                                  gap: 10,
                                },
                              ]}
                            >
                              <TouchableOpacity
                                style={styles.actionIconBtn}
                                onPress={() => handleOpenEditSliderModal(item)}
                                activeOpacity={0.7}
                              >
                                <Ionicons name="create-outline" size={17} color="#64748B" />
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.actionIconBtn}
                                onPress={() => handleDeleteSliderImage(item)}
                                activeOpacity={0.7}
                              >
                                <Ionicons name="trash-outline" size={17} color="#EF4444" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))
                      )}
                    </View>
                  </ScrollView>
                </View>
              ) : (
                /* CARDS VIEW */
                <View style={styles.cardListContainer}>
                  {filteredSliders.map((item) => (
                    <View key={item.id} style={styles.sliderCardItem}>
                      <Image
                        source={{ uri: item.photo }}
                        style={styles.sliderCardImage}
                        resizeMode="cover"
                      />
                      <View style={styles.sliderCardFooter}>
                        <Text style={styles.sliderCardSlText}>Slide #{item.sl}</Text>
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                          <TouchableOpacity
                            style={styles.actionIconBtn}
                            onPress={() => handleOpenEditSliderModal(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="create-outline" size={16} color="#64748B" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.actionIconBtn}
                            onPress={() => handleDeleteSliderImage(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="trash-outline" size={16} color="#EF4444" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              
              <View style={styles.paginationRow}>
                <Text style={styles.paginationText}>
                  Showing 1 to {filteredSliders.length} of {filteredSliders.length} entries
                </Text>
                <View style={styles.paginationControls}>
                  <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                    <Ionicons name="chevron-back" size={13} color="#94A3B8" />
                  </TouchableOpacity>
                  <View style={styles.pageNumberActive}>
                    <Text style={styles.pageNumberActiveText}>1</Text>
                  </View>
                  <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                    <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'why_join' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Why Join With Us</Text>
            </View>

            
            <View style={styles.whyJoinGrid}>
              
              <View style={styles.whyJoinCol}>
                <Text style={styles.formLabel}>
                  Join Us Left Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={whyJoinForm.joinUsLeftTitle}
                  placeholder="e.g. Attend Events"
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setWhyJoinForm((prev) => ({ ...prev, joinUsLeftTitle: val }))
                  }
                />

                <Text style={[styles.formLabel, { marginTop: 12 }]}>
                  Join Us Left Description <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea, { minHeight: 120 }]}
                  value={whyJoinForm.joinUsLeftDescription}
                  placeholder="Description..."
                  placeholderTextColor="#94A3B8"
                  multiline={true}
                  onChangeText={(val) =>
                    setWhyJoinForm((prev) => ({ ...prev, joinUsLeftDescription: val }))
                  }
                />

                <Text style={[styles.formLabel, { marginTop: 12 }]}>
                  Join Us Left Icon (jpg,jpeg,png){' '}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.uploadDropBox, { minHeight: 100 }]}
                  onPress={() =>
                    pickImage((uri) =>
                      setWhyJoinForm((prev) => ({ ...prev, joinUsLeftIcon: uri }))
                    )
                  }
                  activeOpacity={0.8}
                >
                  {whyJoinForm.joinUsLeftIcon ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: whyJoinForm.joinUsLeftIcon }}
                        style={styles.iconPreviewImage}
                        resizeMode="contain"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={11} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={24} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              
              <View style={styles.whyJoinCol}>
                <Text style={styles.formLabel}>
                  Join Us Middle Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={whyJoinForm.joinUsMiddleTitle}
                  placeholder="e.g. Advance Your Career"
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setWhyJoinForm((prev) => ({ ...prev, joinUsMiddleTitle: val }))
                  }
                />

                <Text style={[styles.formLabel, { marginTop: 12 }]}>
                  Join Us Middle Description <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea, { minHeight: 120 }]}
                  value={whyJoinForm.joinUsMiddleDescription}
                  placeholder="Description..."
                  placeholderTextColor="#94A3B8"
                  multiline={true}
                  onChangeText={(val) =>
                    setWhyJoinForm((prev) => ({ ...prev, joinUsMiddleDescription: val }))
                  }
                />

                <Text style={[styles.formLabel, { marginTop: 12 }]}>
                  Join Us Middle Icon (jpg,jpeg,png){' '}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.uploadDropBox, { minHeight: 100 }]}
                  onPress={() =>
                    pickImage((uri) =>
                      setWhyJoinForm((prev) => ({ ...prev, joinUsMiddleIcon: uri }))
                    )
                  }
                  activeOpacity={0.8}
                >
                  {whyJoinForm.joinUsMiddleIcon ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: whyJoinForm.joinUsMiddleIcon }}
                        style={styles.iconPreviewImage}
                        resizeMode="contain"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={11} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={24} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              
              <View style={styles.whyJoinCol}>
                <Text style={styles.formLabel}>
                  Join Us Right Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={whyJoinForm.joinUsRightTitle}
                  placeholder="e.g. Reconnect your Friend"
                  placeholderTextColor="#94A3B8"
                  onChangeText={(val) =>
                    setWhyJoinForm((prev) => ({ ...prev, joinUsRightTitle: val }))
                  }
                />

                <Text style={[styles.formLabel, { marginTop: 12 }]}>
                  Join Us Right Description <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea, { minHeight: 120 }]}
                  value={whyJoinForm.joinUsRightDescription}
                  placeholder="Description..."
                  placeholderTextColor="#94A3B8"
                  multiline={true}
                  onChangeText={(val) =>
                    setWhyJoinForm((prev) => ({ ...prev, joinUsRightDescription: val }))
                  }
                />

                <Text style={[styles.formLabel, { marginTop: 12 }]}>
                  Join Us Right Icon (jpg,jpeg,png){' '}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.uploadDropBox, { minHeight: 100 }]}
                  onPress={() =>
                    pickImage((uri) =>
                      setWhyJoinForm((prev) => ({ ...prev, joinUsRightIcon: uri }))
                    )
                  }
                  activeOpacity={0.8}
                >
                  {whyJoinForm.joinUsRightIcon ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: whyJoinForm.joinUsRightIcon }}
                        style={styles.iconPreviewImage}
                        resizeMode="contain"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={11} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={24} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdateWhyJoin}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'about_us' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>About Us</Text>
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Title <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={aboutUsForm.title}
                placeholder="About VCSG"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) =>
                  setAboutUsForm((prev) => ({ ...prev, title: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Description <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea, { minHeight: 140 }]}
                value={aboutUsForm.description}
                placeholder="About us full description..."
                placeholderTextColor="#94A3B8"
                multiline={true}
                onChangeText={(val) =>
                  setAboutUsForm((prev) => ({ ...prev, description: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                About Us Breadcrumb Background (jpg,jpeg,png){' '}
                <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TouchableOpacity
                style={[styles.uploadDropBox, { minHeight: 140 }]}
                onPress={() =>
                  pickImage((uri) =>
                    setAboutUsForm((prev) => ({ ...prev, aboutUsBreadcrumbBg: uri }))
                  )
                }
                activeOpacity={0.8}
              >
                {aboutUsForm.aboutUsBreadcrumbBg ? (
                  <View style={styles.imagePreviewWrap}>
                    <Image
                      source={{ uri: aboutUsForm.aboutUsBreadcrumbBg }}
                      style={styles.previewImage}
                      resizeMode="cover"
                    />
                    <View style={styles.changeOverlayPill}>
                      <Ionicons name="camera" size={12} color="#FFFFFF" />
                      <Text style={styles.changeOverlayPillText}>Change</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <Ionicons name="cloud-upload-outline" size={28} color="#64748B" />
                    <Text style={styles.uploadPlaceholderText}>
                      Drag & drop files here
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdateAboutUs}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'gallery_categories' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Photo Gallery Category</Text>
              <TouchableOpacity
                style={styles.btnAddNew}
                onPress={handleOpenAddCategoryModal}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.btnAddNewText}>Add New</Text>
              </TouchableOpacity>
            </View>

            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Photo"
                placeholderTextColor="#94A3B8"
                value={catSearch}
                onChangeText={setCatSearch}
              />
              {catSearch ? (
                <TouchableOpacity onPress={() => setCatSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              ) : null}
            </View>

            
            <View style={styles.viewToggleBar}>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="apps-outline"
                  size={14}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'cards' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Cards View
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('table')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="list-outline"
                  size={14}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'table' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Table View
                </Text>
              </TouchableOpacity>
            </View>

            
            {viewMode === 'table' ? (
              <View style={styles.tableCard}>
                <View style={styles.tableScrollHint}>
                  <Ionicons name="swap-horizontal" size={13} color="#0B3B82" />
                  <Text style={styles.tableScrollHintText}>Scroll horizontally to view all columns</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={true} persistentScrollbar={true}>
                  <View style={{ minWidth: 620 }}>
                    <View style={styles.tableHeaderRow}>
                      <Text style={[styles.thCell, { width: 60 }]}>SL#</Text>
                      <Text style={[styles.thCell, { width: 250 }]}>CATEGORY NAME</Text>
                      <Text style={[styles.thCell, { width: 100 }]}>PHOTO</Text>
                      <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>
                        STATUS
                      </Text>
                      <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>
                        ACTION
                      </Text>
                    </View>

                    {filteredCategories.length === 0 ? (
                      <View style={styles.emptyTableState}>
                        <Text style={styles.emptyTableText}>No categories found</Text>
                      </View>
                    ) : (
                      filteredCategories.map((item, index) => (
                        <View
                          key={item.id}
                          style={[
                            styles.tableRow,
                            index % 2 === 1 && styles.tableRowEven,
                          ]}
                        >
                          <Text style={[styles.tdCell, { width: 60, fontWeight: '600' }]}>
                            {item.sl}
                          </Text>

                          <Text
                            style={[
                              styles.tdCell,
                              { width: 250, fontWeight: '500', color: '#1E293B' },
                            ]}
                            numberOfLines={2}
                          >
                            {item.name}
                          </Text>

                          <View style={[styles.tdCell, { width: 100 }]}>
                            <Image
                              source={{ uri: item.photo }}
                              style={styles.tableImageThumb}
                              resizeMode="cover"
                            />
                          </View>

                          <View style={[styles.tdCell, { width: 100, alignItems: 'center' }]}>
                            <View
                              style={[
                                styles.statusBadgePill,
                                item.status === 'Active'
                                  ? styles.statusBadgeActive
                                  : styles.statusBadgeInactive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusBadgeText,
                                  item.status === 'Active'
                                    ? styles.statusBadgeTextActive
                                    : styles.statusBadgeTextInactive,
                                ]}
                              >
                                {item.status}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              styles.tdCell,
                              {
                                width: 110,
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 10,
                              },
                            ]}
                          >
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleOpenEditCategoryModal(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="create-outline" size={17} color="#64748B" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleDeleteCategory(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="trash-outline" size={17} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                </ScrollView>
              </View>
            ) : (
              /* CARDS VIEW */
              <View style={styles.cardListContainer}>
                {filteredCategories.map((item) => (
                  <View key={item.id} style={styles.catCardItem}>
                    <Image
                      source={{ uri: item.photo }}
                      style={styles.catCardImage}
                      resizeMode="cover"
                    />
                    <View style={styles.catCardBody}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={styles.catCardSlText}>#{item.sl}</Text>
                        <View
                          style={[
                            styles.statusBadgePill,
                            item.status === 'Active'
                              ? styles.statusBadgeActive
                              : styles.statusBadgeInactive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusBadgeText,
                              item.status === 'Active'
                                ? styles.statusBadgeTextActive
                                : styles.statusBadgeTextInactive,
                            ]}
                          >
                            {item.status}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.catCardTitle} numberOfLines={2}>
                        {item.name}
                      </Text>

                      <View style={styles.catCardFooterActions}>
                        <View style={{ flex: 1 }} />
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenEditCategoryModal(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={16} color="#64748B" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleDeleteCategory(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="trash-outline" size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            
            <View style={styles.paginationRow}>
              <Text style={styles.paginationText}>
                Showing 1 to {filteredCategories.length} of {filteredCategories.length} entries
              </Text>
              <View style={styles.paginationControls}>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-back" size={13} color="#94A3B8" />
                </TouchableOpacity>
                <View style={styles.pageNumberActive}>
                  <Text style={styles.pageNumberActiveText}>1</Text>
                </View>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'gallery' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Photo Gallery</Text>
              <TouchableOpacity
                style={styles.btnAddNew}
                onPress={handleOpenAddPgModal}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.btnAddNewText}>Add New</Text>
              </TouchableOpacity>
            </View>

            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Photo"
                placeholderTextColor="#94A3B8"
                value={pgSearch}
                onChangeText={setPgSearch}
              />
              {pgSearch ? (
                <TouchableOpacity onPress={() => setPgSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              ) : null}
            </View>

            
            <View style={styles.viewToggleBar}>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="apps-outline"
                  size={14}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'cards' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Cards View
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('table')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="list-outline"
                  size={14}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'table' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Table View
                </Text>
              </TouchableOpacity>
            </View>

            
            {viewMode === 'table' ? (
              <View style={styles.tableCard}>
                <View style={styles.tableScrollHint}>
                  <Ionicons name="swap-horizontal" size={13} color="#0B3B82" />
                  <Text style={styles.tableScrollHintText}>Scroll horizontally to view all columns</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={true} persistentScrollbar={true}>
                  <View style={{ minWidth: 580 }}>
                    <View style={styles.tableHeaderRow}>
                      <Text style={[styles.thCell, { width: 60 }]}>SL#</Text>
                      <Text style={[styles.thCell, { width: 300 }]}>CATEGORY NAME</Text>
                      <Text style={[styles.thCell, { width: 110 }]}>PHOTO</Text>
                      <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>
                        ACTION
                      </Text>
                    </View>

                    {filteredPg.length === 0 ? (
                      <View style={styles.emptyTableState}>
                        <Text style={styles.emptyTableText}>No photos found in gallery</Text>
                      </View>
                    ) : (
                      filteredPg.map((item, index) => (
                        <View
                          key={item.id}
                          style={[
                            styles.tableRow,
                            index % 2 === 1 && styles.tableRowEven,
                          ]}
                        >
                          <Text style={[styles.tdCell, { width: 60, fontWeight: '600' }]}>
                            {item.sl}
                          </Text>

                          <Text
                            style={[
                              styles.tdCell,
                              { width: 300, fontWeight: '500', color: '#1E293B' },
                            ]}
                            numberOfLines={2}
                          >
                            {item.categoryName}
                          </Text>

                          <View style={[styles.tdCell, { width: 110 }]}>
                            <Image
                              source={{ uri: item.photo }}
                              style={styles.tableImageThumb}
                              resizeMode="cover"
                            />
                          </View>

                          <View
                            style={[
                              styles.tdCell,
                              {
                                width: 110,
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 10,
                              },
                            ]}
                          >
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleOpenEditPgModal(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="create-outline" size={17} color="#64748B" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleDeletePg(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="trash-outline" size={17} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                </ScrollView>
              </View>
            ) : (
              /* CARDS VIEW */
              <View style={styles.cardListContainer}>
                {filteredPg.map((item) => (
                  <View key={item.id} style={styles.catCardItem}>
                    <Image
                      source={{ uri: item.photo }}
                      style={styles.catCardImage}
                      resizeMode="cover"
                    />
                    <View style={styles.catCardBody}>
                      <Text style={styles.catCardSlText}>#{item.sl}</Text>
                      <Text style={styles.catCardTitle} numberOfLines={2}>
                        {item.categoryName}
                      </Text>

                      <View style={styles.catCardFooterActions}>
                        <View style={{ flex: 1 }} />
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleOpenEditPgModal(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={16} color="#64748B" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionIconBtn}
                          onPress={() => handleDeletePg(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="trash-outline" size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            
            <View style={styles.paginationRow}>
              <Text style={styles.paginationText}>
                Showing 1 to {filteredPg.length} of {filteredPg.length} entries
              </Text>
              <View style={styles.paginationControls}>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-back" size={13} color="#94A3B8" />
                </TouchableOpacity>
                <View style={styles.pageNumberActive}>
                  <Text style={styles.pageNumberActiveText}>1</Text>
                </View>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'youtube_videos' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Videos Gallery</Text>
              <TouchableOpacity
                style={styles.btnAddNew}
                onPress={handleOpenAddYtModal}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.btnAddNewText}>Add New</Text>
              </TouchableOpacity>
            </View>

            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Videos"
                placeholderTextColor="#94A3B8"
                value={ytSearch}
                onChangeText={setYtSearch}
              />
              {ytSearch ? (
                <TouchableOpacity onPress={() => setYtSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              ) : null}
            </View>

            
            <View style={styles.viewToggleBar}>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="apps-outline"
                  size={14}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'cards' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Cards View
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('table')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="list-outline"
                  size={14}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'table' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Table View
                </Text>
              </TouchableOpacity>
            </View>

            
            {viewMode === 'table' ? (
              <View style={styles.tableCard}>
                <View style={styles.tableScrollHint}>
                  <Ionicons name="swap-horizontal" size={13} color="#0B3B82" />
                  <Text style={styles.tableScrollHintText}>Scroll horizontally to view all columns</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={true} persistentScrollbar={true}>
                  <View style={{ minWidth: 770 }}>
                    <View style={styles.tableHeaderRow}>
                      <Text style={[styles.thCell, { width: 60 }]}>SL#</Text>
                      <Text style={[styles.thCell, { width: 220 }]}>TITLE</Text>
                      <Text style={[styles.thCell, { width: 280 }]}>LINK</Text>
                      <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>
                        STATUS
                      </Text>
                      <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>
                        ACTION
                      </Text>
                    </View>

                    {filteredYt.length === 0 ? (
                      <View style={styles.emptyTableState}>
                        <Text style={styles.emptyTableText}>No videos found</Text>
                      </View>
                    ) : (
                      filteredYt.map((item, index) => (
                        <View
                          key={item.id}
                          style={[
                            styles.tableRow,
                            index % 2 === 1 && styles.tableRowEven,
                          ]}
                        >
                          <Text style={[styles.tdCell, { width: 60, fontWeight: '600' }]}>
                            {item.sl}
                          </Text>

                          <Text
                            style={[
                              styles.tdCell,
                              { width: 220, fontWeight: '600', color: '#1E293B' },
                            ]}
                            numberOfLines={2}
                          >
                            {item.title}
                          </Text>

                          <Text
                            style={[
                              styles.tdCell,
                              { width: 280, color: '#0B3B82', fontSize: 11.5 },
                            ]}
                            numberOfLines={2}
                          >
                            {item.link}
                          </Text>

                          <View style={[styles.tdCell, { width: 100, alignItems: 'center' }]}>
                            <View
                              style={[
                                styles.statusBadgePill,
                                item.status === 'Active'
                                  ? styles.statusBadgeActive
                                  : styles.statusBadgeInactive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusBadgeText,
                                  item.status === 'Active'
                                    ? styles.statusBadgeTextActive
                                    : styles.statusBadgeTextInactive,
                                ]}
                              >
                                {item.status}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              styles.tdCell,
                              {
                                width: 110,
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 10,
                              },
                            ]}
                          >
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleOpenEditYtModal(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="create-outline" size={17} color="#64748B" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleDeleteYt(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="trash-outline" size={17} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                </ScrollView>
              </View>
            ) : (
              /* CARDS VIEW */
              <View style={styles.cardListContainer}>
                {filteredYt.map((item) => (
                  <View key={item.id} style={styles.videoCardItem}>
                    <View style={styles.videoCardHeader}>
                      <Text style={styles.catCardSlText}>#{item.sl}</Text>
                      <View
                        style={[
                          styles.statusBadgePill,
                          item.status === 'Active'
                            ? styles.statusBadgeActive
                            : styles.statusBadgeInactive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            item.status === 'Active'
                              ? styles.statusBadgeTextActive
                              : styles.statusBadgeTextInactive,
                          ]}
                        >
                          {item.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.videoCardTitle}>{item.title}</Text>
                    <Text style={styles.videoCardLink} numberOfLines={2}>
                      {item.link}
                    </Text>

                    <View style={styles.videoCardFooter}>
                      <View style={{ flex: 1 }} />
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleOpenEditYtModal(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="create-outline" size={16} color="#64748B" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleDeleteYt(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="trash-outline" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            
            <View style={styles.paginationRow}>
              <Text style={styles.paginationText}>
                Showing 1 to {filteredYt.length} of {filteredYt.length} entries
              </Text>
              <View style={styles.paginationControls}>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-back" size={13} color="#94A3B8" />
                </TouchableOpacity>
                <View style={styles.pageNumberActive}>
                  <Text style={styles.pageNumberActiveText}>1</Text>
                </View>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'other_videos' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Other Videos Gallery</Text>
              <TouchableOpacity
                style={styles.btnAddNew}
                onPress={handleOpenAddOvModal}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.btnAddNewText}>Add New</Text>
              </TouchableOpacity>
            </View>

            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Videos Link"
                placeholderTextColor="#94A3B8"
                value={ovSearch}
                onChangeText={setOvSearch}
              />
              {ovSearch ? (
                <TouchableOpacity onPress={() => setOvSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              ) : null}
            </View>

            
            <View style={styles.viewToggleBar}>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="apps-outline"
                  size={14}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'cards' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Cards View
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('table')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="list-outline"
                  size={14}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'table' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Table View
                </Text>
              </TouchableOpacity>
            </View>

            
            {viewMode === 'table' ? (
              <View style={styles.tableCard}>
                <View style={styles.tableScrollHint}>
                  <Ionicons name="swap-horizontal" size={13} color="#0B3B82" />
                  <Text style={styles.tableScrollHintText}>Scroll horizontally to view all columns</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={true} persistentScrollbar={true}>
                  <View style={{ minWidth: 770 }}>
                    <View style={styles.tableHeaderRow}>
                      <Text style={[styles.thCell, { width: 60 }]}>SL#</Text>
                      <Text style={[styles.thCell, { width: 220 }]}>TITLE</Text>
                      <Text style={[styles.thCell, { width: 280 }]}>LINK</Text>
                      <Text style={[styles.thCell, { width: 100, textAlign: 'center' }]}>
                        STATUS
                      </Text>
                      <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>
                        ACTION
                      </Text>
                    </View>

                    {filteredOv.length === 0 ? (
                      <View style={styles.emptyTableState}>
                        <Text style={styles.emptyTableText}>No other videos found</Text>
                      </View>
                    ) : (
                      filteredOv.map((item, index) => (
                        <View
                          key={item.id}
                          style={[
                            styles.tableRow,
                            index % 2 === 1 && styles.tableRowEven,
                          ]}
                        >
                          <Text style={[styles.tdCell, { width: 60, fontWeight: '600' }]}>
                            {item.sl}
                          </Text>

                          <Text
                            style={[
                              styles.tdCell,
                              { width: 220, fontWeight: '600', color: '#1E293B' },
                            ]}
                            numberOfLines={2}
                          >
                            {item.title}
                          </Text>

                          <Text
                            style={[
                              styles.tdCell,
                              { width: 280, color: '#0B3B82', fontSize: 11.5 },
                            ]}
                            numberOfLines={2}
                          >
                            {item.link}
                          </Text>

                          <View style={[styles.tdCell, { width: 100, alignItems: 'center' }]}>
                            <View
                              style={[
                                styles.statusBadgePill,
                                item.status === 'Active'
                                  ? styles.statusBadgeActive
                                  : styles.statusBadgeInactive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusBadgeText,
                                  item.status === 'Active'
                                    ? styles.statusBadgeTextActive
                                    : styles.statusBadgeTextInactive,
                                ]}
                              >
                                {item.status}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              styles.tdCell,
                              {
                                width: 110,
                                flexDirection: 'row',
                                justifyContent: 'center',
                                gap: 10,
                              },
                            ]}
                          >
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleOpenEditOvModal(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="create-outline" size={17} color="#64748B" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionIconBtn}
                              onPress={() => handleDeleteOv(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="trash-outline" size={17} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                </ScrollView>
              </View>
            ) : (
              /* CARDS VIEW */
              <View style={styles.cardListContainer}>
                {filteredOv.map((item) => (
                  <View key={item.id} style={styles.videoCardItem}>
                    <View style={styles.videoCardHeader}>
                      <Text style={styles.catCardSlText}>#{item.sl}</Text>
                      <View
                        style={[
                          styles.statusBadgePill,
                          item.status === 'Active'
                            ? styles.statusBadgeActive
                            : styles.statusBadgeInactive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            item.status === 'Active'
                              ? styles.statusBadgeTextActive
                              : styles.statusBadgeTextInactive,
                          ]}
                        >
                          {item.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.videoCardTitle}>{item.title}</Text>
                    <Text style={styles.videoCardLink} numberOfLines={2}>
                      {item.link}
                    </Text>

                    <View style={styles.videoCardFooter}>
                      <View style={{ flex: 1 }} />
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleOpenEditOvModal(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="create-outline" size={16} color="#64748B" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleDeleteOv(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="trash-outline" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            
            <View style={styles.paginationRow}>
              <Text style={styles.paginationText}>
                Showing 1 to {filteredOv.length} of {filteredOv.length} entries
              </Text>
              <View style={styles.paginationControls}>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-back" size={13} color="#94A3B8" />
                </TouchableOpacity>
                <View style={styles.pageNumberActive}>
                  <Text style={styles.pageNumberActiveText}>1</Text>
                </View>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'privacy_policy' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Privacy Policy</Text>
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Title <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={privacyPolicyForm.title}
                placeholder="Privacy Policy"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) =>
                  setPrivacyPolicyForm((prev) => ({ ...prev, title: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Description <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea, { minHeight: 220 }]}
                value={privacyPolicyForm.description}
                placeholder="Privacy policy content..."
                placeholderTextColor="#94A3B8"
                multiline={true}
                onChangeText={(val) =>
                  setPrivacyPolicyForm((prev) => ({ ...prev, description: val }))
                }
              />
            </View>

            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdatePrivacyPolicy}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'cookie_policy' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Cookie Policy</Text>
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Title <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={cookiePolicyForm.title}
                placeholder="Cookie Policy"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) =>
                  setCookiePolicyForm((prev) => ({ ...prev, title: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Description <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea, { minHeight: 220 }]}
                value={cookiePolicyForm.description}
                placeholder="Cookie policy content..."
                placeholderTextColor="#94A3B8"
                multiline={true}
                onChangeText={(val) =>
                  setCookiePolicyForm((prev) => ({ ...prev, description: val }))
                }
              />
            </View>

            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdateCookiePolicy}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'terms' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Terms And Condition</Text>
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Title <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={termsForm.title}
                placeholder="Terms & Condition"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) =>
                  setTermsForm((prev) => ({ ...prev, title: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Description <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea, { minHeight: 220 }]}
                value={termsForm.description}
                placeholder="Terms and conditions content..."
                placeholderTextColor="#94A3B8"
                multiline={true}
                onChangeText={(val) =>
                  setTermsForm((prev) => ({ ...prev, description: val }))
                }
              />
            </View>

            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdateTerms}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'refund_policy' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Refund Policy</Text>
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Title <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={refundForm.title}
                placeholder="Refund Policy Of Our Site"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) =>
                  setRefundForm((prev) => ({ ...prev, title: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Description <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea, { minHeight: 220 }]}
                value={refundForm.description}
                placeholder="Refund policy content..."
                placeholderTextColor="#94A3B8"
                multiline={true}
                onChangeText={(val) =>
                  setRefundForm((prev) => ({ ...prev, description: val }))
                }
              />
            </View>

            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdateRefund}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'feedback' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Contact Us</Text>
            </View>

            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search here"
                placeholderTextColor="#94A3B8"
                value={feedbackSearch}
                onChangeText={setFeedbackSearch}
              />
              {feedbackSearch ? (
                <TouchableOpacity onPress={() => setFeedbackSearch('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              ) : null}
            </View>

            
            <View style={styles.viewToggleBar}>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="apps-outline"
                  size={14}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'cards' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Cards View
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('table')}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="list-outline"
                  size={14}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.viewToggleBtnText,
                    viewMode === 'table' && styles.viewToggleBtnTextActive,
                  ]}
                >
                  Table View
                </Text>
              </TouchableOpacity>
            </View>

            
            {viewMode === 'table' ? (
              <View style={styles.tableCard}>
                <View style={styles.tableScrollHint}>
                  <Ionicons name="swap-horizontal" size={13} color="#0B3B82" />
                  <Text style={styles.tableScrollHintText}>Scroll horizontally to view all columns</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={true} persistentScrollbar={true}>
                  <View style={{ minWidth: 720 }}>
                    <View style={styles.tableHeaderRow}>
                      <Text style={[styles.thCell, { width: 160 }]}>NAME</Text>
                      <Text style={[styles.thCell, { width: 240 }]}>EMAIL</Text>
                      <Text style={[styles.thCell, { width: 320 }]}>MESSAGE</Text>
                    </View>

                    {filteredFeedback.length === 0 ? (
                      <View style={styles.emptyTableState}>
                        <Text style={styles.emptyTableText}>No feedback records found</Text>
                      </View>
                    ) : (
                      filteredFeedback.map((item, index) => (
                        <View
                          key={item.id}
                          style={[
                            styles.tableRow,
                            index % 2 === 1 && styles.tableRowEven,
                          ]}
                        >
                          <Text
                            style={[
                              styles.tdCell,
                              { width: 160, fontWeight: '600', color: '#1E293B' },
                            ]}
                          >
                            {item.name}
                          </Text>

                          <Text
                            style={[
                              styles.tdCell,
                              { width: 240, color: '#64748B', fontSize: 11.5 },
                            ]}
                          >
                            {item.email}
                          </Text>

                          <Text style={[styles.tdCell, { width: 320, color: '#334155' }]}>
                            {item.message}
                          </Text>
                        </View>
                      ))
                    )}
                  </View>
                </ScrollView>
              </View>
            ) : (
              /* CARDS VIEW */
              <View style={styles.cardListContainer}>
                {filteredFeedback.map((item) => (
                  <View key={item.id} style={styles.feedbackCardItem}>
                    <View style={styles.feedbackCardHeader}>
                      <Text style={styles.feedbackCardName}>{item.name}</Text>
                      <Text style={styles.feedbackCardEmail}>{item.email}</Text>
                    </View>
                    <Text style={styles.feedbackCardMessage}>{item.message}</Text>
                  </View>
                ))}
              </View>
            )}

            
            <View style={styles.paginationRow}>
              <Text style={styles.paginationText}>
                Showing 1 to {filteredFeedback.length} of {filteredFeedback.length} entries
              </Text>
              <View style={styles.paginationControls}>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-back" size={13} color="#94A3B8" />
                </TouchableOpacity>
                <View style={styles.pageNumberActive}>
                  <Text style={styles.pageNumberActiveText}>1</Text>
                </View>
                <TouchableOpacity style={styles.pageBtnDisabled} disabled>
                  <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        
        
        
        {activeTab === 'welcome_speech' && (
          <View style={styles.cardContainer}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionTitle}>Welcome Speech</Text>
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Title <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={welcomeSpeechForm.title}
                placeholder="From the Desk of Vice Chancellor"
                placeholderTextColor="#94A3B8"
                onChangeText={(val) =>
                  setWelcomeSpeechForm((prev) => ({ ...prev, title: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Description <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea, { minHeight: 200 }]}
                value={welcomeSpeechForm.description}
                placeholder="Speech message from Vice Chancellor..."
                placeholderTextColor="#94A3B8"
                multiline={true}
                onChangeText={(val) =>
                  setWelcomeSpeechForm((prev) => ({ ...prev, description: val }))
                }
              />
            </View>

            
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.formLabel}>
                Welcome Speech Breadcrumb Background (jpg,jpeg,png){' '}
                <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TouchableOpacity
                style={[styles.uploadDropBox, { minHeight: 140 }]}
                onPress={() =>
                  pickImage((uri) =>
                    setWelcomeSpeechForm((prev) => ({ ...prev, breadcrumbBg: uri }))
                  )
                }
                activeOpacity={0.8}
              >
                {welcomeSpeechForm.breadcrumbBg ? (
                  <View style={styles.imagePreviewWrap}>
                    <Image
                      source={{ uri: welcomeSpeechForm.breadcrumbBg }}
                      style={styles.previewImage}
                      resizeMode="contain"
                    />
                    <View style={styles.changeOverlayPill}>
                      <Ionicons name="camera" size={12} color="#FFFFFF" />
                      <Text style={styles.changeOverlayPillText}>Change Photo</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <Ionicons name="cloud-upload-outline" size={28} color="#64748B" />
                    <Text style={styles.uploadPlaceholderText}>
                      Drag & drop files here
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.cardFooterActionRow}>
              <TouchableOpacity
                style={styles.btnPrimaryAction}
                onPress={handleUpdateWelcomeSpeech}
                activeOpacity={0.85}
              >
                <Text style={styles.btnPrimaryActionText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      
      
      
      <Modal
        visible={sliderModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setSliderModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSliderModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>
                {editingSlider ? 'Edit Slider Image' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setSliderModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollBody} showsVerticalScrollIndicator={false}>
              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Upload Photo (jpg,jpeg,png) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.uploadDropBox, { minHeight: 140 }]}
                  onPress={() => pickImage((uri) => setSliderModalPhoto(uri))}
                  activeOpacity={0.8}
                >
                  {sliderModalPhoto ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: sliderModalPhoto }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={12} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change Photo</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={28} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Status <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => setSliderStatusDropdownOpen(!sliderStatusDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectText}>{sliderModalStatus}</Text>
                  <Ionicons
                    name={sliderStatusDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {sliderStatusDropdownOpen && (
                  <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {['Active', 'Inactive'].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.dropdownMenuItem,
                          sliderModalStatus === st && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => {
                          setSliderModalStatus(st);
                          setSliderStatusDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            sliderModalStatus === st && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveSliderImage}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      
      
      
      <Modal
        visible={catModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setCatModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setCatModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>
                {editingCategory ? 'Edit Category' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setCatModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollBody} showsVerticalScrollIndicator={false}>
              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Category Name <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Work-shop at Bharsar"
                  placeholderTextColor="#94A3B8"
                  value={catModalName}
                  onChangeText={setCatModalName}
                />
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Upload Photo (jpg,jpeg,png) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.uploadDropBox, { minHeight: 130 }]}
                  onPress={() => pickImage((uri) => setCatModalPhoto(uri))}
                  activeOpacity={0.8}
                >
                  {catModalPhoto ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: catModalPhoto }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={12} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change Photo</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={28} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Status <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => setCatStatusDropdownOpen(!catStatusDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectText}>{catModalStatus}</Text>
                  <Ionicons
                    name={catStatusDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {catStatusDropdownOpen && (
                  <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {['Active', 'Inactive'].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.dropdownMenuItem,
                          catModalStatus === st && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => {
                          setCatModalStatus(st);
                          setCatStatusDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            catModalStatus === st && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveCategory}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      
      
      
      <Modal
        visible={pgModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setPgModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPgModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>
                {editingPg ? 'Edit Photo' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setPgModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollBody} showsVerticalScrollIndicator={false}>
              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Category Name <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => setPgCatDropdownOpen(!pgCatDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectText} numberOfLines={1}>
                    {pgModalCategory}
                  </Text>
                  <Ionicons
                    name={pgCatDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {pgCatDropdownOpen && (
                  <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {galleryCategories.map((c) => (
                      <TouchableOpacity
                        key={c.id}
                        style={[
                          styles.dropdownMenuItem,
                          pgModalCategory === c.name && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => {
                          setPgModalCategory(c.name);
                          setPgCatDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            pgModalCategory === c.name && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {c.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Upload Photo (jpg,jpeg,png) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.uploadDropBox, { minHeight: 140 }]}
                  onPress={() => pickImage((uri) => setPgModalPhoto(uri))}
                  activeOpacity={0.8}
                >
                  {pgModalPhoto ? (
                    <View style={styles.imagePreviewWrap}>
                      <Image
                        source={{ uri: pgModalPhoto }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                      <View style={styles.changeOverlayPill}>
                        <Ionicons name="camera" size={12} color="#FFFFFF" />
                        <Text style={styles.changeOverlayPillText}>Change Photo</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Ionicons name="cloud-upload-outline" size={28} color="#64748B" />
                      <Text style={styles.uploadPlaceholderText}>
                        Drag & drop files here
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSavePg}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      
      
      
      <Modal
        visible={ytModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setYtModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setYtModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>
                {editingYt ? 'Edit Video' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setYtModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollBody} showsVerticalScrollIndicator={false}>
              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Glimpse of Bharsar"
                  placeholderTextColor="#94A3B8"
                  value={ytModalTitle}
                  onChangeText={setYtModalTitle}
                />
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Link <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. FODnbBa8tfY or full URL"
                  placeholderTextColor="#94A3B8"
                  value={ytModalLink}
                  onChangeText={setYtModalLink}
                />
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Status <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => setYtStatusDropdownOpen(!ytStatusDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectText}>{ytModalStatus}</Text>
                  <Ionicons
                    name={ytStatusDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {ytStatusDropdownOpen && (
                  <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {['Active', 'Inactive'].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.dropdownMenuItem,
                          ytModalStatus === st && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => {
                          setYtModalStatus(st);
                          setYtStatusDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            ytModalStatus === st && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveYt}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      
      
      
      <Modal
        visible={ovModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setOvModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setOvModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalHeaderTitle}>
                {editingOv ? 'Edit Video' : 'Add New'}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setOvModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollBody} showsVerticalScrollIndicator={false}>
              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Title <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Glimpse of Bharsar"
                  placeholderTextColor="#94A3B8"
                  value={ovModalTitle}
                  onChangeText={setOvModalTitle}
                />
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Link <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. https://facebook.com/.../videos/..."
                  placeholderTextColor="#94A3B8"
                  value={ovModalLink}
                  onChangeText={setOvModalLink}
                />
              </View>

              
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.formLabel}>
                  Status <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.formSelectBox}
                  onPress={() => setOvStatusDropdownOpen(!ovStatusDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formSelectText}>{ovModalStatus}</Text>
                  <Ionicons
                    name={ovStatusDropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {ovStatusDropdownOpen && (
                  <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {['Active', 'Inactive'].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.dropdownMenuItem,
                          ovModalStatus === st && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => {
                          setOvModalStatus(st);
                          setOvStatusDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            ovModalStatus === st && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveOv}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  header: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  headerSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 2,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#93C5FD',
  },

  /* TAB BAR */
  tabBarContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabsScrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  tabButtonActive: {
    backgroundColor: '#0B3B82',
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* MAIN BODY */
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 16,
    paddingBottom: 36,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  btnAddNew: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
  },
  btnAddNewText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  /* FORM GRIDS & INPUTS */
  gridTwoCol: {
    flexDirection: SCREEN_WIDTH > 650 ? 'row' : 'column',
    gap: 12,
    marginBottom: 12,
  },
  gridCol: {
    flex: 1,
  },
  formGroupFull: {
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 5,
  },
  requiredStar: {
    color: '#EF4444',
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#0F172A',
  },
  formTextArea: {
    textAlignVertical: 'top',
    minHeight: 65,
  },

  /* UPLOAD DROP BOX */
  uploadDropBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    minHeight: 110,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  uploadPlaceholderText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 6,
  },
  imagePreviewWrap: {
    width: '100%',
    height: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    minHeight: 100,
  },
  iconPreviewImage: {
    width: 60,
    height: 60,
  },
  changeOverlayPill: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(11,59,130,0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  changeOverlayPillText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },

  /* FOOTER UPDATE BUTTON */
  cardFooterActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  btnPrimaryAction: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnPrimaryActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* SEARCH BOX (Full-Width standalone) */
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#071D3F',
    padding: 0,
  },

  /* VIEW MODE TOGGLE PILL BAR (Cards vs Table) */
  viewToggleBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 3,
    marginBottom: 14,
    alignSelf: 'flex-start',
    gap: 4,
  },
  viewToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 7,
    gap: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#E0E7FF',
  },
  viewToggleBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleBtnTextActive: {
    color: '#0B3B82',
  },

  /* TABLE VIEW STYLES & HORIZONTAL SCROLL CARD */
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tableScrollHint: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#DBEAFE',
    gap: 6,
  },
  tableScrollHintText: {
    fontSize: 11,
    color: '#1E40AF',
    fontWeight: '500',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  thCell: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  tableRowEven: {
    backgroundColor: '#FAFCFF',
  },
  tdCell: {
    fontSize: 12,
    color: '#334155',
  },
  tableImageThumb: {
    width: 44,
    height: 34,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  statusBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusBadgeActive: {
    backgroundColor: '#ECFDF5',
  },
  statusBadgeInactive: {
    backgroundColor: '#FEF2F2',
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  statusBadgeTextActive: {
    color: '#059669',
  },
  statusBadgeTextInactive: {
    color: '#DC2626',
  },
  actionIconBtn: {
    padding: 4,
  },
  emptyTableState: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyTableText: {
    fontSize: 12,
    color: '#94A3B8',
  },

  /* CARDS LIST VIEW */
  cardListContainer: {
    gap: 10,
  },
  sliderCardItem: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  sliderCardImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#E2E8F0',
  },
  sliderCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  sliderCardSlText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },

  catCardItem: {
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  catCardImage: {
    width: 90,
    height: 90,
    backgroundColor: '#E2E8F0',
  },
  catCardBody: {
    flex: 1,
    padding: 10,
    justifyContent: 'space-between',
  },
  catCardSlText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  catCardTitle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0F172A',
    marginVertical: 4,
  },
  catCardFooterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  videoCardItem: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    padding: 12,
  },
  videoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  videoCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  videoCardLink: {
    fontSize: 11.5,
    color: '#0B3B82',
    marginBottom: 8,
  },
  videoCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },

  feedbackCardItem: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    padding: 12,
  },
  feedbackCardHeader: {
    marginBottom: 6,
  },
  feedbackCardName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  feedbackCardEmail: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  feedbackCardMessage: {
    fontSize: 12.5,
    color: '#334155',
    lineHeight: 18,
    marginTop: 4,
  },

  /* WHY JOIN WITH US 3-COL GRID */
  whyJoinGrid: {
    flexDirection: SCREEN_WIDTH > 768 ? 'row' : 'column',
    gap: 16,
  },
  whyJoinCol: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  /* PAGINATION */
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  paginationText: {
    fontSize: 11,
    color: '#64748B',
  },
  paginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtnDisabled: {
    width: 26,
    height: 26,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActive: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActiveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* PLACEHOLDER BOX */
  placeholderBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  placeholderTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 10,
  },
  placeholderSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 320,
  },

  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalScrollBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  formSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 38,
  },
  formSelectText: {
    fontSize: 12.5,
    color: '#0F172A',
    flex: 1,
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginTop: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  dropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownMenuItemText: {
    fontSize: 12,
    color: '#334155',
  },
  dropdownMenuItemTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  modalSaveBtn: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
  },
  modalSaveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
