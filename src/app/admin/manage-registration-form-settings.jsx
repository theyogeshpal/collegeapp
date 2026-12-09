import React, { useEffect, useState } from 'react';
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
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  INITIAL_REGISTRATION_FORM_SETTINGS,
  REGISTRATION_FIELD_DEFINITIONS,
  EXTRA_FIELD_TYPES,
} from '../../constants/applicationSettingsData';
import { settingsApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageRegistrationFormSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [formSettings, setFormSettings] = useState(INITIAL_REGISTRATION_FORM_SETTINGS);

  // Extra Custom Fields
  const [extraFields, setExtraFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load live form configuration from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getRegistrationFormSettings().then((res) => {
      if (!isMounted) return;
      if (res?.data) {
        setFormSettings((prev) => ({
          ...prev,
          enable_batch: Boolean(res.data.enable_batch ?? prev.enable_batch),
          enable_course: Boolean(res.data.enable_course ?? prev.enable_course),
          enable_stream: Boolean(res.data.enable_stream ?? prev.enable_stream),
          enable_passing_year: Boolean(res.data.enable_passing_year ?? prev.enable_passing_year),
          enable_gender: Boolean(res.data.enable_gender ?? prev.enable_gender),
          enable_blood_group: Boolean(res.data.enable_blood_group ?? prev.enable_blood_group),
          enable_college: Boolean(res.data.enable_college ?? prev.enable_college),
          enable_dob: Boolean(res.data.enable_dob ?? prev.enable_dob),
          enable_marital_status: Boolean(res.data.enable_marital_status ?? prev.enable_marital_status),
          enable_photo: Boolean(res.data.enable_photo ?? prev.enable_photo),
          enable_terms: Boolean(res.data.enable_terms ?? prev.enable_terms),
        }));
        if (Array.isArray(res.data.extra_fields)) {
          setExtraFields(res.data.extra_fields);
        }
      }
    }).catch((err) => {
      console.error('Error fetching registration form settings:', err);
    }).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);
  const [addFieldModalVisible, setAddFieldModalVisible] = useState(false);
  const [selectedFieldType, setSelectedFieldType] = useState(EXTRA_FIELD_TYPES[0]);
  const [fieldLabelInput, setFieldLabelInput] = useState('');
  const [fieldPlaceholderInput, setFieldPlaceholderInput] = useState('');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleToggle = (key) => {
    setFormSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleOpenAddFieldModal = (typeObj) => {
    setSelectedFieldType(typeObj);
    setFieldLabelInput('');
    setFieldPlaceholderInput('');
    setAddFieldModalVisible(true);
  };

  const handleSaveExtraField = () => {
    if (!fieldLabelInput.trim()) {
      Alert.alert('Validation Error', 'Please enter a field label.');
      return;
    }

    const newField = {
      id: `ef-${Date.now()}`,
      type: selectedFieldType.id,
      label: fieldLabelInput.trim(),
      placeholder: fieldPlaceholderInput.trim() || `Enter ${fieldLabelInput.trim()}`,
      required: false,
    };

    setExtraFields((prev) => [...prev, newField]);
    setAddFieldModalVisible(false);
    Alert.alert('Field Added', `Added extra "${fieldLabelInput.trim()}" field to registration form.`);
  };

  const handleDeleteExtraField = (id) => {
    Alert.alert('Delete Field', 'Are you sure you want to remove this extra field?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setExtraFields((prev) => prev.filter((f) => f.id !== id)),
      },
    ]);
  };

  const handleSaveAll = () => {
    settingsApi.updateRegistrationFormSettings({
      ...formSettings,
      custom_fields: extraFields,
    });
    Alert.alert('Success', 'Registration form settings updated successfully!');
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
              Registration Form Setting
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

      
      <ScrollView
        style={styles.mainScrollView}
        contentContainerStyle={styles.scrollBodyContainer}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.cardContainer}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionTitle}>Core Registration Form Fields</Text>
            <Text style={styles.cardSectionSubtitle}>
              Toggle which fields are visible on the public alumni registration form
            </Text>
          </View>

          {REGISTRATION_FIELD_DEFINITIONS.map((item, index) => {
            const isEnabled = formSettings[item.key] ?? false;
            return (
              <View
                key={item.key}
                style={[
                  styles.toggleItemRow,
                  index < REGISTRATION_FIELD_DEFINITIONS.length - 1 && styles.toggleItemBorder,
                ]}
              >
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={styles.toggleItemTitle}>{item.label}</Text>
                  <Text style={styles.toggleItemDescription}>{item.description}</Text>
                </View>
                <Switch
                  value={isEnabled}
                  onValueChange={() => handleToggle(item.key)}
                  trackColor={{ false: '#E2E8F0', true: '#0B3B82' }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#E2E8F0"
                />
              </View>
            );
          })}
        </View>

        
        <View style={[styles.cardContainer, { marginTop: 16 }]}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardSectionTitle}>Extra Fields</Text>
            <Text style={styles.cardSectionSubtitle}>
              Tap any field type below to add custom fields to the registration flow
            </Text>
          </View>

          
          <View style={styles.paletteGrid}>
            {EXTRA_FIELD_TYPES.map((typeObj) => (
              <TouchableOpacity
                key={typeObj.id}
                style={styles.paletteItemBtn}
                onPress={() => handleOpenAddFieldModal(typeObj)}
                activeOpacity={0.75}
              >
                <Ionicons name={typeObj.icon} size={16} color="#0B3B82" />
                <Text style={styles.paletteItemText}>{typeObj.label}</Text>
                <Ionicons name="add-circle" size={16} color="#0B3B82" style={{ marginLeft: 'auto' }} />
              </TouchableOpacity>
            ))}
          </View>

          
          <Text style={[styles.cardSectionTitle, { fontSize: 14, marginTop: 16, marginBottom: 8 }]}>
            Configured Extra Fields ({extraFields.length})
          </Text>

          {extraFields.length === 0 ? (
            <View style={styles.emptyFieldsBox}>
              <Ionicons name="cube-outline" size={32} color="#CBD5E1" />
              <Text style={styles.emptyFieldsText}>No extra custom fields added yet</Text>
              <Text style={styles.emptyFieldsSubtext}>
                Tap any field type above to create custom questions
              </Text>
            </View>
          ) : (
            extraFields.map((field, idx) => (
              <View key={field.id} style={styles.configuredFieldCard}>
                <View style={styles.configuredFieldHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <Ionicons name="reorder-two" size={18} color="#94A3B8" />
                    <Text style={styles.configuredFieldBadge}>#{idx + 1} {field.type.toUpperCase()}</Text>
                    <Text style={styles.configuredFieldLabel} numberOfLines={1}>
                      {field.label}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteExtraField(field.id)}
                    style={{ padding: 4 }}
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.configuredFieldPlaceholder}>
                  Placeholder: {field.placeholder}
                </Text>
              </View>
            ))
          )}

          
          <View style={styles.cardFooterActionRow}>
            <TouchableOpacity
              style={styles.btnGreenAction}
              onPress={handleSaveAll}
              activeOpacity={0.85}
            >
              <Text style={styles.btnGreenActionText}>Update</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      
      <Modal
        visible={addFieldModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddFieldModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setAddFieldModalVisible(false)}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>
                Add {selectedFieldType.label}
              </Text>
              <TouchableOpacity onPress={() => setAddFieldModalVisible(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Field Label <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                value={fieldLabelInput}
                placeholder="e.g. Previous Organization Name"
                placeholderTextColor="#94A3B8"
                onChangeText={setFieldLabelInput}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Placeholder Text</Text>
              <TextInput
                style={styles.formInput}
                value={fieldPlaceholderInput}
                placeholder="e.g. Enter your previous organization"
                placeholderTextColor="#94A3B8"
                onChangeText={setFieldPlaceholderInput}
              />
            </View>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalCancel}
                onPress={() => setAddFieldModalVisible(false)}
              >
                <Text style={styles.btnModalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnModalSave}
                onPress={handleSaveExtraField}
              >
                <Text style={styles.btnModalSaveText}>Add Field</Text>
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

  /* MAIN BODY */
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 16,
    paddingBottom: 40,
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
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardSectionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 3,
  },

  
  toggleItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
  toggleItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  toggleItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
  },
  toggleItemDescription: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 3,
    lineHeight: 15,
  },

  /* PALETTE GRID */
  paletteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  paletteItemBtn: {
    width: (SCREEN_WIDTH - 64) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  paletteItemText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },

  /* CONFIGURED EXTRA FIELDS */
  configuredFieldCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  configuredFieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  configuredFieldBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B3B82',
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  configuredFieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },
  configuredFieldPlaceholder: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
    marginLeft: 24,
  },
  emptyFieldsBox: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    marginTop: 6,
  },
  emptyFieldsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 8,
  },
  emptyFieldsSubtext: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
    textAlign: 'center',
  },

  
  cardFooterActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  btnGreenAction: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 8,
    shadowColor: '#0B3B82',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  btnGreenActionText: {
    fontSize: 13,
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
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  formGroup: {
    marginBottom: 12,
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
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  btnModalCancel: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  btnModalCancelText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  btnModalSave: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  btnModalSaveText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
