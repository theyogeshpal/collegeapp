import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';
import { adminDashboardApi, alumniApi } from '../../services/api';
import { LIVE_ALUMNI_DIRECTORY_RECORDS } from '../../constants/directoryData';
import {
  NOTABLE_ALUMNI_DATA,
  SHINING_ALUMNI_DATA,
  AWARD_ALUMNI_DATA,
  GLOBAL_ALUMNI_DATA,
  COLLEGES_DATA,
  HORTICULTURE_COLLEGE_DATA,
  AGRICULTURE_COLLEGE_DATA,
  FORESTRY_COLLEGE_DATA,
} from '../../constants/alumniData';
import AlumniHeaderHero from '../../components/alumni/AlumniHeaderHero';
import AlumniTabsBar from '../../components/alumni/AlumniTabsBar';
import AlumniCard from '../../components/alumni/AlumniCard';
import AppHeaderBar from '../../components/common/AppHeaderBar';

const KNOWN_ALUMNI_PHOTOS = {
  'taru negi': 'https://alumni.nccfdemo.com/storage/uploads/user/9581743231745.jpg',
  'tarunegi12@gmail.com': 'https://alumni.nccfdemo.com/storage/uploads/user/9581743231745.jpg',
  'dr.  manuj awasthi': 'https://alumni.nccfdemo.com/storage/uploads/user/2301767369769.jpg',
  'dr. manuj awasthi': 'https://alumni.nccfdemo.com/storage/uploads/user/2301767369769.jpg',
  'dr uday bhanu pratap': 'https://alumni.nccfdemo.com/storage/uploads/user/3951743226808.jpg',
  'dr. pankaj lal': 'https://alumni.nccfdemo.com/storage/uploads/user/2371762508160.jpeg',
  'pankaj lal': 'https://alumni.nccfdemo.com/storage/uploads/user/2371762508160.jpeg',
  'ruchin negi': 'https://alumni.nccfdemo.com/storage/uploads/notable_alumni/9701743573236.jpg',
  'dr. purnita raturi': 'https://alumni.nccfdemo.com/storage/uploads/awards/6161743423753.jpg',
  'dr purnita raturi': 'https://alumni.nccfdemo.com/storage/uploads/awards/6161743423753.jpg',
  'dr. baishali mishra': 'https://alumni.nccfdemo.com/storage/uploads/awards/6661743424679.jpg',
  'baishali mishra': 'https://alumni.nccfdemo.com/storage/uploads/awards/6661743424679.jpg',
};

const resolveAlumniAvatar = (item) => {
  const name = item.name?.toLowerCase()?.trim();
  if (name === 'shivang' || item.email?.toLowerCase().includes('shivang')) {
    return null;
  }
  if (typeof item.badge_url === 'string' && item.badge_url.startsWith('http')) {
    return { uri: item.badge_url };
  }
  if (typeof item.avatar === 'string' && item.avatar.startsWith('http')) {
    return { uri: item.avatar };
  }
  if (typeof item.image === 'string' && item.image.startsWith('http')) {
    return { uri: item.image };
  }
  if (name && KNOWN_ALUMNI_PHOTOS[name]) {
    return { uri: KNOWN_ALUMNI_PHOTOS[name] };
  }
  return null;
};

