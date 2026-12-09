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
  Image,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

import {
  ISO_CODE_OPTIONS,
  SAMPLE_TRANSLATION_KEYS,
} from '../../constants/applicationSettingsData';
import { settingsApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageLanguageSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [languages, setLanguages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [isLoading, setIsLoading] = useState(true);

  // Fetch live languages from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getLanguages().then((res) => {
      if (!isMounted) return;
      if (res?.data && Array.isArray(res.data)) {
        setLanguages(res.data);
      } else if (Array.isArray(res)) {
        setLanguages(res);
      } else {
        setLanguages([]);
      }
    }).catch((err) => {
      console.error('Error fetching languages:', err);
      if (isMounted) setLanguages([]);
    }).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [langName, setLangName] = useState('');
  const [isoCode, setIsoCode] = useState('');
  const [isoDropdownVisible, setIsoDropdownVisible] = useState(false);
  const [flagUri, setFlagUri] = useState('');
  const [fontFileName, setFontFileName] = useState('');
  const [rtlSupported, setRtlSupported] = useState('No'); // 'No' | 'Yes'
  const [isDefault, setIsDefault] = useState(false);

  const [translatorModalVisible, setTranslatorModalVisible] = useState(false);
  const [translatingLang, setTranslatingLang] = useState(null);
  const [translations, setTranslations] = useState(SAMPLE_TRANSLATION_KEYS);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setLangName('');
    setIsoCode('');
    setFlagUri('');
    setFontFileName('');
    setRtlSupported('No');
    setIsDefault(false);
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setLangName(item.name);
    setIsoCode(item.isoCode);
    setFlagUri(item.flag || '');
    setFontFileName(item.font === 'Yes' ? 'custom-font.ttf' : '');
    setRtlSupported(item.rtl);
    setIsDefault(item.isDefault);
    setModalVisible(true);
  };

  const handlePickFlag = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFlagUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Unable to pick flag image');
    }
  };

  const handlePickFont = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['*/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setFontFileName(result.assets[0].name || 'custom-font.ttf');
      }
    } catch {
      Alert.alert('Error', 'Unable to pick font file');
    }
  };

  const handleSaveLanguage = () => {
    if (!langName.trim()) {
      Alert.alert('Validation Error', 'Language name is required.');
      return;
    }
    if (!isoCode) {
      Alert.alert('Validation Error', 'Please select an ISO Code.');
      return;
    }

    if (editingItem) {
      setLanguages((prev) =>
        prev.map((l) => {
          if (l.id === editingItem.id) {
            return {
              ...l,
              name: langName.trim(),
              isoCode,
              flag: flagUri || l.flag,
              font: fontFileName ? 'Yes' : 'No',
              rtl: rtlSupported,
              isDefault,
            };
          }
          // If this is set as default, unset others
          if (isDefault) {
            return { ...l, isDefault: false };
          }
          return l;
        })
      );
      Alert.alert('Success', 'Language updated successfully!');
    } else {
      const newLang = {
        id: `lang-${Date.now()}`,
        sl: languages.length + 1,
        name: langName.trim(),
        isoCode,
        flag: flagUri || 'https://flagcdn.com/w80/un.png',
        font: fontFileName ? 'Yes' : 'No',
        rtl: rtlSupported,
        isDefault,
      };

      setLanguages((prev) => {
        if (isDefault) {
          return [...prev.map((l) => ({ ...l, isDefault: false })), newLang];
        }
        return [...prev, newLang];
      });
      Alert.alert('Success', 'New language added successfully!');
    }

    setModalVisible(false);
  };

  const handleDelete = (item) => {
    if (item.isDefault) {
      Alert.alert('Restricted', 'Default language cannot be deleted.');
      return;
    }

    Alert.alert('Delete Language', `Are you sure you want to remove ${item.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setLanguages((prev) => prev.filter((l) => l.id !== item.id));
        },
      },
    ]);
  };

  const handleOpenTranslator = (item) => {
    setTranslatingLang(item);
    setTranslatorModalVisible(true);
  };

  const handleSaveTranslations = () => {
    setTranslatorModalVisible(false);
    Alert.alert('Success', `Translations saved for ${translatingLang?.name}!`);
  };

  // Filter list
  const filteredList = languages.filter((l) => {
    const q = searchQuery.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.isoCode.toLowerCase().includes(q)
    );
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
              Manage Language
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
            <Text style={styles.cardSectionTitle}>Manage Language</Text>
            <TouchableOpacity
              style={styles.btnAddGreen}
              onPress={handleOpenAddModal}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.btnAddGreenText}>+ Add Language</Text>
            </TouchableOpacity>
          </View>

          
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search event"
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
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
                <View style={{ minWidth: 680 }}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.thCell, { width: 70 }]}>Flag</Text>
                    <Text style={[styles.thCell, { width: 200 }]}>Language</Text>
                    <Text style={[styles.thCell, { width: 90 }]}>ISO code</Text>
                    <Text style={[styles.thCell, { width: 80, textAlign: 'center' }]}>RTL</Text>
                    <Text style={[styles.thCell, { width: 80, textAlign: 'center' }]}>Font</Text>
                    <Text style={[styles.thCell, { width: 160, textAlign: 'center' }]}>Action</Text>
                  </View>

                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Text style={styles.emptyTableText}>No languages found</Text>
                    </View>
                  ) : (
                    filteredList.map((item, index) => (
                      <View
                        key={item.id}
                        style={[
                          styles.tableRow,
                          index % 2 === 1 && styles.tableRowEven,
                        ]}
                      >
                        
                        <View style={[styles.tdCell, { width: 70 }]}>
                          {item.flag ? (
                            <Image
                              source={{ uri: item.flag }}
                              style={styles.flagThumb}
                              resizeMode="cover"
                            />
                          ) : (
                            <View style={styles.flagPlaceholder}>
                              <Ionicons name="image-outline" size={14} color="#94A3B8" />
                            </View>
                          )}
                        </View>

                        
                        <Text
                          style={[
                            styles.tdCell,
                            { width: 200, fontWeight: '600', color: '#1E293B' },
                          ]}
                          numberOfLines={1}
                        >
                          {item.name} {item.isDefault ? '(Default)' : ''}
                        </Text>

                        
                        <Text style={[styles.tdCell, { width: 90, color: '#64748B' }]}>
                          {item.isoCode}
                        </Text>

                        
                        <Text style={[styles.tdCell, { width: 80, textAlign: 'center', color: '#64748B' }]}>
                          {item.rtl}
                        </Text>

                        
                        <Text style={[styles.tdCell, { width: 80, textAlign: 'center', color: '#64748B' }]}>
                          {item.font}
                        </Text>

                        
                        <View
                          style={[
                            styles.tdCell,
                            {
                              width: 160,
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 12,
                            },
                          ]}
                        >
                          <TouchableOpacity
                            style={styles.actionIconBtn}
                            onPress={() => handleOpenEditModal(item)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="create-outline" size={17} color="#64748B" />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.actionIconBtn}
                            onPress={() => handleDelete(item)}
                            disabled={item.isDefault}
                            activeOpacity={0.7}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={17}
                              color={item.isDefault ? '#CBD5E1' : '#EF4444'}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.translatorLinkBtn}
                            onPress={() => handleOpenTranslator(item)}
                            activeOpacity={0.7}
                          >
                            <Text style={styles.translatorLinkText}>Translator</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              </ScrollView>
            </View>
          ) : (
            /* CARDS VIEW FOR MOBILE */
            <View style={styles.cardListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyTableState}>
                  <Text style={styles.emptyTableText}>No languages found</Text>
                </View>
              ) : (
                filteredList.map((item) => (
                  <View key={item.id} style={styles.languageCard}>
                    <View style={styles.languageCardHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        {item.flag ? (
                          <Image
                            source={{ uri: item.flag }}
                            style={styles.cardFlagThumb}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={styles.cardFlagPlaceholder}>
                            <Ionicons name="globe-outline" size={18} color="#0B3B82" />
                          </View>
                        )}
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.languageCardName}>{item.name}</Text>
                            {item.isDefault && (
                              <View style={styles.defaultBadge}>
                                <Text style={styles.defaultBadgeText}>Default</Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.languageCardMeta}>
                            ISO: {item.isoCode.toUpperCase()} • RTL: {item.rtl} • Font: {item.font}
                          </Text>
                        </View>
                      </View>
                    </View>

                    
                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.btnTranslatorAction}
                        onPress={() => handleOpenTranslator(item)}
                      >
                        <Ionicons name="language-outline" size={14} color="#0B3B82" />
                        <Text style={styles.btnTranslatorActionText}>Translator</Text>
                      </TouchableOpacity>

                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                          style={styles.btnCardActionEdit}
                          onPress={() => handleOpenEditModal(item)}
                        >
                          <Ionicons name="create-outline" size={14} color="#0B3B82" />
                          <Text style={styles.btnCardActionEditText}>Edit</Text>
                        </TouchableOpacity>

                        {!item.isDefault && (
                          <TouchableOpacity
                            style={styles.btnCardActionDelete}
                            onPress={() => handleDelete(item)}
                          >
                            <Ionicons name="trash-outline" size={14} color="#EF4444" />
                            <Text style={styles.btnCardActionDeleteText}>Delete</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}

          
          <View style={styles.paginationRow}>
            <Text style={styles.paginationText}>
              Showing 1 to {filteredList.length} of {filteredList.length} entries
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
      </ScrollView>

      
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>
                  {editingItem ? 'Edit Language' : 'Add Language'}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Language <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={langName}
                  placeholder="Language"
                  placeholderTextColor="#94A3B8"
                  onChangeText={setLangName}
                />
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  ISO Code <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.dropdownBtn}
                  onPress={() => setIsoDropdownVisible(true)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dropdownBtnText}>
                    {isoCode ? isoCode.toUpperCase() : '--Select ISO Code--'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Flag (jpeg,png,jpg,svg,webp) <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.uploadDropZone}
                  onPress={handlePickFlag}
                  activeOpacity={0.8}
                >
                  {flagUri ? (
                    <View style={{ alignItems: 'center' }}>
                      <Image source={{ uri: flagUri }} style={styles.flagUploadedPreview} />
                      <Text style={styles.uploadDropTextActive}>Change Flag Image</Text>
                    </View>
                  ) : (
                    <View style={{ alignItems: 'center' }}>
                      <Ionicons name="cloud-upload" size={32} color="#64748B" />
                      <Text style={styles.uploadDropText}>Drag & drop files here</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Font File</Text>
                <View style={styles.chooseFileRow}>
                  <TouchableOpacity
                    style={styles.btnChooseFile}
                    onPress={handlePickFont}
                  >
                    <Text style={styles.btnChooseFileText}>Choose file</Text>
                  </TouchableOpacity>
                  <Text style={styles.chooseFileLabel} numberOfLines={1}>
                    {fontFileName || 'No file chosen'}
                  </Text>
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  RTL Supported <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.rtlSelectorRow}>
                  {['No', 'Yes'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.rtlOptionBtn,
                        rtlSupported === opt && styles.rtlOptionBtnActive,
                      ]}
                      onPress={() => setRtlSupported(opt)}
                    >
                      <Ionicons
                        name={rtlSupported === opt ? 'radio-button-on' : 'radio-button-off'}
                        size={15}
                        color={rtlSupported === opt ? '#0B3B82' : '#64748B'}
                      />
                      <Text
                        style={[
                          styles.rtlOptionText,
                          rtlSupported === opt && styles.rtlOptionTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              
              <View style={styles.defaultSwitchRow}>
                <Text style={styles.defaultSwitchLabel}>Default Language</Text>
                <Switch
                  value={isDefault}
                  onValueChange={setIsDefault}
                  trackColor={{ false: '#E2E8F0', true: '#0B3B82' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              
              <View style={styles.modalFooterRow}>
                <TouchableOpacity
                  style={styles.btnModalSaveGreen}
                  onPress={handleSaveLanguage}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnModalSaveGreenText}>Save</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={isoDropdownVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsoDropdownVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsoDropdownVisible(false)}
        >
          <View style={[styles.modalCard, { maxHeight: 380 }]}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Select ISO Code</Text>
              <TouchableOpacity onPress={() => setIsoDropdownVisible(false)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {ISO_CODE_OPTIONS.map((item) => (
                <TouchableOpacity
                  key={item.code}
                  style={[
                    styles.isoItemRow,
                    isoCode === item.code && styles.isoItemRowActive,
                  ]}
                  onPress={() => {
                    setIsoCode(item.code);
                    if (!langName) {
                      setLangName(item.name.split(' ')[0]);
                    }
                    setIsoDropdownVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.isoItemText,
                      isoCode === item.code && styles.isoItemTextActive,
                    ]}
                  >
                    {item.name}
                  </Text>
                  {isoCode === item.code && (
                    <Ionicons name="checkmark-circle" size={18} color="#0B3B82" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={translatorModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setTranslatorModalVisible(false)}
      >
        <View style={styles.translatorModalContainer}>
          <View style={styles.translatorCard}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>
                  Translate Portal Strings ({translatingLang?.name})
                </Text>
                <Text style={styles.translatorSubtitle}>
                  Provide custom translated phrases for UI labels
                </Text>
              </View>
              <TouchableOpacity onPress={() => setTranslatorModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              {translations.map((item, idx) => (
                <View key={item.key} style={styles.translationRow}>
                  <Text style={styles.translationKeyLabel}>
                    #{idx + 1} {item.key}
                  </Text>
                  <TextInput
                    style={styles.translationInput}
                    defaultValue={item.value}
                    placeholder="Enter translated phrase"
                    placeholderTextColor="#94A3B8"
                    onChangeText={(val) => {
                      setTranslations((prev) =>
                        prev.map((t) => (t.key === item.key ? { ...t, value: val } : t))
                      );
                    }}
                  />
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalCancel}
                onPress={() => setTranslatorModalVisible(false)}
              >
                <Text style={styles.btnModalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnModalSaveGreen}
                onPress={handleSaveTranslations}
              >
                <Text style={styles.btnModalSaveGreenText}>Save Translations</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  btnAddGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
  },
  btnAddGreenText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* SEARCH BOX */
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

  /* VIEW MODE TOGGLE PILL BAR */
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

  /* TABLE CARD */
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 16,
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
  flagThumb: {
    width: 28,
    height: 20,
    borderRadius: 3,
  },
  flagPlaceholder: {
    width: 28,
    height: 20,
    borderRadius: 3,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionIconBtn: {
    padding: 4,
  },
  translatorLinkBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  translatorLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
  },

  /* CARDS VIEW FOR MOBILE */
  cardListContainer: {
    gap: 10,
    marginBottom: 16,
  },
  languageCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  languageCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardFlagThumb: {
    width: 38,
    height: 26,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardFlagPlaceholder: {
    width: 38,
    height: 26,
    borderRadius: 4,
    backgroundColor: '#E0E7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageCardName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  defaultBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B3B82',
  },
  languageCardMeta: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
  },
  btnTranslatorAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  btnTranslatorActionText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#0B3B82',
  },
  btnCardActionEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  btnCardActionEditText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#334155',
  },
  btnCardActionDelete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  btnCardActionDeleteText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#EF4444',
  },
  emptyTableState: {
    padding: 30,
    alignItems: 'center',
  },
  emptyTableText: {
    fontSize: 12,
    color: '#94A3B8',
  },

  /* PAGINATION */
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 12,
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
    width: 28,
    height: 28,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  pageNumberActive: {
    width: 28,
    height: 28,
    borderRadius: 5,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActiveText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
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
    maxWidth: 420,
    maxHeight: '90%',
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
    fontWeight: '500',
  },

  uploadDropZone: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  uploadDropText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
    fontWeight: '500',
  },
  uploadDropTextActive: {
    fontSize: 11,
    color: '#0B3B82',
    marginTop: 6,
    fontWeight: '600',
  },
  flagUploadedPreview: {
    width: 60,
    height: 40,
    borderRadius: 4,
  },

  /* CHOOSE FILE */
  chooseFileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    padding: 4,
    gap: 8,
  },
  btnChooseFile: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  btnChooseFileText: {
    fontSize: 11.5,
    color: '#334155',
    fontWeight: '600',
  },
  chooseFileLabel: {
    fontSize: 11.5,
    color: '#64748B',
    flex: 1,
  },

  /* RTL SELECTOR */
  rtlSelectorRow: {
    flexDirection: 'row',
    gap: 16,
  },
  rtlOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  rtlOptionBtnActive: {
    borderColor: '#0B3B82',
    backgroundColor: '#EFF6FF',
  },
  rtlOptionText: {
    fontSize: 12,
    color: '#475569',
  },
  rtlOptionTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  /* DEFAULT SWITCH */
  defaultSwitchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  defaultSwitchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
  },

  /* FOOTER */
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
    paddingTop: 12,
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
  btnModalSaveGreen: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 22,
    paddingVertical: 9,
    borderRadius: 6,
  },
  btnModalSaveGreenText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* ISO DROPDOWN */
  isoItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  isoItemRowActive: {
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
  },
  isoItemText: {
    fontSize: 13,
    color: '#334155',
  },
  isoItemTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },

  translatorModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  translatorCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
  },
  translatorSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  translationRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  translationKeyLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
    marginBottom: 4,
  },
  translationInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12.5,
    color: '#0F172A',
  },
});
