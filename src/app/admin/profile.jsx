import React, { useState, useEffect, useCallback } from 'react';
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
  Image,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { isUserAdmin } from '../../constants/adminData';
import {
  BLOOD_GROUPS,
  COLLEGES_LIST,
  COUNTRIES_LIST,
  INDIAN_STATES,
  CITIES_LIST,
} from '../../constants/profileData';
import { adminDashboardApi, authApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AVATAR_COLORS = [
  '#0B3B82', '#1E40AF', '#059669', '#D97706', '#7C3AED',
  '#DC2626', '#0284C7', '#4F46E5', '#0D9488', '#B45309'
];

const getAvatarColor = (name) => {
  if (!name) return '#0B3B82';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name) => {
  if (!name) return 'AL';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const EMPTY_PROFILE = {
  fullName: '',
  nickName: '',
  personalEmail: '',
  phoneNumber: '',
  gender: 'male',
  bloodGroup: 'B+',
  birthDate: '',
  collegeName: 'College of Horticulture, Bharsar',
  department: 'Forestry',
  designation: 'Alumni Member',
  passingYear: '2018',
  batch: '2014',
  aboutMe: '',
  linkedinUrl: '',
  facebookUrl: '',
  twitterUrl: '',
  instagramUrl: '',
  avatar: null,
  education: [
    {
      id: 'edu-primary',
      degree: 'B.Sc. Forestry',
      passingYear: '2018',
      institute: 'College of Horticulture, Bharsar',
    },
  ],
  professional: {
    companyName: '',
    designation: '',
    officeAddress: '',
  },
  addressInfo: {
    country: 'India',
    state: 'Uttarakhand',
    city: 'Dehradun',
    pinCode: '',
    address: '',
  },
};

export default function AdminProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const adminActive = isUserAdmin(user);

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'edit'
  const [profile, setProfile] = useState(() => ({
    ...EMPTY_PROFILE,
    fullName: user?.name || '',
    personalEmail: user?.email || '',
    phoneNumber: user?.phone || user?.mobile || '',
    collegeName: user?.college || EMPTY_PROFILE.collegeName,
    avatar: user?.avatar || null,
  }));
  const [editForm, setEditForm] = useState(() => ({
    ...EMPTY_PROFILE,
    fullName: user?.name || '',
    personalEmail: user?.email || '',
    phoneNumber: user?.phone || user?.mobile || '',
    collegeName: user?.college || EMPTY_PROFILE.collegeName,
    avatar: user?.avatar || null,
  }));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const userKey = user?.id || user?.email || 'current';
      const cacheKey = `@vcsg_profile_extra_${userKey}`;

      // 1. Read locally cached extra details
      let cachedExtra = null;
      try {
        const storedStr = await AsyncStorage.getItem(cacheKey);
        if (storedStr) {
          cachedExtra = JSON.parse(storedStr);
        }
      } catch (e) {
        console.warn('Failed to read cached profile:', e);
      }

      // 2. Fetch live profile from /api/v1/auth/me
      let liveUser = null;
      let liveAlumni = null;
      try {
        const meRes = await authApi.me();
        if (meRes && meRes.success && meRes.data) {
          liveUser = meRes.data.user || meRes.data;
          liveAlumni = liveUser.alumni || {};
        }
      } catch (err) {
        console.warn('[Profile] authApi.me error:', err);
      }

      // 3. If admin, also query getAdminProfile
      let adminProfileData = null;
      if (adminActive) {
        try {
          const admRes = await adminDashboardApi.getAdminProfile();
          if (admRes && admRes.data) {
            adminProfileData = admRes.data;
          }
        } catch (e) {
          console.warn('[Profile] getAdminProfile error:', e);
        }
      }

      // 4. Construct unified dynamic profile
      const fullName = liveUser?.name || adminProfileData?.name || user?.name || '';
      const personalEmail = liveUser?.email || adminProfileData?.email || user?.email || '';
      const phoneNumber = liveUser?.mobile || adminProfileData?.mobile || user?.phone || user?.mobile || '';
      const nickName = liveUser?.nick_name || cachedExtra?.nickName || '';
      const bloodGroup = liveAlumni?.blood_group || cachedExtra?.bloodGroup || 'B+';
      const gender = liveAlumni?.gender || cachedExtra?.gender || 'male';

      const rawDob = liveAlumni?.date_of_birth;
      const birthDate = (rawDob && rawDob !== '0000-00-00')
        ? rawDob
        : (cachedExtra?.birthDate || '');

      const collegeName = liveAlumni?.college?.name || user?.college || cachedExtra?.collegeName || 'College of Horticulture, Bharsar';
      const aboutMe = liveAlumni?.about_me || cachedExtra?.aboutMe || '';
      const linkedinUrl = liveAlumni?.linkedin_url || cachedExtra?.linkedinUrl || '';
      const facebookUrl = liveAlumni?.facebook_url || cachedExtra?.facebookUrl || '';
      const twitterUrl = liveAlumni?.twitter_url || cachedExtra?.twitterUrl || '';
      const instagramUrl = liveAlumni?.instagram_url || cachedExtra?.instagramUrl || '';

      const liveAvatar = (typeof liveUser?.image === 'string' && liveUser.image.startsWith('http'))
        ? liveUser.image
        : (typeof liveUser?.avatar === 'string' && liveUser.avatar.startsWith('http'))
        ? liveUser.avatar
        : (typeof adminProfileData?.avatar === 'string' && adminProfileData.avatar.startsWith('http'))
        ? adminProfileData.avatar
        : user?.avatar || cachedExtra?.avatar || null;

      // Professional Info
      const professional = {
        companyName: liveAlumni?.company || cachedExtra?.professional?.companyName || '',
        designation: liveAlumni?.company_designation || cachedExtra?.professional?.designation || (adminActive ? 'System Administrator' : ''),
        officeAddress: liveAlumni?.company_address || cachedExtra?.professional?.officeAddress || '',
      };

      // Address Info
      const addressInfo = {
        country: cachedExtra?.addressInfo?.country || 'India',
        state: cachedExtra?.addressInfo?.state || 'Uttarakhand',
        city: cachedExtra?.addressInfo?.city || 'Dehradun',
        pinCode: liveAlumni?.zip || cachedExtra?.addressInfo?.pinCode || '',
        address: liveAlumni?.address || cachedExtra?.addressInfo?.address || '',
      };

      // Educational Info
      const primaryDegree = [liveAlumni?.course?.name, liveAlumni?.department?.name].filter(Boolean).join(' - ') || user?.degree || 'B.Sc. Forestry';
      const primaryPassingYear = liveAlumni?.passing_year?.name || user?.passingYear || '2018';
      const primaryInstitute = liveAlumni?.college?.name || user?.college || 'College of Horticulture, Bharsar';

      let education = [
        {
          id: 'edu-primary',
          degree: primaryDegree,
          passingYear: primaryPassingYear,
          institute: primaryInstitute,
        },
      ];

      if (Array.isArray(cachedExtra?.education) && cachedExtra.education.length > 0) {
        education = cachedExtra.education;
      }

      const mergedProfile = {
        fullName,
        nickName,
        personalEmail,
        phoneNumber,
        gender,
        bloodGroup,
        birthDate,
        collegeName,
        department: liveAlumni?.department?.name || user?.department || 'Forestry',
        designation: adminActive ? 'System Administrator' : (professional.designation || 'Alumni Member'),
        passingYear: primaryPassingYear,
        batch: liveAlumni?.batch?.name || user?.batch || '2014',
        aboutMe,
        linkedinUrl,
        facebookUrl,
        twitterUrl,
        instagramUrl,
        avatar: liveAvatar,
        professional,
        addressInfo,
        education,
      };

      setProfile(mergedProfile);
      setEditForm(JSON.parse(JSON.stringify(mergedProfile)));
    } catch (err) {
      console.warn('[Profile] Error constructing profile:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, adminActive]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadProfile();
  }, [loadProfile]);

  const [pickerModal, setPickerModal] = useState({
    visible: false,
    title: '',
    options: [],
    selected: '',
    onSelect: null,
  });

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      if (adminActive) {
        router.replace('/admin');
      } else {
        router.replace('/(tabs)/profile');
      }
    }
  };

  const handleTabChange = (tab) => {
    if (tab === 'edit') {
      setEditForm(JSON.parse(JSON.stringify(profile)));
    }
    setActiveTab(tab);
  };

  // Image Picker (Camera or Gallery)
  const handlePickAvatar = () => {
    Alert.alert(
      'Profile Photo',
      'Choose an option to update your profile photo',
      [
        {
          text: 'Take Photo',
          onPress: async () => {
            try {
              const { status } = await ImagePicker.requestCameraPermissionsAsync();
              if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
                return;
              }
              const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.85,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                setEditForm((prev) => ({ ...prev, avatar: result.assets[0].uri }));
              }
            } catch (err) {
              Alert.alert('Error', 'Unable to capture image from camera.');
            }
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: async () => {
            try {
              const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
              if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Gallery permission is required to select photos.');
                return;
              }
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.85,
              });
              if (!result.canceled && result.assets && result.assets.length > 0) {
                setEditForm((prev) => ({ ...prev, avatar: result.assets[0].uri }));
              }
            } catch (err) {
              Alert.alert('Error', 'Unable to pick image from gallery.');
            }
          },
        },
        ...(editForm.avatar
          ? [
              {
                text: 'Remove Photo',
                style: 'destructive',
                onPress: () => {
                  setEditForm((prev) => ({ ...prev, avatar: null }));
                },
              },
            ]
          : []),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  // Form Field Updaters
  const handleUpdateFormField = (field, value) => {
    setEditForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUpdateEducation = (index, field, value) => {
    setEditForm((prev) => {
      const updated = [...prev.education];
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
      return {
        ...prev,
        education: updated,
      };
    });
  };

  const handleAddEducation = () => {
    setEditForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: '',
          passingYear: '',
          institute: '',
        },
      ],
    }));
  };

  const handleRemoveEducation = (index) => {
    if (editForm.education.length <= 1) {
      Alert.alert('Notice', 'At least one education record is required.');
      return;
    }
    setEditForm((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const handleUpdateProfessional = (field, value) => {
    setEditForm((prev) => ({
      ...prev,
      professional: {
        ...prev.professional,
        [field]: value,
      },
    }));
  };

  const handleUpdateAddress = (field, value) => {
    setEditForm((prev) => ({
      ...prev,
      addressInfo: {
        ...prev.addressInfo,
        [field]: value,
      },
    }));
  };

  // Open Modal Picker
  const openPicker = (title, options, selected, onSelect) => {
    setPickerModal({
      visible: true,
      title,
      options,
      selected,
      onSelect,
    });
  };

  const handleSaveProfile = async () => {
    if (!editForm.fullName || !editForm.fullName.trim()) {
      Alert.alert('Validation Error', 'Full Name is required.');
      return;
    }
    if (!editForm.personalEmail || !editForm.personalEmail.trim()) {
      Alert.alert('Validation Error', 'Personal Email Address is required.');
      return;
    }

    try {
      setSaving(true);
      const userKey = user?.id || user?.email || 'current';
      const cacheKey = `@vcsg_profile_extra_${userKey}`;

      // 1. Save to backend via authApi.updateProfile
      const updatePayload = {
        name: editForm.fullName.trim(),
        nick_name: (editForm.nickName || '').trim(),
        mobile: (editForm.phoneNumber || '').trim(),
        blood_group: editForm.bloodGroup || 'B+',
        gender: (editForm.gender || 'male').toLowerCase(),
        company: (editForm.professional?.companyName || '').trim(),
        company_designation: (editForm.professional?.designation || '').trim(),
        company_address: (editForm.professional?.officeAddress || '').trim(),
        address: (editForm.addressInfo?.address || '').trim(),
        zip: (editForm.addressInfo?.pinCode || '').trim(),
        about_me: (editForm.aboutMe || '').trim(),
        linkedin_url: (editForm.linkedinUrl || '').trim(),
        facebook_url: (editForm.facebookUrl || '').trim(),
        twitter_url: (editForm.twitterUrl || '').trim(),
        instagram_url: (editForm.instagramUrl || '').trim(),
      };

      if (editForm.birthDate && editForm.birthDate.trim()) {
        updatePayload.date_of_birth = editForm.birthDate.trim();
      }

      if (editForm.avatar) {
        updatePayload.image = editForm.avatar;
      }

      await authApi.updateProfile(updatePayload);

      // 2. If Admin, also update admin profile endpoint
      if (adminActive) {
        try {
          await adminDashboardApi.updateAdminProfile({
            name: editForm.fullName.trim(),
            email: editForm.personalEmail.trim(),
            mobile: editForm.phoneNumber ? editForm.phoneNumber.trim() : '',
          });
        } catch (e) {
          console.warn('[Profile] adminDashboardApi update error:', e);
        }
      }

      // 3. Persist all fields (including extra education, address, social) to local AsyncStorage
      await AsyncStorage.setItem(cacheKey, JSON.stringify(editForm));

      // 4. Update AuthContext so changes reflect everywhere in the app
      updateUser({
        name: editForm.fullName.trim(),
        email: editForm.personalEmail.trim(),
        phone: editForm.phoneNumber ? editForm.phoneNumber.trim() : user?.phone,
        mobile: editForm.phoneNumber ? editForm.phoneNumber.trim() : user?.mobile,
        avatar: editForm.avatar || user?.avatar,
        college: editForm.collegeName || user?.college,
      });

      // 5. Update local screen state
      setProfile(JSON.parse(JSON.stringify(editForm)));
      setActiveTab('profile');

      Alert.alert('Success', 'Profile details updated successfully!');
    } catch (err) {
      console.warn('[Profile] Save error:', err);
      Alert.alert(
        'Error',
        err?.response?.data?.message || err?.message || 'Failed to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      {/* Modern Top Header */}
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
              {adminActive ? 'Admin Profile' : 'My Profile'}
            </Text>
            <Text style={styles.headerSub}>alumni.nccfdemo.com/profile</Text>
          </View>
          <View
            style={[
              styles.adminBadge,
              {
                backgroundColor: adminActive ? '#15803D' : '#0B3B82',
                borderColor: adminActive ? '#22C55E' : '#3B82F6',
              },
            ]}
          >
            <Ionicons
              name={adminActive ? 'shield-checkmark' : 'person-circle'}
              size={13}
              color="#FFFFFF"
            />
            <Text style={styles.adminBadgeText}>
              {adminActive ? 'ADMIN' : 'ALUMNI'}
            </Text>
          </View>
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
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />
          }
        >
          {/* Header Title */}
          <Text style={styles.pageTitle}>{adminActive ? 'Admin Profile' : 'My Profile'}</Text>

          {/* Tab Navigation */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'profile' && styles.tabItemActive]}
              onPress={() => handleTabChange('profile')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, activeTab === 'profile' && styles.tabTextActive]}>
                Profile View
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'edit' && styles.tabItemActive]}
              onPress={() => handleTabChange('edit')}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, activeTab === 'edit' && styles.tabTextActive]}>
                Edit Profile
              </Text>
            </TouchableOpacity>
          </View>

          {/* TAB 1: Profile View */}
          {activeTab === 'profile' && (
            <View style={styles.viewSection}>
              {/* Avatar Header Card */}
              <View style={styles.avatarHeaderCard}>
                <View style={styles.avatarCircle}>
                  {profile.avatar ? (
                    <Image source={{ uri: profile.avatar }} style={styles.avatarImg} />
                  ) : (
                    <View
                      style={[
                        styles.avatarImg,
                        styles.avatarFallback,
                        { backgroundColor: getAvatarColor(profile.fullName) },
                      ]}
                    >
                      <Text style={styles.avatarFallbackText}>
                        {getInitials(profile.fullName)}
                      </Text>
                    </View>
                  )}
                </View>
                <View style={styles.avatarInfo}>
                  <Text style={styles.avatarName}>
                    {profile.fullName || (adminActive ? 'Administrator' : 'Alumni Member')}
                  </Text>
                  <Text style={styles.avatarRole}>
                    {adminActive
                      ? (profile.designation || 'System Administrator')
                      : (profile.professional?.designation || profile.department || 'Alumni Member')}
                  </Text>
                  <View
                    style={[
                      styles.roleTagPill,
                      { backgroundColor: adminActive ? '#DCFCE7' : '#EFF6FF' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleTagPillText,
                        { color: adminActive ? '#15803D' : '#1D4ED8' },
                      ]}
                    >
                      {adminActive
                        ? 'Administrator Directorate'
                        : `Batch ${profile.batch || '2014'} • Passing ${profile.passingYear || '2018'}`}
                    </Text>
                  </View>
                </View>
              </View>

              {/* 1. Personal Info */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Personal Info</Text>
                </View>
                <View style={styles.cardDivider} />
                <View style={styles.bioList}>
                  <BioRow label="Full Name" value={profile.fullName} />
                  <BioRow label="Nick Name" value={profile.nickName} />
                  <BioRow label="Blood Group" value={profile.bloodGroup} />
                  <BioRow label="Birth Date" value={profile.birthDate} />
                  <BioRow label="College Name" value={profile.collegeName} />
                  <BioRow label="About Me" value={profile.aboutMe} />
                </View>
              </View>

              {/* 2. Contact Info */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Contact Info</Text>
                </View>
                <View style={styles.cardDivider} />
                <View style={styles.bioList}>
                  <BioRow label="Phone Number" value={profile.phoneNumber} />
                  <BioRow label="Personal Email" value={profile.personalEmail} isEmail />
                  <BioRow label="LinkedIn" value={profile.linkedinUrl} />
                  <BioRow label="Facebook" value={profile.facebookUrl} />
                  <BioRow label="Twitter" value={profile.twitterUrl} />
                  <BioRow label="Instagram" value={profile.instagramUrl} />
                </View>
              </View>

              {/* 3. Educational Info */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Educational Info</Text>
                </View>
                <View style={styles.cardDivider} />
                {profile.education && profile.education.length > 0 ? (
                  profile.education.map((edu, idx) => (
                    <View key={edu.id || idx} style={styles.eduBlock}>
                      <View style={styles.degreeBadge}>
                        <Ionicons name="school-outline" size={15} color="#0B3B82" />
                        <Text style={styles.degreeTitle}>{edu.degree || 'Degree'}</Text>
                      </View>
                      <View style={styles.eduSubRows}>
                        <View style={styles.eduSubRow}>
                          <Text style={styles.eduLabel}>Institute :</Text>
                          <Text style={styles.eduValue}>{edu.institute || '-'}</Text>
                        </View>
                        <View style={styles.eduSubRow}>
                          <Text style={styles.eduLabel}>Passing Year :</Text>
                          <Text style={styles.eduValue}>{edu.passingYear || '-'}</Text>
                        </View>
                      </View>
                      {idx < profile.education.length - 1 && <View style={styles.innerDivider} />}
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyCardText}>No educational details added yet.</Text>
                )}
              </View>

              {/* 4. Professional Info */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Professional Info</Text>
                </View>
                <View style={styles.cardDivider} />
                <View style={styles.bioList}>
                  <BioRow label="Company Name" value={profile.professional?.companyName} />
                  <BioRow label="Designation" value={profile.professional?.designation} />
                  <BioRow label="Office Address" value={profile.professional?.officeAddress} />
                </View>
              </View>

              {/* 5. Corresponding Address */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Corresponding Address</Text>
                </View>
                <View style={styles.cardDivider} />
                <View style={styles.bioList}>
                  <BioRow label="Country" value={profile.addressInfo?.country} />
                  <BioRow label="State" value={profile.addressInfo?.state} />
                  <BioRow label="City" value={profile.addressInfo?.city} />
                  <BioRow label="Pin Code" value={profile.addressInfo?.pinCode} />
                  <BioRow label="Address" value={profile.addressInfo?.address} />
                </View>
              </View>

              {/* Edit Profile CTA */}
              <TouchableOpacity
                style={styles.editCtaBtn}
                onPress={() => handleTabChange('edit')}
                activeOpacity={0.85}
              >
                <Ionicons name="create-outline" size={18} color="#FFFFFF" />
                <Text style={styles.editCtaBtnText}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* TAB 2: Edit Profile */}
          {activeTab === 'edit' && (
            <View style={styles.viewSection}>
              {/* 1. Personal Info */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Personal Info</Text>
                <View style={styles.cardDivider} />

                {/* Avatar Picker */}
                <View style={styles.avatarEditContainer}>
                  <TouchableOpacity
                    style={styles.avatarCircleLarge}
                    onPress={handlePickAvatar}
                    activeOpacity={0.85}
                  >
                    {editForm.avatar ? (
                      <Image source={{ uri: editForm.avatar }} style={styles.avatarImgLarge} />
                    ) : (
                      <View
                        style={[
                          styles.avatarImgLarge,
                          styles.avatarFallback,
                          { backgroundColor: getAvatarColor(editForm.fullName) },
                        ]}
                      >
                        <Text style={[styles.avatarFallbackText, { fontSize: 28 }]}>
                          {getInitials(editForm.fullName)}
                        </Text>
                      </View>
                    )}

                    <View style={styles.purpleEditBadge}>
                      <Ionicons name="camera" size={16} color="#FFFFFF" />
                    </View>
                  </TouchableOpacity>
                  <Text style={styles.photoHintText}>Tap photo to take new picture or pick from gallery</Text>
                </View>

                <InputField
                  label="Full Name *"
                  value={editForm.fullName}
                  onChangeText={(val) => handleUpdateFormField('fullName', val)}
                  placeholder="Your Full Name"
                />

                <InputField
                  label="Nick Name"
                  value={editForm.nickName}
                  onChangeText={(val) => handleUpdateFormField('nickName', val)}
                  placeholder="Your Nick Name"
                />

                <View style={styles.twoColumnRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>Blood Group</Text>
                    <TouchableOpacity
                      style={styles.dropdownBtn}
                      onPress={() =>
                        openPicker(
                          'Select Blood Group',
                          BLOOD_GROUPS,
                          editForm.bloodGroup,
                          (selected) => handleUpdateFormField('bloodGroup', selected)
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dropdownBtnText,
                          !editForm.bloodGroup && styles.dropdownPlaceholder,
                        ]}
                      >
                        {editForm.bloodGroup || 'Select Blood Group'}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color="#64748B" />
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>Birth Date</Text>
                    <View style={styles.dateInputWrapper}>
                      <TextInput
                        style={styles.dateInput}
                        value={editForm.birthDate}
                        onChangeText={(val) => handleUpdateFormField('birthDate', val)}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#94A3B8"
                      />
                      <Ionicons name="calendar-outline" size={18} color="#64748B" style={styles.dateIcon} />
                    </View>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.inputLabel}>College Name</Text>
                  <TouchableOpacity
                    style={styles.dropdownBtn}
                    onPress={() =>
                      openPicker(
                        'Select College Name',
                        COLLEGES_LIST,
                        editForm.collegeName,
                        (selected) => handleUpdateFormField('collegeName', selected)
                      )
                    }
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.dropdownBtnText,
                        !editForm.collegeName && styles.dropdownPlaceholder,
                      ]}
                      numberOfLines={1}
                    >
                      {editForm.collegeName || 'Select College'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <InputField
                  label="About Me"
                  value={editForm.aboutMe}
                  onChangeText={(val) => handleUpdateFormField('aboutMe', val)}
                  placeholder="Write a brief intro about yourself..."
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* 2. Contact Info */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Contact Info</Text>
                <View style={styles.cardDivider} />

                <InputField
                  label="Phone Number"
                  value={editForm.phoneNumber}
                  onChangeText={(val) => handleUpdateFormField('phoneNumber', val)}
                  placeholder="e.g. (+91) 9876543210"
                  keyboardType="phone-pad"
                />

                <InputField
                  label="Personal Email Address *"
                  value={editForm.personalEmail}
                  onChangeText={(val) => handleUpdateFormField('personalEmail', val)}
                  placeholder="your.email@example.com"
                  keyboardType="email-address"
                />

                <InputField
                  label="LinkedIn Url"
                  value={editForm.linkedinUrl}
                  onChangeText={(val) => handleUpdateFormField('linkedinUrl', val)}
                  placeholder="https://linkedin.com/in/username"
                />

                <InputField
                  label="Facebook Url"
                  value={editForm.facebookUrl}
                  onChangeText={(val) => handleUpdateFormField('facebookUrl', val)}
                  placeholder="https://facebook.com/username"
                />

                <InputField
                  label="Twitter Url"
                  value={editForm.twitterUrl}
                  onChangeText={(val) => handleUpdateFormField('twitterUrl', val)}
                  placeholder="https://twitter.com/username"
                />

                <InputField
                  label="Instagram Url"
                  value={editForm.instagramUrl}
                  onChangeText={(val) => handleUpdateFormField('instagramUrl', val)}
                  placeholder="https://instagram.com/username"
                />
              </View>

              {/* 3. Educational Info */}
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>Educational Info</Text>
                  <TouchableOpacity
                    style={styles.addMoreBtn}
                    onPress={handleAddEducation}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.addMoreBtnText}>+ Add More</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.cardDivider} />

                {editForm.education.map((edu, idx) => (
                  <View key={edu.id || idx} style={styles.eduEditCard}>
                    <View style={styles.eduEditHeaderRow}>
                      <Text style={styles.eduNumTag}>Degree {idx + 1}</Text>
                      {editForm.education.length > 1 && (
                        <TouchableOpacity
                          onPress={() => handleRemoveEducation(idx)}
                          style={styles.deleteEduBtn}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Text style={styles.deleteEduText}>Delete</Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    <View style={styles.twoColumnRow}>
                      <View style={{ flex: 1 }}>
                        <InputField
                          label="Degree"
                          value={edu.degree}
                          onChangeText={(val) => handleUpdateEducation(idx, 'degree', val)}
                          placeholder="e.g. B.Sc. Forestry"
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <InputField
                          label="Passing Year"
                          value={edu.passingYear}
                          onChangeText={(val) => handleUpdateEducation(idx, 'passingYear', val)}
                          placeholder="e.g. 2018"
                          keyboardType="numeric"
                        />
                      </View>
                    </View>

                    <InputField
                      label="Institute"
                      value={edu.institute}
                      onChangeText={(val) => handleUpdateEducation(idx, 'institute', val)}
                      placeholder="e.g. College of Horticulture, Bharsar"
                    />
                  </View>
                ))}
              </View>

              {/* 4. Professional Info */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Professional Info</Text>
                <View style={styles.cardDivider} />

                <InputField
                  label="Company Name"
                  value={editForm.professional?.companyName}
                  onChangeText={(val) => handleUpdateProfessional('companyName', val)}
                  placeholder="Your Current Company"
                />

                <InputField
                  label="Designation"
                  value={editForm.professional?.designation}
                  onChangeText={(val) => handleUpdateProfessional('designation', val)}
                  placeholder="Your Current Designation"
                />

                <InputField
                  label="Office Address"
                  value={editForm.professional?.officeAddress}
                  onChangeText={(val) => handleUpdateProfessional('officeAddress', val)}
                  placeholder="Your Office Address"
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* 5. Corresponding Address */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Corresponding Address</Text>
                <View style={styles.cardDivider} />

                <View style={styles.twoColumnRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>Country</Text>
                    <TouchableOpacity
                      style={styles.dropdownBtn}
                      onPress={() =>
                        openPicker(
                          'Select Country',
                          COUNTRIES_LIST,
                          editForm.addressInfo?.country,
                          (selected) => handleUpdateAddress('country', selected)
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dropdownBtnText,
                          !editForm.addressInfo?.country && styles.dropdownPlaceholder,
                        ]}
                        numberOfLines={1}
                      >
                        {editForm.addressInfo?.country || 'Select Country'}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color="#64748B" />
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>State</Text>
                    <TouchableOpacity
                      style={styles.dropdownBtn}
                      onPress={() =>
                        openPicker(
                          'Select State',
                          INDIAN_STATES,
                          editForm.addressInfo?.state,
                          (selected) => handleUpdateAddress('state', selected)
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dropdownBtnText,
                          !editForm.addressInfo?.state && styles.dropdownPlaceholder,
                        ]}
                        numberOfLines={1}
                      >
                        {editForm.addressInfo?.state || 'Select State'}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color="#64748B" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.twoColumnRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inputLabel}>City</Text>
                    <TouchableOpacity
                      style={styles.dropdownBtn}
                      onPress={() =>
                        openPicker(
                          'Select City',
                          CITIES_LIST,
                          editForm.addressInfo?.city,
                          (selected) => handleUpdateAddress('city', selected)
                        )
                      }
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dropdownBtnText,
                          !editForm.addressInfo?.city && styles.dropdownPlaceholder,
                        ]}
                        numberOfLines={1}
                      >
                        {editForm.addressInfo?.city || 'Select City'}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color="#64748B" />
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1 }}>
                    <InputField
                      label="Pin Code"
                      value={editForm.addressInfo?.pinCode}
                      onChangeText={(val) => handleUpdateAddress('pinCode', val)}
                      placeholder="e.g. 248001"
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <InputField
                  label="Address"
                  value={editForm.addressInfo?.address}
                  onChangeText={(val) => handleUpdateAddress('address', val)}
                  placeholder="Street / Locality Address"
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={[styles.saveChangesBtn, saving && { opacity: 0.7 }]}
                onPress={handleSaveProfile}
                activeOpacity={0.85}
                disabled={saving}
              >
                {saving ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.saveChangesBtnText}>Saving Changes...</Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.saveChangesBtnText}>Save Changes</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal Picker */}
      <Modal
        visible={pickerModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerModal((p) => ({ ...p, visible: false }))}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPickerModal((p) => ({ ...p, visible: false }))}
        >
          <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{pickerModal.title}</Text>
              <TouchableOpacity
                onPress={() => setPickerModal((p) => ({ ...p, visible: false }))}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={pickerModal.options}
              keyExtractor={(item) => String(item)}
              renderItem={({ item }) => {
                const isSelected = item === pickerModal.selected;
                return (
                  <TouchableOpacity
                    style={[styles.pickerItem, isSelected && styles.pickerItemSelected]}
                    onPress={() => {
                      if (pickerModal.onSelect) pickerModal.onSelect(item);
                      setPickerModal((p) => ({ ...p, visible: false }));
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.pickerItemText, isSelected && styles.pickerItemTextSelected]}>
                      {item}
                    </Text>
                    {isSelected && <Ionicons name="checkmark" size={18} color="#0B3B82" />}
                  </TouchableOpacity>
                );
              }}
              style={{ maxHeight: 340 }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// Subcomponent: Bio Row
function BioRow({ label, value, isEmail }) {
  const displayVal = value && String(value).trim() !== '' ? value : '-';
  return (
    <View style={styles.bioRow}>
      <Text style={styles.bioLabel}>{label} :</Text>
      <Text
        style={[
          styles.bioValue,
          displayVal === '-' && styles.bioValueEmpty,
          isEmail && displayVal !== '-' && styles.bioValueEmail,
        ]}
      >
        {displayVal}
      </Text>
    </View>
  );
}

// Subcomponent: Input Field
function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
}) {
  return (
    <View style={styles.formGroup}>
      {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
      <TextInput
        style={[
          styles.textInput,
          multiline && { minHeight: 78, textAlignVertical: 'top', paddingTop: 10 },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
      />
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
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  adminBadgeText: {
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
    paddingTop: 18,
    paddingBottom: 32,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1.5,
    borderBottomColor: '#E2E8F0',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tabItem: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: '#0B3B82',
    backgroundColor: '#F0F7FF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  viewSection: {
    gap: 14,
  },
  avatarHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 34,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  avatarInfo: {
    flex: 1,
  },
  avatarName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  avatarRole: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  roleTagPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 6,
  },
  roleTagPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: {
    marginBottom: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginTop: 8,
    marginBottom: 14,
  },
  bioList: {
    gap: 10,
  },
  bioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 3,
  },
  bioLabel: {
    width: 140,
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  bioValue: {
    flex: 1,
    fontSize: 13,
    color: '#1E293B',
    fontWeight: '500',
  },
  bioValueEmpty: {
    color: '#94A3B8',
  },
  bioValueEmail: {
    color: '#0284C7',
  },
  eduBlock: {
    marginBottom: 12,
  },
  degreeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  degreeTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B3B82',
  },
  eduSubRows: {
    paddingLeft: 22,
    gap: 4,
  },
  eduSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eduLabel: {
    width: 110,
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  eduValue: {
    fontSize: 13,
    color: '#1E293B',
    fontWeight: '600',
  },
  innerDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  emptyCardText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  editCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: 8,
    gap: 8,
    marginTop: 4,
  },
  editCtaBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  avatarEditContainer: {
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  avatarCircleLarge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#CBD5E1',
    position: 'relative',
    overflow: 'visible',
  },
  avatarImgLarge: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
    overflow: 'hidden',
  },
  purpleEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 3,
  },
  photoHintText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 6,
  },
  formGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 5,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#0F172A',
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  dropdownBtnText: {
    fontSize: 13.5,
    color: '#0F172A',
    flex: 1,
  },
  dropdownPlaceholder: {
    color: '#94A3B8',
  },
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
  },
  dateInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#0F172A',
  },
  dateIcon: {
    marginLeft: 6,
  },
  addMoreBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  addMoreBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
  },
  eduEditCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  eduEditHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  eduNumTag: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
  },
  deleteEduBtn: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  deleteEduText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#DC2626',
  },
  saveChangesBtn: {
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#0B3B82',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  saveChangesBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Modal Picker Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 28,
    maxHeight: '65%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalCloseBtn: {
    padding: 4,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  pickerItemSelected: {
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  pickerItemText: {
    fontSize: 14,
    color: '#334155',
  },
  pickerItemTextSelected: {
    color: '#0B3B82',
    fontWeight: '700',
  },
});
