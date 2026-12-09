import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { eventsApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORY_ID_MAP = {
  'All': 4,
  'Reunions': 5,
  'Webinors': 6,
  'Games': 7,
  'Alumni Meet': 4,
  'Webinar & Academic Keynote': 6,
  'Cultural & Sports Gathering': 7,
  'Career & Placement Fair': 4,
  'Training & Forestry Workshop': 6,
};

const CATEGORIES = [
  'All',
  'Games',
  'Webinors',
  'Reunions',
  'Alumni Meet',
  'Webinar & Academic Keynote',
  'Cultural & Sports Gathering',
  'Career & Placement Fair',
  'Training & Forestry Workshop',
];

const EVENT_TYPES = ['Free', 'Paid (Registration Fee)'];

export default function CreateEventScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  // Form State
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-11-09 10:00');
  const [category, setCategory] = useState('All');
  const [eventType, setEventType] = useState('Free');
  const [totalSeats, setTotalSeats] = useState('300');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  // Dropdown Modals
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);

  // Upload States
  const [eventBannerUri, setEventBannerUri] = useState(null);
  const [ticketBannerUri, setTicketBannerUri] = useState(null);
  const [attachedFileName, setAttachedFileName] = useState('');

  const handlePickEventBanner = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        setEventBannerUri(res.assets[0].uri);
      }
    } catch {
      Alert.alert('Gallery', 'Could not open photo gallery.');
    }
  };

  const handlePickTicketBanner = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        setTicketBannerUri(res.assets[0].uri);
      }
    } catch {
      Alert.alert('Gallery', 'Could not open photo gallery.');
    }
  };

  const handlePickDocument = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        setAttachedFileName(res.assets[0].name || 'Document Attached');
      }
    } catch {
      Alert.alert('File Manager', 'Could not select document.');
    }
  };

  const [submitting, setSubmitting] = useState(false);

  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter Event Title.');
      return;
    }
    if (!date.trim()) {
      Alert.alert('Required Field', 'Please specify Date & Time.');
      return;
    }
    if (!location.trim()) {
      Alert.alert('Required Field', 'Please provide event venue or online link.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Required Field', 'Please provide an event description.');
      return;
    }

    setSubmitting(true);
    try {
      const trimmed = date.trim();
      let formattedDate = '2026-11-20 10:00:00';
      if (trimmed.includes(' ')) {
        const [d, t] = trimmed.split(' ');
        const timeFormatted = t.includes(':')
          ? (t.split(':').length === 2 ? `${t}:00` : t)
          : '10:00:00';
        formattedDate = `${d} ${timeFormatted}`;
      } else if (trimmed.includes('T')) {
        const [d, t] = trimmed.split('T');
        const timeFormatted = t.includes(':')
          ? (t.split(':').length === 2 ? `${t}:00` : t)
          : '10:00:00';
        formattedDate = `${d} ${timeFormatted}`;
      } else if (trimmed) {
        formattedDate = `${trimmed} 10:00:00`;
      }

      const categoryId = CATEGORY_ID_MAP[category] || 4;
      const isPaid = eventType.includes('Paid');

      const payload = {
        title: title.trim(),
        description: description.trim(),
        date: formattedDate,
        location: location.trim(),
        event_category_id: categoryId,
        category_id: categoryId,
        type: isPaid ? 2 : 1,
        number_of_ticket: parseInt(totalSeats, 10) || 100,
        price: isPaid ? 500 : 0,
        thumbnail: 0,
      };

      const res = await eventsApi.createEvent(payload);
      if (res && res.success === false) {
        const errMsg = res.message || (res.errors ? Object.values(res.errors).flat().join('\n') : 'Server rejected event creation');
        throw new Error(errMsg);
      }

      // Also persist to local cache for instant zero-latency appearance in My Events
      const newEventObj = {
        id: res?.data?.id || Date.now(),
        title: title.trim(),
        category: category,
        type: isPaid ? 'Paid' : 'Free',
        dateTime: formattedDate,
        location: location.trim(),
        status: 'Pending',
        isMyCreation: true,
      };

      try {
        const stored = await AsyncStorage.getItem('@vcsg_my_events');
        const list = stored ? JSON.parse(stored) : [];
        list.unshift(newEventObj);
        await AsyncStorage.setItem('@vcsg_my_events', JSON.stringify(list));
      } catch (storageErr) {
        console.warn('AsyncStorage cache error:', storageErr);
      }

      Alert.alert(
        'Event Published Successfully!',
        `"${title}" has been created and submitted to the VCSG UUHF Central Alumni Registry.\n\nOrganized by: ${user?.name || 'Verified Alumni'}\nVenue: ${location}\nSeats: ${totalSeats}`,
        [
          {
            text: 'View My Events',
            onPress: () => router.replace('/my-events'),
          },
        ]
      );
    } catch (err) {
      console.warn('Failed to publish event:', err);
      Alert.alert('Submission Error', err?.message || 'Could not create event. Please verify your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#071D3F" />
        </TouchableOpacity>
        <Text style={styles.navBarTitle}>Create Event</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formCard}>
          <Text style={styles.formMainHeading}>Create Event</Text>
          <Text style={styles.formSubtitle}>
            Publish and schedule an official alumni gathering or reunion for VCSG UUHF scholars.
          </Text>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Event Title <Text style={styles.reqStar}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Title"
              placeholderTextColor="#94A3B8"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Date <Text style={styles.reqStar}>*</Text>
            </Text>
            <View style={styles.dateInputWrap}>
              <TextInput
                style={styles.dateTextInput}
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD HH:MM"
                placeholderTextColor="#94A3B8"
              />
              <TouchableOpacity
                style={styles.calendarIconBtn}
                activeOpacity={0.7}
                onPress={() => Alert.alert('Event Date', `Selected Date & Time: ${date}`)}
              >
                <Ionicons name="calendar-outline" size={18} color="#0B3B82" />
              </TouchableOpacity>
            </View>
          </View>

          
          <View style={styles.rowTwoCol}>
            
            <View style={styles.colHalf}>
              <Text style={styles.inputLabel}>
                Event Category <Text style={styles.reqStar}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                activeOpacity={0.8}
                onPress={() => setShowCategoryPicker(!showCategoryPicker)}
              >
                <Text style={styles.dropdownText} numberOfLines={1}>
                  {category}
                </Text>
                <Ionicons name="chevron-down" size={16} color="#64748B" />
              </TouchableOpacity>

              {showCategoryPicker && (
                <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.dropdownMenuItem,
                        category === cat && styles.dropdownMenuItemActive,
                      ]}
                      onPress={() => {
                        setCategory(cat);
                        setShowCategoryPicker(false);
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
                </ScrollView>
              )}
            </View>

            
            <View style={styles.colHalf}>
              <Text style={styles.inputLabel}>
                Event Type <Text style={styles.reqStar}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                activeOpacity={0.8}
                onPress={() => setShowTypePicker(!showTypePicker)}
              >
                <Text style={styles.dropdownText} numberOfLines={1}>
                  {eventType}
                </Text>
                <Ionicons name="chevron-down" size={16} color="#64748B" />
              </TouchableOpacity>

              {showTypePicker && (
                <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {EVENT_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.dropdownMenuItem,
                        eventType === type && styles.dropdownMenuItemActive,
                      ]}
                      onPress={() => {
                        setEventType(type);
                        setShowTypePicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownMenuText,
                          eventType === type && styles.dropdownMenuTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Total Seats <Text style={styles.reqStar}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="300"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              value={totalSeats}
              onChangeText={setTotalSeats}
            />
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Location <Text style={styles.reqStar}>*</Text>
            </Text>
            <TextInput
              style={[styles.textInput, styles.multilineInputSmall]}
              placeholder="Write location..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={3}
              value={location}
              onChangeText={setLocation}
            />
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Description <Text style={styles.reqStar}>*</Text>
            </Text>
            <View style={styles.editorWrap}>
              
              <View style={styles.editorToolbar}>
                <TouchableOpacity style={styles.toolbarBtn}>
                  <Text style={styles.toolbarBtnBold}>B</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.toolbarBtn}>
                  <Text style={styles.toolbarBtnItalic}>I</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.toolbarBtn}>
                  <Text style={styles.toolbarBtnUnderline}>U</Text>
                </TouchableOpacity>
                <View style={styles.toolbarDivider} />
                <TouchableOpacity style={styles.toolbarBtn}>
                  <Ionicons name="list" size={14} color="#64748B" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.toolbarBtn}>
                  <Ionicons name="link-outline" size={14} color="#64748B" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.editorInput}
                placeholder="Write description..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={6}
                value={description}
                onChangeText={setDescription}
              />
            </View>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              Upload Image (jpg, jpeg, png) <Text style={styles.reqStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={[styles.dropZone, Boolean(eventBannerUri) && styles.dropZoneActive]}
              activeOpacity={0.8}
              onPress={handlePickEventBanner}
            >
              {eventBannerUri ? (
                <View style={{ alignItems: 'center' }}>
                  <Image source={{ uri: eventBannerUri }} style={{ width: 120, height: 70, borderRadius: 8, marginBottom: 6 }} />
                  <Text style={styles.dropZoneMainText}>Event Banner Attached ✓</Text>
                  <Text style={styles.dropZoneSubText}>Tap to change image</Text>
                </View>
              ) : (
                <View style={{ alignItems: 'center' }}>
                  <Ionicons name="cloud-upload-outline" size={32} color="#94A3B8" style={{ marginBottom: 6 }} />
                  <Text style={styles.dropZoneMainText}>Drag & drop files here</Text>
                  <Text style={styles.dropZoneSubText}>Tap to choose from photo gallery</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Ticket Image (jpg, jpeg, png)</Text>
            <TouchableOpacity
              style={[styles.dropZone, Boolean(ticketBannerUri) && styles.dropZoneActive]}
              activeOpacity={0.8}
              onPress={handlePickTicketBanner}
            >
              {ticketBannerUri ? (
                <View style={{ alignItems: 'center' }}>
                  <Image source={{ uri: ticketBannerUri }} style={{ width: 120, height: 70, borderRadius: 8, marginBottom: 6 }} />
                  <Text style={styles.dropZoneMainText}>Ticket Pass Attached ✓</Text>
                  <Text style={styles.dropZoneSubText}>Tap to change image</Text>
                </View>
              ) : (
                <View style={{ alignItems: 'center' }}>
                  <Ionicons name="cloud-upload-outline" size={32} color="#94A3B8" style={{ marginBottom: 6 }} />
                  <Text style={styles.dropZoneMainText}>Drag & drop files here</Text>
                  <Text style={styles.dropZoneSubText}>Tap to choose event badge or pass format</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Upload Files (pdf, doc, docx, xls, xlsx)</Text>
            <TouchableOpacity
              style={[styles.dropZone, Boolean(attachedFileName) && styles.dropZoneActive]}
              activeOpacity={0.8}
              onPress={handlePickDocument}
            >
              <Ionicons
                name={attachedFileName ? 'document-text' : 'cloud-upload-outline'}
                size={32}
                color={attachedFileName ? '#0B3B82' : '#94A3B8'}
                style={{ marginBottom: 6 }}
              />
              <Text style={styles.dropZoneMainText}>
                {attachedFileName ? `${attachedFileName} ✓` : 'Drag & drop files here'}
              </Text>
              <Text style={styles.dropZoneSubText}>
                {attachedFileName ? 'Tap to replace file' : 'Brochures, schedules, itinerary'}
              </Text>
            </TouchableOpacity>
          </View>

          
          <TouchableOpacity
            style={styles.publishBtn}
            activeOpacity={0.85}
            onPress={handlePublish}
          >
            <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.publishBtnText}>Publish Now</Text>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    ...SHADOWS.small,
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
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  formMainHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  reqStar: {
    color: '#DC2626',
    fontWeight: '800',
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 13,
    color: '#071D3F',
  },
  dateInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    paddingRight: 8,
  },
  dateTextInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: 13,
    color: '#071D3F',
  },
  calendarIconBtn: {
    padding: 6,
  },
  rowTwoCol: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  colHalf: {
    flex: 1,
    position: 'relative',
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  dropdownText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#071D3F',
    flex: 1,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 65,
    left: 0,
    right: 0,
    zIndex: 99,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    ...SHADOWS.large,
    maxHeight: 180,
  },
  dropdownMenuItem: {
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownMenuText: {
    fontSize: 12,
    color: '#475569',
  },
  dropdownMenuTextActive: {
    fontWeight: '800',
    color: '#0B3B82',
  },
  multilineInputSmall: {
    minHeight: 65,
    textAlignVertical: 'top',
  },
  editorWrap: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  editorToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 10,
  },
  toolbarBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  toolbarBtnBold: {
    fontSize: 13,
    fontWeight: '900',
    color: '#071D3F',
  },
  toolbarBtnItalic: {
    fontSize: 13,
    fontStyle: 'italic',
    fontWeight: '700',
    color: '#071D3F',
  },
  toolbarBtnUnderline: {
    fontSize: 13,
    textDecorationLine: 'underline',
    fontWeight: '700',
    color: '#071D3F',
  },
  toolbarDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#CBD5E1',
  },
  editorInput: {
    padding: 12,
    fontSize: 13,
    color: '#071D3F',
    textAlignVertical: 'top',
    minHeight: 110,
  },
  dropZone: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: RADIUS.lg,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropZoneActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  dropZoneMainText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#071D3F',
    marginBottom: 2,
  },
  dropZoneSubText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    marginTop: 8,
    ...SHADOWS.small,
  },
  publishBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
