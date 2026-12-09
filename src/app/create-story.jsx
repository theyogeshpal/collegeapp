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
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { feedApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CreateStoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, underline: false });

  // Pick cover image from gallery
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

  // Quick formatting toolbar actions
  const applyFormat = (type) => {
    if (type === 'bold') {
      setActiveFormat((prev) => ({ ...prev, bold: !prev.bold }));
      setDescription((prev) => prev + (prev.endsWith(' ') || !prev ? '**Bold text** ' : ' **Bold text** '));
    } else if (type === 'italic') {
      setActiveFormat((prev) => ({ ...prev, italic: !prev.italic }));
      setDescription((prev) => prev + (prev.endsWith(' ') || !prev ? '*Italic text* ' : ' *Italic text* '));
    } else if (type === 'underline') {
      setActiveFormat((prev) => ({ ...prev, underline: !prev.underline }));
      setDescription((prev) => prev + (prev.endsWith(' ') || !prev ? '<u>Underlined</u> ' : ' <u>Underlined</u> '));
    } else if (type === 'bullet') {
      setDescription((prev) => (prev ? `${prev}\n• ` : '• '));
    } else if (type === 'number') {
      setDescription((prev) => (prev ? `${prev}\n1. ` : '1. '));
    } else if (type === 'heading') {
      setDescription((prev) => (prev ? `${prev}\n### Heading\n` : '### Heading\n'));
    }
  };

  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter a title for your story.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Required Field', 'Please write the description before publishing.');
      return;
    }

    setIsSubmitting(true);
    try {
      await feedApi.createStory({
        title: title.trim(),
        body: description.trim(),
        thumbnail: coverImage || null,
      });

      Alert.alert(
        'Story Submitted!',
        `"${title}" has been submitted successfully and is now saved in your stories list.`,
        [
          {
            text: 'View My Stories',
            onPress: () => router.push('/my-stories'),
          },
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err) {
      console.warn('Failed to submit story:', err);
      Alert.alert('Submission Error', 'Failed to publish story. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      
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
          <Text style={styles.topBarSubtitle}>ALUMNI STORIES PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/my-stories')}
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
        
        <View style={styles.pageHeaderRow}>
          <Text style={styles.pageTitle}>Add Story</Text>
          <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/stories/create</Text>
        </View>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              Title <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Title"
              placeholderTextColor="#94A3B8"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              Description <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>

            
            <View style={styles.toolbarBox}>
              <TouchableOpacity
                style={[styles.toolBtn, activeFormat.bold && styles.toolBtnActive]}
                onPress={() => applyFormat('bold')}
                activeOpacity={0.7}
              >
                <Text style={[styles.toolBtnText, { fontWeight: '900' }]}>B</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.toolBtn, activeFormat.italic && styles.toolBtnActive]}
                onPress={() => applyFormat('italic')}
                activeOpacity={0.7}
              >
                <Text style={[styles.toolBtnText, { fontStyle: 'italic', fontWeight: '700' }]}>I</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.toolBtn, activeFormat.underline && styles.toolBtnActive]}
                onPress={() => applyFormat('underline')}
                activeOpacity={0.7}
              >
                <Text style={[styles.toolBtnText, { textDecorationLine: 'underline', fontWeight: '700' }]}>U</Text>
              </TouchableOpacity>

              <View style={styles.toolDivider} />

              <TouchableOpacity
                style={styles.toolBtn}
                onPress={() => applyFormat('bullet')}
                activeOpacity={0.7}
              >
                <Ionicons name="list" size={16} color="#334155" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolBtn}
                onPress={() => applyFormat('number')}
                activeOpacity={0.7}
              >
                <Ionicons name="reorder-four" size={16} color="#334155" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolBtn}
                onPress={() => applyFormat('heading')}
                activeOpacity={0.7}
              >
                <Ionicons name="text-outline" size={16} color="#334155" />
                <Ionicons name="chevron-down" size={11} color="#64748B" style={{ marginLeft: 2 }} />
              </TouchableOpacity>
            </View>

            
            <TextInput
              style={styles.textArea}
              placeholder="Write description..."
              placeholderTextColor="#94A3B8"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              Upload Image (jpg,jpeg,png) <Text style={{ color: '#EF4444' }}>*</Text>
            </Text>

            {coverImage ? (
              <View style={styles.previewContainer}>
                <Image source={{ uri: coverImage }} style={styles.previewImage} resizeMode="cover" />
                <View style={styles.previewActions}>
                  <TouchableOpacity
                    style={styles.previewActionBtn}
                    onPress={handlePickCoverImage}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="camera-reverse" size={16} color="#0B3B82" />
                    <Text style={styles.previewActionText}>Change Photo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.previewActionBtn, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}
                    onPress={() => setCoverImage(null)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="trash-outline" size={16} color="#DC2626" />
                    <Text style={[styles.previewActionText, { color: '#DC2626' }]}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.uploadDashedBox}
                onPress={handlePickCoverImage}
                activeOpacity={0.8}
              >
                <View style={styles.cloudIconCircle}>
                  <Ionicons name="cloud-upload" size={34} color="#64748B" />
                </View>
                <Text style={styles.uploadTitle}>Drag & drop files here</Text>
                <Text style={styles.uploadSubtitle}>or tap to browse image (jpg, jpeg, png)</Text>
              </TouchableOpacity>
            )}
          </View>

          
          <View style={styles.actionBtnRow}>
            <TouchableOpacity
              style={styles.publishBtn}
              onPress={handlePublish}
              activeOpacity={0.85}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.publishBtnText}>Publish Now</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.25)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    marginLeft: 12,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C89933',
    letterSpacing: 0.8,
  },
  topBarHomeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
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
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  formGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  toolbarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  toolBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    marginRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  toolBtnActive: {
    backgroundColor: '#E2E8F0',
  },
  toolBtnText: {
    fontSize: 14,
    color: '#1E293B',
  },
  toolDivider: {
    width: 1,
    height: 18,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 6,
  },
  textArea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#CBD5E1',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
    minHeight: 180,
  },
  uploadDashedBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cloudIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  previewContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  previewImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#E2E8F0',
  },
  previewActions: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'flex-end',
    gap: 8,
  },
  previewActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  previewActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
    marginLeft: 4,
  },
  actionBtnRow: {
    marginTop: 10,
  },
  publishBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
    minWidth: 150,
  },
  publishBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
