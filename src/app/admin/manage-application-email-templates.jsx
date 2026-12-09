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
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { settingsApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ManageApplicationEmailTemplatesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [templates, setTemplates] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [expandedBodyId, setExpandedBodyId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load live templates from API
  useEffect(() => {
    let isMounted = true;
    settingsApi.getEmailTemplates().then((res) => {
      if (!isMounted) return;
      if (res?.data && Array.isArray(res.data)) {
        setTemplates(res.data);
      } else if (res?.records && Array.isArray(res.records)) {
        setTemplates(res.records);
      } else {
        setTemplates([]);
      }
    }).catch((err) => {
      console.error('Error fetching email templates:', err);
      if (isMounted) setTemplates([]);
    }).finally(() => {
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setSubject(item.subject);
    setBody(item.body);
    setModalVisible(true);
  };

  const handleInsertTag = (tag) => {
    setBody((prev) => (prev ? `${prev} ${tag}` : tag));
  };

  const handleSave = () => {
    if (!subject.trim()) {
      Alert.alert('Validation Error', 'Subject is required.');
      return;
    }
    if (!body.trim()) {
      Alert.alert('Validation Error', 'Email Body is required.');
      return;
    }

    settingsApi.updateEmailTemplate(editingItem.id, {
      subject: subject.trim(),
      body: body.trim(),
    });

    setTemplates((prev) =>
      prev.map((t) =>
        t.id === editingItem.id
          ? {
              ...t,
              subject: subject.trim(),
              body: body.trim(),
            }
          : t
      )
    );

    Alert.alert('Success', `Email Template for "${editingItem.category}" updated successfully!`);
    setModalVisible(false);
  };

  // Filter list
  const filteredList = templates.filter(
    (t) =>
      t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.body.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper to highlight tags in preview text
  const renderFormattedBody = (text, isTruncated = false) => {
    const displayText = isTruncated && text.length > 130 ? `${text.slice(0, 130)}...` : text;
    const parts = displayText.split(/(\{\{[a-zA-Z0-9_]+\}\})/g);

    return (
      <Text style={styles.bodyText}>
        {parts.map((part, index) => {
          if (part.startsWith('{{') && part.endsWith('}}')) {
            return (
              <Text key={index} style={styles.tagHighlight}>
                {part}
              </Text>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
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
              Email Template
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
            <Text style={styles.cardSectionTitle}>Email Template</Text>
            <View style={styles.entriesBadge}>
              <Text style={styles.entriesLabel}>Show</Text>
              <View style={styles.entriesNumberBox}>
                <Text style={styles.entriesNumberText}>25</Text>
              </View>
              <Text style={styles.entriesLabel}>entries</Text>
            </View>
          </View>

          
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search event"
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

          
          <View style={styles.viewToggleBar}>
            <Text style={styles.showingCountText}>
              Showing {filteredList.length} of {templates.length} entries
            </Text>
            <View style={styles.toggleBtnGroup}>
              <TouchableOpacity
                style={[styles.toggleBtn, viewMode === 'cards' && styles.toggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="grid-outline"
                  size={13}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[styles.toggleBtnText, viewMode === 'cards' && styles.toggleBtnTextActive]}
                >
                  Cards
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, viewMode === 'table' && styles.toggleBtnActive]}
                onPress={() => setViewMode('table')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="list-outline"
                  size={13}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[styles.toggleBtnText, viewMode === 'table' && styles.toggleBtnTextActive]}
                >
                  Table
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          
          {filteredList.length === 0 && (
            <View style={styles.emptyBox}>
              <Ionicons name="mail-outline" size={40} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No Email Templates Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search query</Text>
            </View>
          )}

          
          {viewMode === 'cards' && filteredList.length > 0 && (
            <View style={styles.cardsWrapper}>
              {filteredList.map((item) => {
                const isExpanded = expandedBodyId === item.id;
                return (
                  <View key={item.id} style={styles.templateCard}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.categoryBadge}>
                        <Ionicons name="mail-unread-outline" size={12} color="#0B3B82" />
                        <Text style={styles.categoryBadgeText}>{item.category}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.actionBtnSquare}
                        onPress={() => handleOpenEdit(item)}
                        activeOpacity={0.7}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="pencil-outline" size={15} color="#3B82F6" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.cardSubjectTitle}>{item.subject}</Text>

                    <View style={styles.cardBodyBox}>
                      {renderFormattedBody(item.body, !isExpanded)}
                    </View>

                    {item.body.length > 130 && (
                      <TouchableOpacity
                        style={styles.readMoreBtn}
                        onPress={() => setExpandedBodyId(isExpanded ? null : item.id)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.readMoreBtnText}>
                          {isExpanded ? 'Show less' : 'Read full template'}
                        </Text>
                        <Ionicons
                          name={isExpanded ? 'chevron-up' : 'chevron-down'}
                          size={13}
                          color="#0B3B82"
                        />
                      </TouchableOpacity>
                    )}

                    {item.tags && item.tags.length > 0 && (
                      <View style={styles.tagsRow}>
                        <Text style={styles.tagsHeaderLabel}>Placeholders:</Text>
                        <View style={styles.tagsContainer}>
                          {item.tags.map((tg, i) => (
                            <View key={i} style={styles.tagChipMini}>
                              <Text style={styles.tagChipMiniText}>{tg}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          
          {viewMode === 'table' && filteredList.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.horizontalScroll}>
              <View style={styles.tableBox}>
                
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.tableColHeader, { width: 140 }]}>Category</Text>
                  <Text style={[styles.tableColHeader, { width: 160 }]}>Subject</Text>
                  <Text style={[styles.tableColHeader, { width: 360 }]}>Body</Text>
                  <Text style={[styles.tableColHeader, { width: 70, textAlign: 'center' }]}>Action</Text>
                </View>

                
                {filteredList.map((item, index) => (
                  <View
                    key={item.id}
                    style={[styles.tableRow, index % 2 === 1 && { backgroundColor: '#F8FAFC' }]}
                  >
                    <View style={[{ width: 140, paddingRight: 8 }]}>
                      <Text style={styles.tableCategoryText}>{item.category}</Text>
                    </View>
                    <View style={[{ width: 160, paddingRight: 8 }]}>
                      <Text style={styles.tableSubjectText}>{item.subject}</Text>
                    </View>
                    <View style={[{ width: 360, paddingRight: 8 }]}>
                      {renderFormattedBody(item.body, false)}
                    </View>
                    <View style={[{ width: 70, alignItems: 'center', justifyContent: 'center' }]}>
                      <TouchableOpacity
                        style={styles.actionBtnSquare}
                        onPress={() => handleOpenEdit(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="pencil-outline" size={15} color="#3B82F6" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}

          
          <View style={styles.paginationBar}>
            <Text style={styles.paginationInfo}>
              Showing 1 to {filteredList.length} of {templates.length} entries
            </Text>
            <View style={styles.pageButtons}>
              <TouchableOpacity style={styles.pageArrow} disabled>
                <Ionicons name="chevron-back" size={14} color="#94A3B8" />
              </TouchableOpacity>
              <View style={styles.pageNumberActive}>
                <Text style={styles.pageNumberActiveText}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageArrow} disabled>
                <Ionicons name="chevron-forward" size={14} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Edit Email Template</Text>
                <Text style={styles.modalSubtitle}>{editingItem?.category}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Category</Text>
                <View style={styles.readOnlyInput}>
                  <Ionicons name="lock-closed-outline" size={14} color="#64748B" style={{ marginRight: 6 }} />
                  <Text style={styles.readOnlyInputText}>{editingItem?.category}</Text>
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Subject <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={styles.formInput}
                  value={subject}
                  onChangeText={setSubject}
                  placeholder="Enter email subject"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Available Dynamic Placeholders</Text>
                <Text style={styles.formHelperText}>
                  Tap any placeholder chip below to insert it into the email body:
                </Text>
                <View style={styles.chipsContainer}>
                  {[
                    '{{username}}',
                    '{{otp}}',
                    '{{link}}',
                    '{{app_name}}',
                    '{{app_email}}',
                    '{{app_contact_number}}',
                    '{{transaction_no}}',
                    '{{ticket_number}}',
                  ].map((tag) => (
                    <TouchableOpacity
                      key={tag}
                      style={styles.tagChipButton}
                      onPress={() => handleInsertTag(tag)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="add-circle-outline" size={13} color="#0B3B82" />
                      <Text style={styles.tagChipButtonText}>{tag}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Email Body Content <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.formInput, styles.multilineInput]}
                  value={body}
                  onChangeText={setBody}
                  placeholder="Enter email body template..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalCancel}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.btnModalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnModalSaveGreen}
                onPress={handleSave}
                activeOpacity={0.85}
              >
                <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.btnModalSaveGreenText}>Update Template</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardSectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  entriesLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  entriesNumberBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#F8FAFC',
  },
  entriesNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },

  /* SEARCH BOX */
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 4,
  },

  /* VIEW TOGGLE */
  viewToggleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  showingCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  toggleBtnGroup: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 7,
    padding: 2,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    gap: 4,
  },
  toggleBtnActive: {
    backgroundColor: '#E0E7FF',
  },
  toggleBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  toggleBtnTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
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

  /* CARDS VIEW */
  cardsWrapper: {
    gap: 12,
  },
  templateCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  actionBtnSquare: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardSubjectTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  cardBodyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bodyText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
  },
  tagHighlight: {
    color: '#0B3B82',
    backgroundColor: '#DBEAFE',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  readMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
  },
  readMoreBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
  },
  tagsRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  tagsHeaderLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChipMini: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  tagChipMiniText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1D4ED8',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },

  /* TABLE VIEW */
  horizontalScroll: {
    marginHorizontal: -4,
  },
  tableBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tableColHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
  },
  tableCategoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  tableSubjectText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },

  /* PAGINATION */
  paginationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  paginationInfo: {
    fontSize: 11,
    color: '#64748B',
  },
  pageButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageArrow: {
    width: 26,
    height: 26,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  pageNumberActive: {
    width: 26,
    height: 26,
    borderRadius: 5,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageNumberActiveText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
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
    maxWidth: 420,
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
  formGroup: {
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  formHelperText: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 8,
  },
  requiredStar: {
    color: '#DC2626',
  },
  readOnlyInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  readOnlyInputText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  multilineInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#93C5FD',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagChipButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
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
