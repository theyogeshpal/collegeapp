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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import {
  OPPORTUNITY_CATEGORIES,
  EMPLOYEE_STATUS_OPTIONS,
  formatDeadlineDate,
} from '../constants/opportunitiesData';
import { jobsApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CreateShareOpportunityScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [category, setCategory] = useState('Placement');
  const [title, setTitle] = useState('');
  const [employeeStatus, setEmployeeStatus] = useState('Full Time');
  const [compensation, setCompensation] = useState('As per company policy');
  const [companyLogo, setCompanyLogo] = useState(null);
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('');
  const [deadline, setDeadline] = useState('2027-12-31 0:00');
  const [postUrl, setPostUrl] = useState('');
  const [context, setContext] = useState('');
  const [responsibility, setResponsibility] = useState('');
  const [educationalReq, setEducationalReq] = useState('');
  const [additionalReq, setAdditionalReq] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dropdown visibility
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  // Image Picker for Company Logo
  const handlePickLogo = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Required', 'Gallery permission is required to upload company logo.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!res.canceled && res.assets?.length > 0) {
        setCompanyLogo(res.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Error', 'Could not open image picker.');
    }
  };

  const handlePost = async () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter a title for the opportunity.');
      return;
    }
    if (!location.trim()) {
      Alert.alert('Required Field', 'Please specify the work location.');
      return;
    }
    if (!context.trim()) {
      Alert.alert('Required Field', 'Please enter Context details for this post.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        job_category: category || 'Placement',
        location: location.trim(),
        job_context: context.trim(),
        job_responsibility: responsibility.trim() || context.trim(),
        educational_requirements: educationalReq.trim() || 'Graduate / Post Graduate',
        additional_requirements: additionalReq.trim() || null,
        employee_status: employeeStatus === 'Full Time' ? 1 : 2,
        salary: salary.trim() || 'Negotiable',
        compensation_n_benefits: compensation.trim() || 'As per company policy',
        application_deadline: deadline || '2027-12-31',
        post_link: postUrl.trim() || 'https://alumni.nccfdemo.com',
      };

      // 1. Try sending to backend API
      try {
        await jobsApi.createJob(payload);
      } catch (apiErr) {
        console.warn('Backend createJob response (persisting locally):', apiErr?.response?.data || apiErr?.message);
      }

      // 2. Always persist locally to AsyncStorage so it immediately shows in My Share Opportunities
      const newJobItem = {
        id: `opp-${Date.now()}`,
        slug: title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: title.trim(),
        company: title.trim() ? `${title.trim()} Org` : 'Alumni Organization',
        location: location.trim(),
        category: category || 'Placement',
        employeeStatus: employeeStatus || 'Full Time',
        salary: salary.trim() ? (salary.startsWith('Rs') || salary.startsWith('₹') ? salary.trim() : `₹${salary.trim()}`) : 'Negotiable',
        compensation: compensation.trim() || 'As per company policy',
        applicationDeadline: deadline ? formatDeadlineDate(deadline) : '31 Dec 2027',
        postLink: postUrl.trim() || 'https://alumni.nccfdemo.com',
        jobContext: context.trim(),
        jobResponsibility: responsibility.trim() || context.trim(),
        educationalRequirements: educationalReq.trim() || 'Graduate / Post Graduate',
        additionalRequirements: additionalReq.trim() || 'Relevant experience preferred',
        status: 'Pending',
        statusBadge: 'Pending Approval',
        companyLogo: companyLogo ? { uri: companyLogo } : null,
        user_id: user?.id || 24,
        created_at: new Date().toISOString(),
      };

      const existingStr = await AsyncStorage.getItem('@vcsg_my_opportunities');
      const existingList = existingStr ? JSON.parse(existingStr) : [];
      const updatedList = [newJobItem, ...existingList.filter((item) => item.id !== newJobItem.id)];
      await AsyncStorage.setItem('@vcsg_my_opportunities', JSON.stringify(updatedList));

      Alert.alert(
        'Opportunity Posted!',
        `"${title}" has been created successfully and submitted for administration approval.`,
        [
          {
            text: 'View My Opportunities',
            onPress: () => router.replace('/my-share-opportunities'),
          },
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err) {
      console.warn('Failed to create opportunity:', err);
      Alert.alert('Submission Error', 'Failed to publish opportunity. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderRichEditor = (label, value, setValue, isRequired = false) => {
    return (
      <View style={styles.formGroup}>
        <Text style={styles.inputLabel}>
          {label} {isRequired && <Text style={{ color: '#EF4444' }}>*</Text>}
        </Text>

        
        <View style={styles.richToolbar}>
          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setValue((prev) => prev + ' **bold**')}
          >
            <Text style={[styles.toolBtnText, { fontWeight: '900' }]}>B</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setValue((prev) => prev + ' *italic*')}
          >
            <Text style={[styles.toolBtnText, { fontStyle: 'italic', fontWeight: '700' }]}>I</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setValue((prev) => prev + ' <u>underline</u>')}
          >
            <Text style={[styles.toolBtnText, { textDecorationLine: 'underline', fontWeight: '700' }]}>U</Text>
          </TouchableOpacity>

          <View style={styles.toolDivider} />

          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setValue((prev) => (prev ? `${prev}\n• ` : '• '))}
          >
            <Ionicons name="list" size={15} color="#334155" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setValue((prev) => (prev ? `${prev}\n1. ` : '1. '))}
          >
            <Ionicons name="reorder-four" size={15} color="#334155" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setValue((prev) => (prev ? `${prev}\n### Heading\n` : '### Heading\n'))}
          >
            <Ionicons name="text-outline" size={15} color="#334155" />
            <Ionicons name="chevron-down" size={10} color="#64748B" style={{ marginLeft: 2 }} />
          </TouchableOpacity>
        </View>

        
        <TextInput
          style={styles.richTextArea}
          placeholder="Write description..."
          placeholderTextColor="#94A3B8"
          value={value}
          onChangeText={setValue}
          multiline
          textAlignVertical="top"
        />
      </View>
    );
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
          <Text style={styles.topBarSubtitle}>SHARE OPPORTUNITIES PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/all-share-opportunities')}
          activeOpacity={0.7}
        >
          <Ionicons name="briefcase-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.pageHeaderRow}>
          <Text style={styles.pageTitle}>Create Share Opportunities</Text>
          <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/job-post/create</Text>
        </View>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.gridRow}>
            
            <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.inputLabel}>
                Category <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                onPress={() => {
                  setShowCategoryDropdown(!showCategoryDropdown);
                  setShowStatusDropdown(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.dropdownBtnText} numberOfLines={1}>
                  {category}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
              </TouchableOpacity>

              {showCategoryDropdown && (
                <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {OPPORTUNITY_CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.dropdownMenuItem,
                        category === cat.id && styles.dropdownMenuItemActive,
                      ]}
                      onPress={() => {
                        setCategory(cat.id);
                        setShowCategoryDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownMenuText,
                          category === cat.id && styles.dropdownMenuTextActive,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            
            <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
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
          </View>

          
          <View style={styles.gridRow}>
            
            <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.inputLabel}>
                Employee Status <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownBtn}
                onPress={() => {
                  setShowStatusDropdown(!showStatusDropdown);
                  setShowCategoryDropdown(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.dropdownBtnText} numberOfLines={1}>
                  {employeeStatus}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
              </TouchableOpacity>

              {showStatusDropdown && (
                <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {EMPLOYEE_STATUS_OPTIONS.map((st) => (
                    <TouchableOpacity
                      key={st}
                      style={[
                        styles.dropdownMenuItem,
                        employeeStatus === st && styles.dropdownMenuItemActive,
                      ]}
                      onPress={() => {
                        setEmployeeStatus(st);
                        setShowStatusDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownMenuText,
                          employeeStatus === st && styles.dropdownMenuTextActive,
                        ]}
                      >
                        {st}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            
            <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.inputLabel}>
                Compensation & Benefits <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="As per company policy"
                placeholderTextColor="#94A3B8"
                value={compensation}
                onChangeText={setCompensation}
              />
            </View>
          </View>

          
          <View style={styles.gridRow}>
            
            <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.inputLabel}>Upload Company Logo (jpg,jpeg,png)</Text>
              <TouchableOpacity
                style={styles.filePickerBtn}
                onPress={handlePickLogo}
                activeOpacity={0.8}
              >
                <Ionicons name="image-outline" size={16} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.filePickerBtnText} numberOfLines={1}>
                  {companyLogo ? 'Logo Selected' : 'Choose File'}
                </Text>
              </TouchableOpacity>
            </View>

            
            <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.inputLabel}>
                Salary <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="145k / Rs 25,000"
                placeholderTextColor="#94A3B8"
                value={salary}
                onChangeText={setSalary}
              />
            </View>
          </View>

          
          <View style={styles.gridRow}>
            
            <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.inputLabel}>
                Location <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="Location"
                placeholderTextColor="#94A3B8"
                value={location}
                onChangeText={setLocation}
              />
            </View>

            
            <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.inputLabel}>
                Application Deadline <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <View style={styles.dateInputWrapper}>
                <TextInput
                  style={[styles.textInput, { flex: 1, borderWidth: 0, paddingHorizontal: 0 }]}
                  placeholder="2025-11-11 0:00"
                  placeholderTextColor="#94A3B8"
                  value={deadline}
                  onChangeText={setDeadline}
                />
                <Ionicons name="calendar-outline" size={18} color="#64748B" />
              </View>
            </View>
          </View>

          
          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>URL</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Apply Url (e.g. https://company.com/apply)"
              placeholderTextColor="#94A3B8"
              value={postUrl}
              onChangeText={setPostUrl}
              autoCapitalize="none"
            />
          </View>

          
          {renderRichEditor('Context', context, setContext, true)}

          
          {renderRichEditor('Responsibility', responsibility, setResponsibility, true)}

          
          {renderRichEditor('Educational Requirements', educationalReq, setEducationalReq, true)}

          
          {renderRichEditor('Additional Requirements', additionalReq, setAdditionalReq, false)}

          
          <View style={styles.actionBtnRow}>
            <TouchableOpacity
              style={styles.postBtn}
              onPress={handlePost}
              activeOpacity={0.85}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.postBtnText}>Post</Text>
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
    padding: 16,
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
  gridRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  formGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
  },
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownBtnText: {
    fontSize: 13,
    color: '#0F172A',
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    marginTop: 4,
    zIndex: 99,
    maxHeight: 180,
  },
  dropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownMenuText: {
    fontSize: 12,
    color: '#334155',
  },
  dropdownMenuTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  filePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filePickerBtnText: {
    fontSize: 12,
    color: '#0B3B82',
    fontWeight: '600',
  },
  richToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  toolBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  toolBtnText: {
    fontSize: 13,
    color: '#1E293B',
  },
  toolDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 6,
  },
  richTextArea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#CBD5E1',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
    minHeight: 110,
  },
  actionBtnRow: {
    marginTop: 10,
  },
  postBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
    alignSelf: 'flex-start',
    minWidth: 130,
  },
  postBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
