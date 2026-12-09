import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  StatusBar,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { campaignApi } from '../services/api/campaignApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CampaignsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [campaigns, setCampaigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [campaignsRes, categoriesRes] = await Promise.all([
        campaignApi.getCampaigns(selectedCategory ? { category_id: selectedCategory } : {}),
        campaignApi.getCategories(),
      ]);

      const items = campaignsRes?.data || [];
      setCampaigns(Array.isArray(items) ? items : []);

      const cats = categoriesRes?.data || [];
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (err) {
      console.warn('Failed to load campaigns data:', err);
      setCampaigns([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredCampaigns = useMemo(() => {
    if (!searchQuery.trim()) return campaigns;
    const q = searchQuery.toLowerCase().trim();
    return campaigns.filter(
      (c) =>
        (c.title && c.title.toLowerCase().includes(q)) ||
        (c.details && c.details.toLowerCase().includes(q)) ||
        (c.location && c.location.toLowerCase().includes(q)) ||
        (c.category && c.category.toLowerCase().includes(q))
    );
  }, [campaigns, searchQuery]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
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
            <Text style={styles.headerTitle}>Fundraising Campaigns</Text>
            <Text style={styles.headerSub}>Endowments & Student Scholarships</Text>
          </View>

          <TouchableOpacity
            style={styles.myDonationsBtn}
            onPress={() => router.push('/my-donations')}
            activeOpacity={0.7}
          >
            <Ionicons name="receipt-outline" size={14} color="#C89933" style={{ marginRight: 4 }} />
            <Text style={styles.myDonationsBtnText}>My Giving</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.searchBar}>
          <Ionicons name="search" size={17} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search campaigns, labs, or scholarships..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          <TouchableOpacity
            style={[styles.catChip, selectedCategory === null && styles.catChipActive]}
            onPress={() => setSelectedCategory(null)}
            activeOpacity={0.8}
          >
            <Text style={[styles.catChipText, selectedCategory === null && styles.catChipTextActive]}>
              All Causes
            </Text>
          </TouchableOpacity>

          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.catChip, selectedCategory === cat.id && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.catChipText, selectedCategory === cat.id && styles.catChipTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            colors={['#0B3B82']}
            tintColor="#0B3B82"
          />
        }
      >
        
        <View style={styles.appealBanner}>
          <View style={styles.appealIconBox}>
            <Ionicons name="heart-circle" size={32} color="#0B3B82" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.appealTitle}>Support VCSG UUHF Development</Text>
            <Text style={styles.appealSub}>
              Direct institutional contributions empower Himalayan biodiversity research, student financial aid, and campus facilities.
            </Text>
          </View>
        </View>

        
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0B3B82" />
            <Text style={styles.loadingText}>Loading university campaigns...</Text>
          </View>
        ) : filteredCampaigns.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="heart-dislike-outline" size={42} color="#CBD5E1" />
            </View>
            <Text style={styles.emptyTitle}>No Campaigns Found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery
                ? `No fundraising campaigns match "${searchQuery}".`
                : 'There are currently no active public campaigns in this category.'}
            </Text>
          </View>
        ) : (
          filteredCampaigns.map((camp) => {
            const pct = Math.min(100, camp.percentage || 0);

            return (
              <TouchableOpacity
                key={camp.id}
                style={styles.card}
                onPress={() => router.push(`/campaign-detail?id=${camp.id}`)}
                activeOpacity={0.9}
              >
                
                <View style={styles.cardImageContainer}>
                  <Image source={{ uri: camp.image }} style={styles.cardImage} resizeMode="cover" />
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{camp.category}</Text>
                  </View>

                  {camp.days_left !== null && (
                    <View style={styles.daysBadge}>
                      <Ionicons name="time-outline" size={12} color="#FFFFFF" style={{ marginRight: 3 }} />
                      <Text style={styles.daysBadgeText}>
                        {camp.days_left > 0 ? `${camp.days_left}d left` : 'Completed'}
                      </Text>
                    </View>
                  )}
                </View>

                
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {camp.title}
                  </Text>

                  <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                    <Text style={styles.locationText} numberOfLines={1}>
                      {camp.location}
                    </Text>
                  </View>

                  <Text style={styles.cardShortDetails} numberOfLines={2}>
                    {camp.short_details}
                  </Text>

                  
                  <View style={styles.progressSection}>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
                    </View>

                    <View style={styles.progressStatsRow}>
                      <View>
                        <Text style={styles.raisedAmountText}>{camp.raised_formatted}</Text>
                        <Text style={styles.goalSubText}>raised of {camp.goal_formatted}</Text>
                      </View>
                      <View style={styles.percentagePill}>
                        <Text style={styles.percentagePillText}>{pct}%</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.donorsCountText}>{camp.donors_count}</Text>
                        <Text style={styles.donorsSubText}>Donors</Text>
                      </View>
                    </View>
                  </View>

                  
                  <View style={styles.cardActionsRow}>
                    <TouchableOpacity
                      style={styles.detailsBtn}
                      onPress={() => router.push(`/campaign-detail?id=${camp.id}`)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.detailsBtnText}>View Details</Text>
                      <Ionicons name="arrow-forward" size={13} color="#0B3B82" style={{ marginLeft: 4 }} />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.donateBtn}
                      onPress={() => router.push(`/campaign-detail?id=${camp.id}&donate=1`)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="heart" size={14} color="#FFFFFF" style={{ marginRight: 5 }} />
                      <Text style={styles.donateBtnText}>Contribute</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
    marginBottom: 12,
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
  myDonationsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  myDonationsBtnText: {
    color: '#C89933',
    fontSize: 11.5,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#FFFFFF',
    padding: 0,
  },
  categoryScroll: {
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  catChipActive: {
    backgroundColor: '#FFFFFF',
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#93C5FD',
  },
  catChipTextActive: {
    color: '#071D3F',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 16,
  },
  appealBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  appealIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appealTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0B3B82',
    marginBottom: 2,
  },
  appealSub: {
    fontSize: 11.5,
    color: '#334155',
    lineHeight: 16,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: '#64748B',
  },
  emptyContainer: {
    paddingVertical: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardImageContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
    backgroundColor: '#E2E8F0',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(7, 29, 63, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  daysBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  daysBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  cardBody: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 22,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 12,
    color: '#64748B',
  },
  cardShortDetails: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 14,
  },
  progressSection: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#0B3B82',
  },
  progressStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  raisedAmountText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
  },
  goalSubText: {
    fontSize: 10.5,
    color: '#64748B',
  },
  percentagePill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  percentagePillText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#0B3B82',
  },
  donorsCountText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
  },
  donorsSubText: {
    fontSize: 10.5,
    color: '#64748B',
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#0B3B82',
    paddingVertical: 10,
    borderRadius: 8,
  },
  detailsBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
  },
  donateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 10,
    borderRadius: 8,
  },
  donateBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
