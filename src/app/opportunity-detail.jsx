import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  StatusBar,
  Linking,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALL_SHARE_OPPORTUNITIES } from '../constants/opportunitiesData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function OpportunityDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id, title, slug } = useLocalSearchParams();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  // Find job post
  const opportunity =
    ALL_SHARE_OPPORTUNITIES.find((j) => j.id === id || j.slug === slug) ||
    ALL_SHARE_OPPORTUNITIES[0];

  const handleApply = async () => {
    if (opportunity.postLink) {
      try {
        const can = await Linking.canOpenURL(opportunity.postLink);
        if (can) {
          await Linking.openURL(opportunity.postLink);
          return;
        }
      } catch (e) {
        // Fallback
      }
    }
    Alert.alert(
      'Apply for Opportunity',
      `Submit your resume for "${opportunity.title}" at ${opportunity.company}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply Online',
          onPress: () => {
            Alert.alert(
              'Application Received',
              `Your application for ${opportunity.title} has been logged and sent to university placement cell.`
            );
          },
        },
      ]
    );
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
          <Text style={styles.topBarSubtitle}>OPPORTUNITY DETAILS</Text>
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
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 50 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeaderRow}>
            <Image source={opportunity.companyLogo} style={styles.companyLogo} resizeMode="contain" />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.jobTitle}>{opportunity.title}</Text>
              <Text style={styles.companyName}>{opportunity.company}</Text>
            </View>
          </View>

          {/* Badges Row */}
          <View style={styles.badgeRow}>
            <View style={styles.badgePill}>
              <Ionicons name="pricetag-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
              <Text style={styles.badgeText}>{opportunity.category}</Text>
            </View>
            <View style={styles.badgePill}>
              <Ionicons name="briefcase-outline" size={12} color="#334155" style={{ marginRight: 4 }} />
              <Text style={styles.badgeText}>{opportunity.employeeStatus}</Text>
            </View>
            <View style={[styles.badgePill, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="cash-outline" size={12} color="#15803D" style={{ marginRight: 4 }} />
              <Text style={[styles.badgeText, { color: '#15803D', fontWeight: '700' }]}>{opportunity.salary}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Quick Meta Grid */}
          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={15} color="#64748B" style={{ marginRight: 6 }} />
              <Text style={styles.metaText}>{opportunity.location}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={15} color="#D97706" style={{ marginRight: 6 }} />
              <Text style={[styles.metaText, { color: '#B45309', fontWeight: '600' }]}>
                Deadline: {opportunity.applicationDeadline}
              </Text>
            </View>
          </View>
        </View>

        {/* Compensation & Benefits */}
        {opportunity.compensation && (
          <View style={styles.contentSection}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="gift-outline" size={17} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Compensation & Benefits</Text>
            </View>
            <Text style={styles.sectionBodyText}>{opportunity.compensation}</Text>
          </View>
        )}

        {/* Context */}
        {opportunity.jobContext && (
          <View style={styles.contentSection}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="document-text-outline" size={17} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Context & Overview</Text>
            </View>
            <Text style={styles.sectionBodyText}>{opportunity.jobContext}</Text>
          </View>
        )}

        {/* Responsibility */}
        {opportunity.jobResponsibility && (
          <View style={styles.contentSection}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="list-outline" size={17} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Key Responsibilities</Text>
            </View>
            <Text style={styles.sectionBodyText}>{opportunity.jobResponsibility}</Text>
          </View>
        )}

        {/* Educational Requirements */}
        {opportunity.educationalRequirements && (
          <View style={styles.contentSection}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="school-outline" size={17} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Educational Requirements</Text>
            </View>
            <Text style={styles.sectionBodyText}>{opportunity.educationalRequirements}</Text>
          </View>
        )}

        {/* Additional Requirements */}
        {opportunity.additionalRequirements && (
          <View style={styles.contentSection}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="checkmark-circle-outline" size={17} color="#0B3B82" style={{ marginRight: 8 }} />
              <Text style={styles.sectionTitle}>Additional Requirements</Text>
            </View>
            <Text style={styles.sectionBodyText}>{opportunity.additionalRequirements}</Text>
          </View>
        )}

        {/* Apply CTA Bar */}
        <View style={styles.ctaBox}>
          <TouchableOpacity
            style={styles.applyBtn}
            onPress={handleApply}
            activeOpacity={0.88}
          >
            <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.applyBtnText}>Apply Now</Text>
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
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  companyLogo: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
  },
  jobTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 13,
    color: '#64748B',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },
  metaGrid: {
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    color: '#334155',
  },
  contentSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  sectionBodyText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 20,
  },
  ctaBox: {
    marginTop: 10,
  },
  applyBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
