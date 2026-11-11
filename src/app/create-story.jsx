import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const STORY_CATEGORIES = [
  'Campus Retrospective',
  'Campus Life',
  'Career Milestone',
  'Research & Agro-Tech',
  'Philanthropy & Giving',
  'General',
];

export default function CreateStoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Campus Retrospective');
  const [authorName, setAuthorName] = useState(user?.name || 'Administrator Alumni');
  const [batch, setBatch] = useState(user?.batch || 'Administration');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePickCoverImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Gallery permission is needed to select story cover photos.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setCoverImage(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Error', 'Could not open image picker: ' + (err.message || ''));
    }
  };

  const handlePublish = () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter a title for your story.');
      return;
    }
    if (!content.trim()) {
      Alert.alert('Required Field', 'Please write the story content before publishing.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Story Published!',
        `"${title}" has been submitted successfully and is now live on the alumni portal.`,
        [
          {
            text: 'View My Stories',
            onPress: () => router.push('/my-stories'),
          },
          {
            text: 'Done',
            onPress: () => router.back(),
          },
        ]
      );
    }, 600);
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      {/* Top App Bar */}
      <View style={[styles.topBar, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>CREATE ALUMNI STORY</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/all-stories')}
          activeOpacity={0.7}
        >
          <Ionicons name="book-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 50 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.pageHeaderRow}>
          <Text style={styles.pageTitle}>Create Story</Text>
          <Text style={styles.pageSubtitle}>alumni.vcsguuhf.ac.in/story/create</Text>
        </View>

        {/* Main Card */}
        <View style={styles.cardContainer}>
          {/* Story Title */}
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              Story Title <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Lane of Memories, Hori-Night..."
              placeholderTextColor="#94A3B8"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Category Dropdown */}
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              Category <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}
              activeOpacity={0.8}
            >
              <Text style={styles.dropdownBtnText}>{category}</Text>
              <Ionicons
                name={showCategoryDropdown ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#64748B"
              />
            </TouchableOpacity>

            {showCategoryDropdown && (
              <View style={styles.dropdownMenu}>
                {STORY_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.dropdownMenuItem,
                      category === cat && styles.dropdownMenuItemActive,
                    ]}
                    onPress={() => {
                      setCategory(cat);
                      setShowCategoryDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownMenuText,
                        category === cat && styles.dropdownMenuTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Author Name & Batch Grid */}
          <View style={styles.gridRow}>
            <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.inputLabel}>Author Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Author Name"
                placeholderTextColor="#94A3B8"
                value={authorName}
                onChangeText={setAuthorName}
              />
            </View>

            <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.inputLabel}>Batch / Dept</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Batch of 2014"
                placeholderTextColor="#94A3B8"
                value={batch}
                onChangeText={setBatch}
              />
            </View>
          </View>

          {/* Subtitle / Tagline */}
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>Subtitle / Short Tagline</Text>
            <TextInput
              style={styles.textInput}
              placeholder="A brief one-line description of the story"
              placeholderTextColor="#94A3B8"
              value={subtitle}
              onChangeText={setSubtitle}
            />
          </View>

          {/* Cover Image Upload Box */}
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>Cover Photo (Optional)</Text>
            {coverImage ? (
              <View style={styles.coverPreviewWrapper}>
                <Image source={{ uri: coverImage }} style={styles.coverImagePreview} resizeMode="cover" />
                <TouchableOpacity
                  style={styles.removeImageBtn}
                  onPress={() => setCoverImage(null)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="close" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.uploadDottedBox}
                onPress={handlePickCoverImage}
                activeOpacity={0.7}
              >
                <View style={styles.uploadIconCircle}>
                  <Ionicons name="cloud-upload-outline" size={26} color="#0B3B82" />
                </View>
                <Text style={styles.uploadBoxTitle}>Upload Cover Image</Text>
                <Text style={styles.uploadBoxSubtitle}>Tap to select from gallery (PNG, JPG, JPEG)</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Story Content / Description */}
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              Story Content <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>
            <TextInput
              style={styles.contentTextArea}
              placeholder="Share your campus memories, professional milestones, or inspiring stories with the VCSG UUHF alumni family..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={8}
              value={content}
              onChangeText={setContent}
            />
          </View>

          {/* Publish Button */}
          <TouchableOpacity
            style={styles.publishBtn}
            onPress={handlePublish}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.publishBtnText}>
              {isSubmitting ? 'Publishing...' : 'Publish Story'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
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
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C89933',
    letterSpacing: 1,
    marginTop: 2,
  },
  topBarHomeBtn: {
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
    padding: 16,
  },
  pageHeaderRow: {
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  pageSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  formGroup: {
    marginBottom: 16,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#0F172A',
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  dropdownBtnText: {
    fontSize: 13.5,
    color: '#0F172A',
    fontWeight: '600',
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginTop: 6,
    overflow: 'hidden',
    elevation: 4,
  },
  dropdownMenuItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownMenuText: {
    fontSize: 13,
    color: '#334155',
  },
  dropdownMenuTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  uploadDottedBox: {
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  uploadIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  uploadBoxTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  uploadBoxSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  coverPreviewWrapper: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  coverImagePreview: {
    width: '100%',
    height: 180,
    backgroundColor: '#F1F5F9',
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentTextArea: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 12,
    fontSize: 13.5,
    color: '#0F172A',
    minHeight: 140,
    textAlignVertical: 'top',
  },
  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 8,
  },
  publishBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
