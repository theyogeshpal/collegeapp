import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RECIPIENT_TYPES } from '../../constants/subscriptionNewsletterData';
import { adminDashboardApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SendSubscriptionEmailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [templateDropdownOpen, setTemplateDropdownOpen] = useState(false);

  const [selectedType, setSelectedType] = useState('All Alumni');
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);

  const [isSending, setIsSending] = useState(false);

  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminDashboardApi.getAdminSubscriptionTemplates();
      if (res && res.data && Array.isArray(res.data) && res.data.length > 0) {
        setTemplates(res.data);
        setSelectedTemplate(res.data[0].name || res.data[0].subject || 'Default Template');
        setSelectedTemplateId(res.data[0].id);
      } else {
        setTemplates([]);
        setSelectedTemplate('');
        setSelectedTemplateId(null);
      }
    } catch (err) {
      console.warn('[SendSubscriptionEmail] Template error:', err);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleSend = () => {
    if (!selectedType) {
      Alert.alert('Required', 'Please select a recipient group.');
      return;
    }

    Alert.alert(
      'Confirm Dispatch',
      `Are you sure you want to send template "${selectedTemplate || 'Default'}" to "${selectedType}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Now',
          onPress: async () => {
            try {
              setIsSending(true);
              const payload = {
                template_id: selectedTemplateId,
                recipient_type: selectedType,
              };
              const res = await adminDashboardApi.sendAdminSubscriptionEmail(payload);
              if (res && res.success !== false) {
                Alert.alert(
                  'Success',
                  res.message || `Subscription email has been successfully queued and sent to ${selectedType}.`
                );
              } else {
                Alert.alert('Error', res?.message || 'Failed to dispatch email.');
              }
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to dispatch email.');
            } finally {
              setIsSending(false);
            }
          },
        },
      ]
    );
  };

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
            <Text style={styles.headerTitle}>Subscription Email Send</Text>
            <Text style={styles.headerSub}>
              Compose and dispatch bulk or targeted newsletter emails
            </Text>
          </View>

          <View style={styles.badgePill}>
            <Ionicons name="paper-plane-outline" size={13} color="#93C5FD" />
            <Text style={styles.badgePillText}>Dispatch</Text>
          </View>
        </View>
      </View>

      
      <View style={styles.subTabsRow}>
        <TouchableOpacity
          style={styles.subTabItem}
          onPress={() => router.replace('/admin/manage-subscribers')}
        >
          <Ionicons
            name="mail-outline"
            size={13}
            color="#475569"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.subTabItemText}>Subscriber Email</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.subTabItem}
          onPress={() => router.replace('/admin/manage-email-templates')}
        >
          <Ionicons
            name="document-text-outline"
            size={13}
            color="#475569"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.subTabItemText}>Email Templates</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.subTabItem, styles.subTabItemActive]}>
          <Ionicons
            name="paper-plane"
            size={13}
            color="#FFFFFF"
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.subTabItemText, styles.subTabItemTextActive]}>
            Send Mail
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.mainScrollView}
        contentContainerStyle={styles.scrollBodyContainer}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.dispatchCard}>
          <View style={styles.dispatchCardHeader}>
            <View style={styles.dispatchIconCircle}>
              <Ionicons name="paper-plane" size={16} color="#0B3B82" />
            </View>
            <Text style={styles.dispatchCardTitle}>Subscription Email Send</Text>
          </View>

          
          <View style={{ marginBottom: 16 }}>
            <Text style={styles.formLabel}>
              Select Template <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.formSelectBox}
              onPress={() => {
                setTemplateDropdownOpen(!templateDropdownOpen);
                setTypeDropdownOpen(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.formSelectText} numberOfLines={1}>
                {selectedTemplate}
              </Text>
              <Ionicons
                name={templateDropdownOpen ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#64748B"
              />
            </TouchableOpacity>

            {templateDropdownOpen && (
              <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                {templates.length === 0 ? (
                  <ScrollView style={[styles.dropdownMenuItem, { paddingVertical: 12 }, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    <Text style={{ fontSize: 13, color: '#94A3B8' }}>No templates found</Text>
                  </ScrollView>
                ) : (
                  templates.map((t) => (
                    <TouchableOpacity
                      key={t.id}
                      style={[
                        styles.dropdownMenuItem,
                        selectedTemplateId === t.id && styles.dropdownMenuItemActive,
                      ]}
                      onPress={() => {
                        setSelectedTemplate(t.name || t.subject);
                        setSelectedTemplateId(t.id);
                        setTemplateDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownMenuItemText,
                          selectedTemplateId === t.id && styles.dropdownMenuItemTextActive,
                        ]}
                      >
                        {t.name || t.subject}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            )}
          </View>

          
          <View style={{ marginBottom: 20 }}>
            <Text style={styles.formLabel}>
              Select Type <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.formSelectBox}
              onPress={() => {
                setTypeDropdownOpen(!typeDropdownOpen);
                setTemplateDropdownOpen(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.formSelectText}>{selectedType}</Text>
              <Ionicons
                name={typeDropdownOpen ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#64748B"
              />
            </TouchableOpacity>

            {typeDropdownOpen && (
              <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                {RECIPIENT_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.dropdownMenuItem,
                      selectedType === type && styles.dropdownMenuItemActive,
                    ]}
                    onPress={() => {
                      setSelectedType(type);
                      setTypeDropdownOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownMenuItemText,
                        selectedType === type && styles.dropdownMenuItemTextActive,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>

          
          <View style={styles.cardFooterActionRow}>
            <TouchableOpacity
              style={styles.btnSend}
              onPress={handleSend}
              disabled={isSending}
              activeOpacity={0.85}
            >
              <Ionicons name="paper-plane" size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.btnSendText}>
                {isSending ? 'Sending...' : 'Send'}
              </Text>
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

  /* SUB TABS ROW */
  subTabsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 8,
  },
  subTabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
  },
  subTabItemActive: {
    backgroundColor: '#0B3B82',
  },
  subTabItemText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  subTabItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  /* MAIN SCROLL */
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 16,
    paddingBottom: 36,
    alignItems: 'center',
  },
  dispatchCard: {
    width: '100%',
    maxWidth: 600,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  dispatchCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10,
  },
  dispatchIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dispatchCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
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
  formSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 40,
  },
  formSelectText: {
    fontSize: 13,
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownMenuItemText: {
    fontSize: 12.5,
    color: '#334155',
  },
  dropdownMenuItemTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },

  cardFooterActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  btnSend: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 22,
    paddingVertical: 9,
    borderRadius: 6,
  },
  btnSendText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