export default function AlumniScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('directory'); // directory | notable | shining | award | global | colleges
  const [searchQuery, setSearchQuery] = useState('');

  const [directoryList, setDirectoryList] = useState(LIVE_ALUMNI_DIRECTORY_RECORDS);
  const [notableSections, setNotableSections] = useState(NOTABLE_ALUMNI_DATA.sections);
  const [shiningSections, setShiningSections] = useState(SHINING_ALUMNI_DATA.sections);
  const [awardSections, setAwardSections] = useState(AWARD_ALUMNI_DATA.sections);

  useEffect(() => {
    let isMounted = true;

    // Fetch Live Alumni Directory
    alumniApi.getAlumniDirectory()
      .then((res) => {
        if (!isMounted) return;
        const raw = res?.data || res || [];
        const items = Array.isArray(raw) ? raw : (raw?.data || []);
        if (items.length > 0) {
          const mapped = items.map((al, idx) => ({
            id: String(al.id || idx),
            name: al.name || `${al.first_name || ''} ${al.last_name || ''}`.trim() || 'Alumni Member',
            batch: al.batch_name ? `Batch of ${al.batch_name}` : (al.batch ? `Batch of ${al.batch}` : 'VCSG Alumni'),
            tag: al.course || al.degree || al.discipline || 'Graduate',
            description: al.designation ? `${al.designation}${al.company ? ` at ${al.company}` : ''}` : (al.college || 'VCSG UUHF Alumni'),
            college: al.college || 'College of Horticulture, Bharsar',
            image: resolveAlumniAvatar(al),
          }));
          setDirectoryList(mapped);
        }
      })
      .catch(() => {});
    adminDashboardApi.getAdminNotableAlumni()
      .then((res) => {
        if (!isMounted) return;
        const raw = res?.data || res || [];
        const list = Array.isArray(raw) ? raw : (raw?.data || []);
        if (list.length > 0) {
          const grouped = {};
          list.forEach((item, idx) => {
            const cat = item.type || item.category || 'Distinguished Alumni';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push({
              id: String(item.id || idx),
              name: item.name || '',
              batch: item.batch_name ? `Batch of ${item.batch_name}` : (item.batch || ''),
              tag: cat,
              description: item.description || '',
              image: resolveAlumniAvatar(item),
              college: item.college || 'VCSG UUHF',
            });
          });
          const sections = Object.keys(grouped).map((cat) => ({
            category: cat,
            icon: 'star',
            featuredCount: `${grouped[cat].length} Featured`,
            alumni: grouped[cat],
          }));
          setNotableSections(sections);
        }
      })
      .catch(() => {});

    adminDashboardApi.getAdminShiningAlumni()
      .then((res) => {
        if (!isMounted) return;
        const raw = res?.data || res || [];
        const list = Array.isArray(raw) ? raw : (raw?.data || []);
        if (list.length > 0) {
          const grouped = {};
          list.forEach((item, idx) => {
            const cat = item.type || item.category || 'Young Achievers';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push({
              id: String(item.id || idx),
              name: item.name || '',
              batch: item.batch_name ? `Batch of ${item.batch_name}` : (item.batch || ''),
              tag: cat,
              description: item.description || '',
              image: resolveAlumniAvatar(item),
              college: item.college || 'VCSG UUHF',
            });
          });
          const sections = Object.keys(grouped).map((cat) => ({
            category: cat,
            icon: 'ribbon',
            featuredCount: `${grouped[cat].length} Featured`,
            alumni: grouped[cat],
          }));
          setShiningSections(sections);
        }
      })
      .catch(() => {});

    adminDashboardApi.getAdminAwards()
      .then((res) => {
        if (!isMounted) return;
        const raw = res?.data || res || [];
        const list = Array.isArray(raw) ? raw : (raw?.data || []);
        if (list.length > 0) {
          const grouped = {};
          list.forEach((item, idx) => {
            const cat = item.award_category || item.category || 'National Honors';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push({
              id: String(item.id || idx),
              name: item.recipient_name || item.name || '',
              batch: item.batch_name ? `Batch of ${item.batch_name}` : (item.batch || ''),
              tag: cat,
              description: item.citation || item.description || '',
              image: resolveAlumniAvatar(item),
              college: item.college || 'VCSG UUHF',
            });
          });
          const sections = Object.keys(grouped).map((cat) => ({
            category: cat,
            icon: 'trophy',
            featuredCount: `${grouped[cat].length} Featured`,
            alumni: grouped[cat],
          }));
          setAwardSections(sections);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredNotable = useMemo(() => {
    if (!searchQuery.trim()) return notableSections;
    const q = searchQuery.toLowerCase();
    return notableSections
      .map((sec) => ({
        ...sec,
        alumni: (sec.alumni || []).filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q) ||
            a.batch.toLowerCase().includes(q)
        ),
      }))
      .filter((sec) => sec.alumni.length > 0);
  }, [searchQuery, notableSections]);

  const filteredDirectory = useMemo(() => {
    if (!searchQuery.trim()) return directoryList;
    const q = searchQuery.toLowerCase();
    return directoryList.filter(
      (a) =>
        (a.name || '').toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q) ||
        (a.batch || '').toLowerCase().includes(q) ||
        (a.tag || '').toLowerCase().includes(q) ||
        (a.college || '').toLowerCase().includes(q)
    );
  }, [searchQuery, directoryList]);

  const filteredShining = useMemo(() => {
    if (!searchQuery.trim()) return shiningSections;
    const q = searchQuery.toLowerCase();
    return shiningSections
      .map((sec) => ({
        ...sec,
        alumni: (sec.alumni || []).filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q) ||
            a.batch.toLowerCase().includes(q)
        ),
      }))
      .filter((sec) => sec.alumni.length > 0);
  }, [searchQuery, shiningSections]);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      
      <AppHeaderBar />

      
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={17} color={COLORS.textMuted} style={styles.searchIcon} />
          <TextInput
            placeholder="Search alumni by name, batch, company..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      
      <AlumniTabsBar activeTab={activeTab} onSelectTab={setActiveTab} />

      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        
        {/* TAB: ALUMNI DIRECTORY */}
        {activeTab === 'directory' && (
          <View>
            <AlumniHeaderHero
              badge1="VCSG UUHF"
              badge2="MEMBER DIRECTORY"
              title="Alumni Directory"
              subtitle="Connect with graduates, scholars, and professionals across all batches and campuses of Uttarakhand University of Horticulture & Forestry."
              breadcrumb="Home / Alumni / Directory"
              rightIcon="people"
              rightTag="DIRECTORY"
            />

            {/* Direct Action Banner to Dedicated Directory with Filters & Table View */}
            <View style={styles.directoryBannerCard}>
              <View style={styles.directoryBannerInfo}>
                <Ionicons name="search" size={20} color="#0B3B82" />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.directoryBannerTitle}>Advanced Directory & Filters</Text>
                  <Text style={styles.directoryBannerSubtitle}>
                    Filter by passing year, discipline, department, or view tabular layout.
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.directoryBannerBtn}
                onPress={() => router.push('/alumni-directory')}
                activeOpacity={0.8}
              >
                <Text style={styles.directoryBannerBtnText}>Open Full Directory Screen</Text>
                <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.sectionWrap}>
              <View style={styles.categoryBlock}>
                <View style={styles.categoryHeaderRow}>
                  <View style={styles.categoryTitleRow}>
                    <Ionicons name="people" size={16} color="#0B3B82" />
                    <Text style={styles.categoryTitleText}>
                      {searchQuery
                        ? `Search Results (${filteredDirectory.length})`
                        : `All Verified Members (${filteredDirectory.length})`}
                    </Text>
                  </View>
                  <View style={styles.featuredBadge}>
                    <Ionicons name="checkmark-circle" size={12} color="#059669" />
                    <Text style={[styles.featuredBadgeText, { color: '#059669' }]}>Directory</Text>
                  </View>
                </View>

                {filteredDirectory.length === 0 ? (
                  <View style={styles.emptyStateBox}>
                    <Ionicons name="search-outline" size={32} color="#94A3B8" />
                    <Text style={styles.emptyStateTitle}>No Members Found</Text>
                    <Text style={styles.emptyStateSubtitle}>
                      No alumni matched "{searchQuery}". Try a different keyword or clear search.
                    </Text>
                  </View>
                ) : (
                  filteredDirectory.map((alum) => (
                    <AlumniCard
                      key={alum.id}
                      alumnus={{
                        id: alum.id,
                        name: alum.name,
                        batch: alum.batch,
                        tag: alum.tag || 'Graduate',
                        description: alum.description || alum.college || 'VCSG UUHF Alumni',
                        college: alum.college,
                        image: alum.image || (alum.avatar ? (typeof alum.avatar === 'string' ? { uri: alum.avatar } : alum.avatar) : null),
                      }}
                    />
                  ))
                )}
              </View>
            </View>
          </View>
        )}

        {activeTab === 'notable' && (
          <View>
            <AlumniHeaderHero
              badge1={NOTABLE_ALUMNI_DATA.badge1}
              badge2={NOTABLE_ALUMNI_DATA.badge2}
              title={NOTABLE_ALUMNI_DATA.title}
              subtitle={NOTABLE_ALUMNI_DATA.subtitle}
              breadcrumb={NOTABLE_ALUMNI_DATA.breadcrumb}
              rightIcon="ribbon"
              rightTag="DISTINCTION"
            />

            <View style={styles.sectionWrap}>
              {filteredNotable.map((sec, secIdx) => (
                <View key={secIdx} style={styles.categoryBlock}>
                  
                  <View style={styles.categoryHeaderRow}>
                    <View style={styles.categoryTitleRow}>
                      <Ionicons name="star" size={15} color="#F59E0B" />
                      <Text style={styles.categoryTitleText}>{sec.category}</Text>
                    </View>
                    <View style={styles.featuredBadge}>
                      <Ionicons name="person" size={11} color={COLORS.primary} />
                      <Text style={styles.featuredBadgeText}>{sec.featuredCount}</Text>
                    </View>
                  </View>

                  
                  {sec.alumni.map((alum) => (
                    <AlumniCard key={alum.id} alumnus={alum} />
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}

        
        {activeTab === 'shining' && (
          <View>
            <AlumniHeaderHero
              badge1={SHINING_ALUMNI_DATA.badge1}
              badge2={SHINING_ALUMNI_DATA.badge2}
              title={SHINING_ALUMNI_DATA.title}
              subtitle={SHINING_ALUMNI_DATA.subtitle}
              breadcrumb={SHINING_ALUMNI_DATA.breadcrumb}
              rightIcon="school"
              rightTag="BREAKTHROUGH"
            />

            <View style={styles.sectionWrap}>
              {filteredShining.map((sec, secIdx) => (
                <View key={secIdx} style={styles.categoryBlock}>
                  
                  <View style={styles.categoryHeaderRow}>
                    <View style={styles.categoryTitleRow}>
                      <Ionicons name="flash" size={15} color="#D97706" />
                      <Text style={styles.categoryTitleText}>{sec.category}</Text>
                    </View>
                    <View style={styles.featuredBadge}>
                      <Ionicons name="shield-checkmark" size={11} color={COLORS.primary} />
                      <Text style={styles.featuredBadgeText}>{sec.featuredCount}</Text>
                    </View>
                  </View>

                  
                  {sec.alumni.map((alum) => (
                    <AlumniCard key={alum.id} alumnus={alum} />
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}

        
        {activeTab === 'award' && (
          <View>
            <AlumniHeaderHero
              badge1={AWARD_ALUMNI_DATA.badge1}
              badge2={AWARD_ALUMNI_DATA.badge2}
              title={AWARD_ALUMNI_DATA.title}
              subtitle={AWARD_ALUMNI_DATA.subtitle}
              breadcrumb={AWARD_ALUMNI_DATA.breadcrumb}
              rightIcon="trophy"
              rightTag="LAUREATES"
            />

            <View style={styles.sectionWrap}>
              {awardSections.map((sec, secIdx) => (
                <View key={secIdx} style={styles.categoryBlock}>
                  
                  <View style={styles.awardHeaderRow}>
                    <View style={styles.awardTitleRow}>
                      <Ionicons name="ribbon" size={17} color="#D97706" style={{ marginTop: 1.5 }} />
                      <Text style={styles.awardCategoryText}>
                        {sec.category}
                      </Text>
                    </View>
                    <View style={styles.laureateBadge}>
                      <Ionicons name="trophy" size={11} color="#854D0E" />
                      <Text style={styles.laureateBadgeText}>{sec.featuredCount}</Text>
                    </View>
                  </View>

                  {sec.alumni.map((alum) => (
                    <AlumniCard key={alum.id} alumnus={alum} />
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}

        
        {activeTab === 'global' && (
          <View>
            <AlumniHeaderHero
              badge1={GLOBAL_ALUMNI_DATA.badge1}
              badge2={GLOBAL_ALUMNI_DATA.badge2}
              title={GLOBAL_ALUMNI_DATA.title}
              subtitle={GLOBAL_ALUMNI_DATA.subtitle}
              breadcrumb={GLOBAL_ALUMNI_DATA.breadcrumb}
              rightIcon="globe"
              rightTag="WORLD MAP"
            />

            <View style={styles.sectionWrap}>
              
              <View style={styles.statsGrid}>
                {(GLOBAL_ALUMNI_DATA.stats || []).map((st) => (
                  <View key={st.id} style={styles.statCard}>
                    <View style={styles.statIconCircle}>
                      <Ionicons name={st.icon} size={18} color={COLORS.primary} />
                    </View>
                    <Text style={styles.statValue}>{st.value}</Text>
                    <Text style={styles.statLabel}>{st.label}</Text>
                  </View>
                ))}
              </View>

              
              <View style={styles.mapContainerCard}>
                <View style={styles.mapCardHeader}>
                  <View style={styles.mapTitleRow}>
                    <Ionicons name="location" size={16} color={COLORS.primary} />
                    <Text style={styles.mapTitleText}>{GLOBAL_ALUMNI_DATA.mapTitle}</Text>
                  </View>

                  
                  <View style={styles.legendRow}>
                    {(GLOBAL_ALUMNI_DATA.legend || []).map((leg, lIdx) => (
                      <View key={lIdx} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: leg.color }]} />
                        <Text style={styles.legendLabel}>{leg.label}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.legendHint}>
                    <Ionicons name="information-circle-outline" size={11} color={COLORS.textMuted} /> Click on nodes into pins for details
                  </Text>
                </View>

                
                <View style={styles.statesList}>
                  {(GLOBAL_ALUMNI_DATA.statesData || []).map((stNode, sIdx) => (
                    <View key={sIdx} style={styles.stateBlock}>
                      <View style={styles.stateHeader}>
                        <View style={styles.stateLeft}>
                          <Ionicons name="business" size={14} color="#F59E0B" />
                          <Text style={styles.stateName}>{stNode.state}</Text>
                        </View>
                        <View style={styles.stateCountBadge}>
                          <Text style={styles.stateCountText}>{stNode.count} Alumni</Text>
                        </View>
                      </View>

                      
                      <View style={styles.citiesRow}>
                        {stNode.cities.map((ct, cIdx) => (
                          <TouchableOpacity
                            key={cIdx}
                            style={styles.cityChip}
                            onPress={() =>
                              Alert.alert(
                                `${ct.name}, ${stNode.state}`,
                                `${ct.count} Alumni connected in ${ct.name}.`
                              )
                            }
                            activeOpacity={0.7}
                          >
                            <View style={styles.cityDot} />
                            <Text style={styles.cityName}>{ct.name}</Text>
                            <Text style={styles.cityCount}>({ct.count})</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              
              <Text style={styles.subHeadingText}>Regional Chapters & Diaspora</Text>
              {(GLOBAL_ALUMNI_DATA.chapters || []).map((ch, idx) => (
                <View key={idx} style={styles.chapterCard}>
                  <View style={styles.chapterIconWrapper}>
                    <Ionicons name={ch.icon} size={22} color={COLORS.primary} />
                  </View>
                  <View style={styles.chapterInfo}>
                    <View style={styles.chapterHeader}>
                      <Text style={styles.chapterRegion}>{ch.region}</Text>
                      <Text style={styles.chapterCount}>{ch.count}</Text>
                    </View>
                    <Text style={styles.chapterHubs}>Hubs: {ch.hubs}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        
        {activeTab === 'horticulture' && (
          <View>
            <AlumniHeaderHero
              badge1={HORTICULTURE_COLLEGE_DATA.badge1}
              badge2={HORTICULTURE_COLLEGE_DATA.badge2}
              badge2Bg={HORTICULTURE_COLLEGE_DATA.badge2Color}
              title={HORTICULTURE_COLLEGE_DATA.title}
              subtitle={HORTICULTURE_COLLEGE_DATA.subtitle}
              breadcrumb={HORTICULTURE_COLLEGE_DATA.breadcrumb}
              rightIcon={HORTICULTURE_COLLEGE_DATA.rightIcon}
              rightTag={HORTICULTURE_COLLEGE_DATA.rightTag}
            />

            <View style={styles.sectionWrap}>
              
              <View style={styles.collegeActionBar}>
                <View style={styles.collegeMembersPill}>
                  <Ionicons name="people" size={13} color={COLORS.primary} />
                  <Text style={styles.collegeMembersText}>
                    {HORTICULTURE_COLLEGE_DATA.memberCount}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.advancedFilterBtn}
                  onPress={() => Alert.alert('Advanced Filter', 'Filter by Year, Degree, or Specialization')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="options" size={13} color="#FFFFFF" />
                  <Text style={styles.advancedFilterText}>Advanced Filter</Text>
                </TouchableOpacity>
              </View>

              
              {HORTICULTURE_COLLEGE_DATA.alumni.map((alum) => (
                <AlumniCard key={alum.id} alumnus={alum} />
              ))}
            </View>
          </View>
        )}

        
        {activeTab === 'agriculture' && (
          <View>
            <AlumniHeaderHero
              badge1={AGRICULTURE_COLLEGE_DATA.badge1}
              badge2={AGRICULTURE_COLLEGE_DATA.badge2}
              badge2Bg={AGRICULTURE_COLLEGE_DATA.badge2Color}
              title={AGRICULTURE_COLLEGE_DATA.title}
              subtitle={AGRICULTURE_COLLEGE_DATA.subtitle}
              breadcrumb={AGRICULTURE_COLLEGE_DATA.breadcrumb}
              rightIcon={AGRICULTURE_COLLEGE_DATA.rightIcon}
              rightTag={AGRICULTURE_COLLEGE_DATA.rightTag}
            />

            <View style={styles.sectionWrap}>
              
              <View style={styles.collegeActionBar}>
                <View style={styles.collegeMembersPill}>
                  <Ionicons name="people" size={13} color={COLORS.primary} />
                  <Text style={styles.collegeMembersText}>
                    {AGRICULTURE_COLLEGE_DATA.memberCount}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.advancedFilterBtn}
                  onPress={() => Alert.alert('Advanced Filter', 'Filter by Year, Degree, or Specialization')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="options" size={13} color="#FFFFFF" />
                  <Text style={styles.advancedFilterText}>Advanced Filter</Text>
                </TouchableOpacity>
              </View>

              
              <View style={styles.emptyStateCard}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons name="school" size={32} color={COLORS.primary} />
                </View>
                <Text style={styles.emptyHeading}>{AGRICULTURE_COLLEGE_DATA.emptyHeading}</Text>
                <Text style={styles.emptySubtitle}>{AGRICULTURE_COLLEGE_DATA.emptySubtitle}</Text>
                <TouchableOpacity
                  style={styles.emptyActionBtn}
                  onPress={() => setActiveTab('notable')}
                  activeOpacity={0.85}
                >
                  <Ionicons name="search" size={14} color="#FFFFFF" />
                  <Text style={styles.emptyActionText}>{AGRICULTURE_COLLEGE_DATA.emptyActionText}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        
        {activeTab === 'forestry' && (
          <View>
            <AlumniHeaderHero
              badge1={FORESTRY_COLLEGE_DATA.badge1}
              badge2={FORESTRY_COLLEGE_DATA.badge2}
              badge2Bg={FORESTRY_COLLEGE_DATA.badge2Color}
              title={FORESTRY_COLLEGE_DATA.title}
              subtitle={FORESTRY_COLLEGE_DATA.subtitle}
              breadcrumb={FORESTRY_COLLEGE_DATA.breadcrumb}
              rightIcon={FORESTRY_COLLEGE_DATA.rightIcon}
              rightTag={FORESTRY_COLLEGE_DATA.rightTag}
            />

            <View style={styles.sectionWrap}>
              
              <View style={styles.collegeActionBar}>
                <View style={styles.collegeMembersPill}>
                  <Ionicons name="people" size={13} color={COLORS.primary} />
                  <Text style={styles.collegeMembersText}>
                    {FORESTRY_COLLEGE_DATA.memberCount}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.advancedFilterBtn}
                  onPress={() => Alert.alert('Advanced Filter', 'Filter by Year, Degree, or Specialization')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="options" size={13} color="#FFFFFF" />
                  <Text style={styles.advancedFilterText}>Advanced Filter</Text>
                </TouchableOpacity>
              </View>

              
              {FORESTRY_COLLEGE_DATA.alumni.map((alum) => (
                <AlumniCard key={alum.id} alumnus={alum} />
              ))}
            </View>
          </View>
        )}

        
        {activeTab === 'colleges' && (
          <View>
            <AlumniHeaderHero
              badge1="ACADEMIC DIVISIONS"
              badge2="FACULTY & COLLEGES"
              title="Colleges Directory"
              subtitle="Browse graduates and active scholars by university constituent colleges."
              breadcrumb="Home / Alumni / Colleges"
              rightIcon="school"
              rightTag="CAMPUSES"
            />

            <View style={styles.sectionWrap}>
              {COLLEGES_DATA.map((col) => (
                <View key={col.id} style={styles.collegeCard}>
                  <Image source={col.image} style={styles.collegeImage} resizeMode="cover" />
                  <View style={styles.collegeContent}>
                    <Text style={styles.collegeName}>{col.name}</Text>
                    <Text style={styles.collegeCampus}>{col.campus} • {col.district}</Text>
                    <Text style={styles.collegeDepts}>Departments: {col.departments}</Text>
                    <View style={styles.collegeFooterRow}>
                      <Text style={styles.collegeGradCount}>{col.alumniCount}</Text>
                      <TouchableOpacity
                        style={styles.exploreGradsBtn}
                        onPress={() => setActiveTab(col.id)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.exploreGradsText}>Explore Graduates</Text>
                        <Ionicons name="arrow-forward" size={12} color={COLORS.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm + 2,
    backgroundColor: '#FFFFFF',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: SPACING.sm,
  },
  logoContainer: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginRight: SPACING.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 1,
    ...SHADOWS.small,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  titleColumn: {
    flex: 1,
  },
  shortName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDeep,
    letterSpacing: 0.5,
  },
  fullName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    lineHeight: 13,
    marginTop: 1,
  },
  filterBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  searchContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
    marginBottom: SPACING.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxxl + 36,
  },
  sectionWrap: {
    paddingHorizontal: SPACING.lg,
  },
  categoryBlock: {
    marginBottom: SPACING.lg,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.md,
  },
  categoryTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryTitleText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    flexShrink: 0,
  },
  featuredBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  awardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: SPACING.md,
  },
  awardTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
  awardCategoryText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 18.5,
  },
  laureateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF9C3',
    borderWidth: 1,
    borderColor: '#FDE047',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: RADIUS.pill,
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
  laureateBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#854D0E',
  },
  // 4 Stats Cards Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  statIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primaryDeep,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  // Interactive Map Card
  mapContainerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  mapCardHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
    paddingBottom: SPACING.sm,
    marginBottom: SPACING.md,
  },
  mapTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  mapTitleText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
  },
  legendLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  legendHint: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statesList: {
    gap: 10,
  },
  stateBlock: {
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  stateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stateName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  stateCountBadge: {
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  stateCountText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  citiesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    gap: 4,
  },
  cityDot: {
    width: 5,
    height: 5,
    borderRadius: RADIUS.full,
    backgroundColor: '#3B82F6',
  },
  cityName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  cityCount: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  subHeadingText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  chapterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  chapterIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  chapterInfo: {
    flex: 1,
  },
  chapterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chapterRegion: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  chapterCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  chapterHubs: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 15,
  },
  collegeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  collegeImage: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.primaryDeep,
  },
  collegeContent: {
    padding: SPACING.md,
  },
  collegeName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  collegeCampus: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  collegeDepts: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
    lineHeight: 15,
  },
  collegeFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  collegeGradCount: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDeep,
  },
  exploreGradsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  exploreGradsText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  // College Sub-Navbar Controls
  collegeActionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  collegeMembersPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  collegeMembersText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  advancedFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryDeep,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    ...SHADOWS.small,
  },
  advancedFilterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Empty State Card
  emptyStateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    ...SHADOWS.card,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    ...SHADOWS.medium,
  },
  emptyActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  directoryBannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    flexDirection: 'column',
    gap: 10,
    ...SHADOWS.small,
  },
  directoryBannerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  directoryBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#071D3F',
  },
  directoryBannerSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  directoryBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: RADIUS.pill,
    gap: 6,
  },
  directoryBannerBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginTop: 10,
  },
  emptyStateSubtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
});
