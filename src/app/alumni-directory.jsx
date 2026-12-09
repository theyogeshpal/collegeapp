import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  Alert,
  Platform,
  Linking,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DIRECTORY_FILTER_OPTIONS, LIVE_ALUMNI_DIRECTORY_RECORDS } from '../constants/directoryData';
import { useAuth } from '../context/AuthContext';
import { alumniApi } from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AVATAR_COLORS = [
  '#0B3B82', '#1E40AF', '#059669', '#D97706', '#7C3AED',
  '#DC2626', '#0284C7', '#4F46E5', '#0D9488', '#B45309'
];

const getAvatarColor = (name) => {
  if (!name) return '#0B3B82';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name) => {
  if (!name) return 'AL';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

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

const IMAGE_ID_TO_URL = {
  534: 'https://alumni.nccfdemo.com/storage/uploads/user/9581743231745.jpg',
  644: 'https://alumni.nccfdemo.com/storage/uploads/user/2301767369769.jpg',
  532: 'https://alumni.nccfdemo.com/storage/uploads/user/3951743226808.jpg',
  643: 'https://alumni.nccfdemo.com/storage/uploads/user/2371762508160.jpeg',
  542: 'https://alumni.nccfdemo.com/storage/uploads/awards/6161743423753.jpg',
  533: 'https://alumni.nccfdemo.com/storage/uploads/awards/6661743424679.jpg',
};

const resolveAlumniAvatar = (item, al) => {
  const name = item.name?.toLowerCase()?.trim();
  if (name === 'shivang' || item.email?.toLowerCase().includes('shivang')) {
    return null;
  }
  if (typeof item.avatar === 'string' && item.avatar.startsWith('http')) {
    return { uri: item.avatar };
  }
  if (typeof item.image === 'string' && item.image.startsWith('http')) {
    return { uri: item.image };
  }
  if (typeof al?.file === 'string' && al.file.startsWith('http')) {
    return { uri: al.file };
  }
  const imgId = item.image;
  if (imgId && IMAGE_ID_TO_URL[imgId]) {
    return { uri: IMAGE_ID_TO_URL[imgId] };
  }
  if (name && KNOWN_ALUMNI_PHOTOS[name]) {
    return { uri: KNOWN_ALUMNI_PHOTOS[name] };
  }
  return null;
};

export default function AlumniDirectoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [directoryData, setDirectoryData] = useState(LIVE_ALUMNI_DIRECTORY_RECORDS || []);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'

  const [selectedCollege, setSelectedCollege] = useState('All Colleges');
  const [selectedBatch, setSelectedBatch] = useState('All Batches');
  const [selectedPassingYear, setSelectedPassingYear] = useState('All Passing Years');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const escapeCsv = (str) => {
    if (str === null || str === undefined) return '""';
    const s = String(str).replace(/"/g, '""');
    return `"${s}"`;
  };

  const fetchDirectory = async () => {
    try {
      // 1. Fetch all available directory pages from live API
      let allAlumni = [];
      let page = 1;
      let hasMore = true;
      while (hasMore && page <= 6) {
        const res = await alumniApi.getAlumniDirectory({
          search: searchQuery,
          page,
        });
        const raw = res?.data?.data || res?.data || [];
        const items = Array.isArray(raw) ? raw : Object.values(raw);
        if (!items || items.length === 0) break;
        allAlumni.push(...items);
        hasMore = !!res?.data?.pagination?.has_more;
        page++;
      }

      if (allAlumni.length === 0) {
        const batchmatesRes = await alumniApi.getMyBatchmates().catch(() => null);
        const batchRaw = batchmatesRes?.data?.batchmates || batchmatesRes?.data || [];
        allAlumni = Array.isArray(batchRaw) ? batchRaw : Object.values(batchRaw);
      }

      const list = allAlumni.length > 0 ? allAlumni : (LIVE_ALUMNI_DIRECTORY_RECORDS || []);
      const mapped = list.map((item) => {
        const al = item.alumni || {};
        return {
          id: String(item.id),
          name: item.name || 'Alumni Member',
          email: item.email || '',
          mobile: item.mobile || '',
          batch: String(al.batch?.name || item.batch_year || item.batch || '2021'),
          passingYear: String(al.passing_year?.name || item.passing_year || (al.batch?.name ? Number(al.batch.name) + 4 : (item.batch ? Number(item.batch) + 4 : '2024'))),
          college: al.college?.college_name || al.college?.name || item.college || (al.course?.name?.toLowerCase().includes('forestry') ? 'College of Forestry' : 'College of Horticulture, Bharsar'),
          degree: al.course?.name || item.course || item.degree || 'Agriculture / Forestry',
          discipline: al.discipline?.name || al.department?.name || item.discipline || item.degree || 'Forestry',
          address: al.address || al.company_address || item.address || item.city || 'Uttarakhand, India',
          avatar: resolveAlumniAvatar(item, al),
          company: al.company || item.company || '',
          designation: al.company_designation || item.designation || '',
        };
      });
      setDirectoryData(mapped);
    } catch (err) {
      console.warn('Failed to load alumni directory:', err);
      setDirectoryData((prev) => (prev.length > 0 ? prev : LIVE_ALUMNI_DIRECTORY_RECORDS));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDirectory();
  }, []);

  // Filtered Alumni List (with directoryData strictly in dependency array)
  const filteredAlumni = useMemo(() => {
    return directoryData.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.mobile.includes(q) ||
        item.batch.includes(q) ||
        item.passingYear.includes(q) ||
        item.college.toLowerCase().includes(q) ||
        item.degree.toLowerCase().includes(q);

      const matchesCollege =
        selectedCollege === 'All Colleges' ||
        item.college.toLowerCase().includes(selectedCollege.toLowerCase());

      const matchesBatch =
        selectedBatch === 'All Batches' ||
        item.batch === selectedBatch ||
        `Batch ${item.batch}` === selectedBatch;

      const matchesPassingYear =
        selectedPassingYear === 'All Passing Years' ||
        item.passingYear === selectedPassingYear;

      return matchesSearch && matchesCollege && matchesBatch && matchesPassingYear;
    });
  }, [directoryData, searchQuery, selectedCollege, selectedBatch, selectedPassingYear]);

  const activeFiltersCount =
    (selectedCollege !== 'All Colleges' ? 1 : 0) +
    (selectedBatch !== 'All Batches' ? 1 : 0) +
    (selectedPassingYear !== 'All Passing Years' ? 1 : 0);

  const performExport = async (records) => {
    try {
      const timestamp = new Date().toISOString().slice(0, 10);
      const fileName = `VCSG_Alumni_Directory_${timestamp}.csv`;

      // Build RFC 4180 CSV with UTF-8 BOM so Excel opens with proper encoding
      const headers = [
        'S.No.',
        'Full Name',
        'Email Address',
        'Mobile Number',
        'Batch Year',
        'Passing Year',
        'College / Campus',
        'Course / Degree',
        'Discipline',
        'Current Designation',
        'Organization / Company',
        'Corresponding Address',
      ];

      const rows = records.map((item, idx) => [
        idx + 1,
        escapeCsv(item.name || 'Alumni Member'),
        escapeCsv(item.email || '-'),
        escapeCsv(item.mobile || '-'),
        escapeCsv(item.batch || '-'),
        escapeCsv(item.passingYear || '-'),
        escapeCsv(item.college || 'VCSG UUHF'),
        escapeCsv(item.degree || '-'),
        escapeCsv(item.discipline || '-'),
        escapeCsv(item.designation || '-'),
        escapeCsv(item.company || '-'),
        escapeCsv(item.address || '-'),
      ].join(','));

      const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');

      await Share.share(
        {
          title: fileName,
          message: csvContent,
        },
        {
          dialogTitle: `Export ${records.length} Alumni Records (Excel / CSV)`,
          subject: `VCSG UUHF Alumni Directory Spreadsheet (${records.length} Records)`,
        }
      );
    } catch (err) {
      console.warn('Failed to export excel sheet:', err);
      Alert.alert('Export Failed', 'An error occurred while exporting the spreadsheet.');
    }
  };

  const handleExportExcel = () => {
    const records = filteredAlumni && filteredAlumni.length > 0 ? filteredAlumni : directoryData;
    if (!records || records.length === 0) {
      Alert.alert('No Records', 'No alumni records found to export.');
      return;
    }

    Alert.alert(
      'Export Alumni Spreadsheet',
      `Generate Excel-compatible spreadsheet for ${records.length} verified alumni records?\n\nYou can save it directly to Google Drive, Files, WhatsApp, or Gmail.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export Now',
          onPress: () => performExport(records),
        },
      ]
    );
  };

  const handleCall = (item) => {
    const mobile = typeof item === 'object' ? item.mobile : item;
    if (mobile) {
      Linking.openURL(`tel:${mobile}`).catch(() => {
        Alert.alert('Cannot Call', `Unable to open dialer for ${mobile}`);
      });
    } else {
      Alert.alert('No Mobile Number', `${item?.name || 'Alumni'} has not registered a mobile number.`);
    }
  };

  const handleEmail = (item) => {
    const email = typeof item === 'object' ? item.email : item;
    if (email) {
      Linking.openURL(`mailto:${email}?subject=Hello from VCSG UUHF Alumni Network`).catch(() => {
        Alert.alert('Cannot Email', `Unable to open mail client for ${email}`);
      });
    } else {
      Alert.alert('No Email Address', `${item?.name || 'Alumni'} has not registered an email address.`);
    }
  };

  const handleChat = (item) => {
    router.push({
      pathname: '/chat',
      params: {
        receiverId: String(item.id || '1'),
        name: item.name,
        avatar: typeof item.avatar?.uri === 'string' ? item.avatar.uri : '',
      },
    });
  };

  const handleViewProfile = (item) => {
    router.push({
      pathname: '/alumni-profile',
      params: {
        id: String(item.id),
        name: item.name,
      },
    });
  };

  const isCurrentUser = (item) => {
    if (!user) return false;
    if (user.id && String(user.id) === String(item.id)) return true;
    if (user.email && item.email && user.email.toLowerCase() === item.email.toLowerCase()) return true;
    if (user.name && item.name && user.name.toLowerCase() === item.name.toLowerCase()) return true;
    return false;
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      {/* TOP APP BAR */}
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
          <Text style={styles.topBarSubtitle}>ALUMNI DIRECTORY</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.7}
        >
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchDirectory();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        {/* PAGE HEADER ROW */}
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>Alumni</Text>
            <Text style={styles.pageSubtitle}>alumni.nccfdemo.com/alumni/list-search-with-filter</Text>
          </View>

          <TouchableOpacity
            style={styles.findAlumniTopBtn}
            onPress={() => {
              setSearchQuery('');
              setSelectedCollege('All Colleges');
              setSelectedBatch('All Batches');
              setSelectedPassingYear('All Passing Years');
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="search" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.findAlumniTopBtnText}>Find an Alumni</Text>
          </TouchableOpacity>
        </View>

        {/* CARD CONTAINER */}
        <View style={styles.cardContainer}>
          {/* SEARCH & FILTERS ROW */}
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Alumni (Name, Batch, College)..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
                  <Ionicons name="close-circle" size={16} color="#CBD5E1" />
                </TouchableOpacity>
              )}
            </View>

            {/* Filter Toggle Button */}
            <TouchableOpacity
              style={[styles.filterToggleBtn, activeFiltersCount > 0 && styles.filterToggleBtnActive]}
              onPress={() => setFilterModalVisible(true)}
              activeOpacity={0.75}
            >
              <Ionicons
                name="options-outline"
                size={18}
                color={activeFiltersCount > 0 ? '#FFFFFF' : '#0B3B82'}
              />
              {activeFiltersCount > 0 && (
                <View style={styles.filterBadgeCircle}>
                  <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* SUB ACTIONS: Showing entries & Export Excel */}
          <View style={styles.subActionRow}>
            {/* Show Entries Dropdown */}
            <View style={styles.entriesWrapper}>
              <Text style={styles.entriesLabel}>Show</Text>
              <TouchableOpacity
                style={styles.entriesSelector}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.entriesValue}>{entriesPerPage}</Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
              </TouchableOpacity>
              <Text style={styles.entriesLabel}>entries</Text>
            </View>

            <TouchableOpacity
              style={styles.exportExcelBtn}
              onPress={handleExportExcel}
              activeOpacity={0.85}
            >
              <Ionicons name="document-text-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.exportExcelBtnText}>Export Full Excel</Text>
            </TouchableOpacity>
          </View>

          {/* Entries dropdown menu */}
          {showEntriesDropdown && (
            <View style={styles.entriesDropdownMenu}>
              {[10, 25, 50, 100].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.entriesOption,
                    entriesPerPage === num && styles.entriesOptionActive,
                  ]}
                  onPress={() => {
                    setEntriesPerPage(num);
                    setShowEntriesDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.entriesOptionText,
                      entriesPerPage === num && styles.entriesOptionTextActive,
                    ]}
                  >
                    {num} entries
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* VIEW MODE TOGGLE BUTTONS */}
          <View style={styles.viewToggleContainer}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('cards')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="apps-outline"
                size={14}
                color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.viewToggleText, viewMode === 'cards' && styles.viewToggleTextActive]}>
                Card View
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('table')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="grid-outline"
                size={14}
                color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.viewToggleText, viewMode === 'table' && styles.viewToggleTextActive]}>
                Table View
              </Text>
            </TouchableOpacity>
          </View>

          {/* CONTENT LIST */}
          {loading && !refreshing ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#0B3B82" />
              <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>
                Loading Alumni Directory...
              </Text>
            </View>
          ) : filteredAlumni.length === 0 ? (
            <View style={styles.emptyStateBox}>
              <Ionicons name="people-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyStateTitle}>No Alumni Found</Text>
              <Text style={styles.emptyStateSub}>
                Try adjusting your search terms or clearing active filters.
              </Text>
              <TouchableOpacity
                style={styles.clearFiltersBtn}
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCollege('All Colleges');
                  setSelectedBatch('All Batches');
                  setSelectedPassingYear('All Passing Years');
                }}
                activeOpacity={0.75}
              >
                <Text style={styles.clearFiltersBtnText}>Reset Filters</Text>
              </TouchableOpacity>
            </View>
          ) : viewMode === 'cards' ? (
            /* CARD VIEW */
            <View style={styles.cardsListContainer}>
              {filteredAlumni.slice(0, entriesPerPage).map((item) => {
                const isExpanded = !!expandedIds[item.id];
                const selfUser = isCurrentUser(item);

                return (
                  <View key={item.id} style={styles.alumniCard}>
                    {/* Header Row */}
                    <View style={styles.cardHeaderRow}>
                      <TouchableOpacity
                        style={styles.expandToggleBtn}
                        onPress={() => toggleExpand(item.id)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={isExpanded ? 'remove-circle' : 'add-circle'}
                          size={20}
                          color={isExpanded ? '#0B3B82' : '#64748B'}
                        />
                      </TouchableOpacity>

                      {item.avatar ? (
                        <Image source={item.avatar} style={styles.alumniAvatar} resizeMode="cover" />
                      ) : (
                        <View style={[styles.alumniAvatar, { backgroundColor: getAvatarColor(item.name), alignItems: 'center', justifyContent: 'center' }]}>
                          <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>{getInitials(item.name)}</Text>
                        </View>
                      )}

                      <View style={styles.alumniNameCol}>
                        <View style={styles.nameVerifiedRow}>
                          <Text style={styles.alumniNameText} numberOfLines={1}>
                            {item.name}
                          </Text>
                          {selfUser && (
                            <View style={styles.selfBadgePill}>
                              <Text style={styles.selfBadgeText}>YOU</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.alumniCollegeSub} numberOfLines={1}>
                          {item.college}
                        </Text>
                      </View>

                      <View style={styles.batchPillsCol}>
                        <View style={styles.batchPill}>
                          <Text style={styles.batchPillLabel}>Batch:</Text>
                          <Text style={styles.batchPillVal}>{item.batch}</Text>
                        </View>
                        <View style={styles.passingPill}>
                          <Text style={styles.passingPillLabel}>Passing:</Text>
                          <Text style={styles.passingPillVal}>{item.passingYear}</Text>
                        </View>
                      </View>
                    </View>

                    {/* Contacts Row */}
                    <View style={styles.contactDetailsStrip}>
                      <TouchableOpacity
                        style={styles.contactInfoRow}
                        onPress={() => handleEmail(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="mail-outline" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                        <Text style={styles.contactInfoText} numberOfLines={1}>
                          {item.email || 'No email provided'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.contactInfoRow}
                        onPress={() => handleCall(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="call-outline" size={14} color="#16A34A" style={{ marginRight: 6 }} />
                        <Text style={styles.contactInfoText} numberOfLines={1}>
                          {item.mobile || 'No contact number'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <View style={styles.expandedSection}>
                        {item.degree ? (
                          <View style={styles.expandedItemRow}>
                            <Text style={styles.expandedLabel}>Degree & Discipline:</Text>
                            <Text style={styles.expandedValue}>{item.degree}</Text>
                          </View>
                        ) : null}
                        {item.company ? (
                          <View style={styles.expandedItemRow}>
                            <Text style={styles.expandedLabel}>Organization:</Text>
                            <Text style={styles.expandedValue}>{item.company}</Text>
                          </View>
                        ) : null}
                        {item.designation ? (
                          <View style={styles.expandedItemRow}>
                            <Text style={styles.expandedLabel}>Designation:</Text>
                            <Text style={styles.expandedValue}>{item.designation}</Text>
                          </View>
                        ) : null}
                        {item.address ? (
                          <View style={styles.expandedItemRow}>
                            <Text style={styles.expandedLabel}>Address:</Text>
                            <Text style={styles.expandedValue}>{item.address}</Text>
                          </View>
                        ) : null}
                      </View>
                    )}

                    {/* Action Buttons Toolbar */}
                    <View style={styles.actionToolbarRow}>
                      <TouchableOpacity
                        style={[styles.actionCircleBtn, { backgroundColor: '#DCFCE7' }]}
                        onPress={() => handleCall(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="call" size={16} color="#16A34A" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionCircleBtn, { backgroundColor: '#EFF6FF' }]}
                        onPress={() => handleEmail(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="mail" size={16} color="#0B3B82" />
                      </TouchableOpacity>

                      {!selfUser && (
                        <TouchableOpacity
                          style={[styles.actionCircleBtn, { backgroundColor: '#F5F3FF' }]}
                          onPress={() => handleChat(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="chatbubbles" size={16} color="#7C3AED" />
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={[styles.actionCircleBtn, { backgroundColor: '#F8FAFC' }]}
                        onPress={() => handleViewProfile(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="eye" size={16} color="#0B3B82" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            /* TABLE VIEW (HORIZONTAL SCROLLABLE LIKE WEB PORTAL) */
            <>
              <View style={styles.scrollHintBadge}>
                <Ionicons name="swap-horizontal" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.scrollHintText}>Swipe horizontally to view all columns</Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                persistentScrollbar={true}
                contentContainerStyle={styles.horizontalTableScroll}
              >
                <View style={styles.tableInnerWrapper}>
                  {/* Table Header Row */}
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, { width: 44, textAlign: 'center' }]}>+/-</Text>
                    <Text style={[styles.tableHeaderCell, { width: 55, textAlign: 'center' }]}>Photo</Text>
                    <Text style={[styles.tableHeaderCell, { width: 170 }]}>FULL NAME</Text>
                    <Text style={[styles.tableHeaderCell, { width: 90, textAlign: 'center' }]}>BATCH</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110, textAlign: 'center' }]}>PASSING YEAR</Text>
                    <Text style={[styles.tableHeaderCell, { width: 200 }]}>EMAIL ID</Text>
                    <Text style={[styles.tableHeaderCell, { width: 130 }]}>MOBILE NO.</Text>
                    <Text style={[styles.tableHeaderCell, { width: 160, textAlign: 'center' }]}>ACTION</Text>
                  </View>

                  {/* Table Body Rows */}
                  {filteredAlumni.slice(0, entriesPerPage).map((item, index) => {
                    const isExpanded = !!expandedIds[item.id];
                    const selfUser = isCurrentUser(item);

                    return (
                      <React.Fragment key={item.id}>
                        <View
                          style={[
                            styles.tableDataRow,
                            index % 2 === 1 && styles.tableDataRowEven,
                          ]}
                        >
                          {/* Expand (+) Button */}
                          <View style={[styles.tableDataCell, { width: 44, alignItems: 'center' }]}>
                            <TouchableOpacity
                              style={[styles.tableExpandCircle, isExpanded && styles.tableExpandCircleActive]}
                              onPress={() => toggleExpand(item.id)}
                              activeOpacity={0.7}
                            >
                              <Ionicons
                                name={isExpanded ? 'remove' : 'add'}
                                size={14}
                                color={isExpanded ? '#0B3B82' : '#64748B'}
                              />
                            </TouchableOpacity>
                          </View>

                          {/* Photo / Avatar */}
                          <View style={[styles.tableDataCell, { width: 55, alignItems: 'center' }]}>
                            {item.avatar ? (
                              <Image source={item.avatar} style={styles.tableAvatarImg} resizeMode="cover" />
                            ) : (
                              <View style={[styles.tableAvatarFallback, { backgroundColor: getAvatarColor(item.name) }]}>
                                <Text style={styles.tableAvatarText}>{getInitials(item.name)}</Text>
                              </View>
                            )}
                          </View>

                          {/* Full Name */}
                          <View style={[styles.tableDataCell, { width: 170 }]}>
                            <Text style={styles.tableFullNameText} numberOfLines={1}>
                              {item.name}
                            </Text>
                            {selfUser && (
                              <View style={styles.selfTableBadge}>
                                <Text style={styles.selfTableBadgeText}>YOU</Text>
                              </View>
                            )}
                          </View>

                          {/* Batch */}
                          <View style={[styles.tableDataCell, { width: 90, alignItems: 'center' }]}>
                            <Text style={styles.tableBatchText}>{item.batch}</Text>
                          </View>

                          {/* Passing Year */}
                          <View style={[styles.tableDataCell, { width: 110, alignItems: 'center' }]}>
                            <Text style={styles.tablePassingYearText}>{item.passingYear}</Text>
                          </View>

                          {/* Email ID */}
                          <View style={[styles.tableDataCell, { width: 200 }]}>
                            <TouchableOpacity onPress={() => handleEmail(item)}>
                              <Text style={styles.tableEmailText} numberOfLines={1}>
                                {item.email || '-'}
                              </Text>
                            </TouchableOpacity>
                          </View>

                          {/* Mobile No. */}
                          <View style={[styles.tableDataCell, { width: 130 }]}>
                            <TouchableOpacity onPress={() => handleCall(item)}>
                              <Text style={styles.tableMobileText} numberOfLines={1}>
                                {item.mobile || '-'}
                              </Text>
                            </TouchableOpacity>
                          </View>

                          {/* Actions */}
                          <View style={[styles.tableDataCell, { width: 160, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}>
                            <TouchableOpacity
                              style={[styles.tableActionIconBtn, { backgroundColor: '#DCFCE7' }]}
                              onPress={() => handleCall(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="call" size={14} color="#16A34A" />
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={[styles.tableActionIconBtn, { backgroundColor: '#EFF6FF' }]}
                              onPress={() => handleEmail(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="mail" size={14} color="#0B3B82" />
                            </TouchableOpacity>

                            {!selfUser && (
                              <TouchableOpacity
                                style={[styles.tableActionIconBtn, { backgroundColor: '#F5F3FF' }]}
                                onPress={() => handleChat(item)}
                                activeOpacity={0.7}
                              >
                                <Ionicons name="chatbubble-ellipses" size={14} color="#7C3AED" />
                              </TouchableOpacity>
                            )}

                            <TouchableOpacity
                              style={[styles.tableActionIconBtn, { backgroundColor: '#F8FAFC' }]}
                              onPress={() => handleViewProfile(item)}
                              activeOpacity={0.7}
                            >
                              <Ionicons name="eye" size={14} color="#0B3B82" />
                            </TouchableOpacity>
                          </View>
                        </View>

                        {/* Expanded Details Row */}
                        {isExpanded && (
                          <View style={styles.tableExpandedDetailsRow}>
                            <View style={styles.tableExpandedContent}>
                              <Text style={styles.tableExpandedItem}>
                                <Text style={styles.tableExpandedItemLabel}>Discipline: </Text>
                                {item.discipline || item.degree}
                              </Text>
                              <Text style={styles.tableExpandedItem}>
                                <Text style={styles.tableExpandedItemLabel}>Campus: </Text>
                                {item.college}
                              </Text>
                              {item.company ? (
                                <Text style={styles.tableExpandedItem}>
                                  <Text style={styles.tableExpandedItemLabel}>Organization: </Text>
                                  {item.company}
                                </Text>
                              ) : null}
                              {item.designation ? (
                                <Text style={styles.tableExpandedItem}>
                                  <Text style={styles.tableExpandedItemLabel}>Designation: </Text>
                                  {item.designation}
                                </Text>
                              ) : null}
                              {item.address ? (
                                <Text style={styles.tableExpandedItem}>
                                  <Text style={styles.tableExpandedItemLabel}>Address: </Text>
                                  {item.address}
                                </Text>
                              ) : null}
                            </View>
                          </View>
                        )}
                      </React.Fragment>
                    );
                  })}
                </View>
              </ScrollView>
            </>
          )}

          {/* TABLE FOOTER / SHOWING ENTRIES */}
          <View style={styles.tableFooterRow}>
            <Text style={styles.showingEntriesText}>
              Showing {filteredAlumni.length === 0 ? 0 : 1} to{' '}
              {Math.min(filteredAlumni.length, entriesPerPage)} of {filteredAlumni.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity
                style={[styles.pageNavBtn, styles.pageNavBtnDisabled]}
                disabled
              >
                <Text style={styles.pageNavBtnText}>«</Text>
              </TouchableOpacity>

              {filteredAlumni.length > 0 && (
                <TouchableOpacity style={[styles.pageNavBtn, styles.pageNavBtnActive]}>
                  <Text style={[styles.pageNavBtnText, styles.pageNavBtnTextActive]}>1</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.pageNavBtn, styles.pageNavBtnDisabled]}
                disabled
              >
                <Text style={styles.pageNavBtnText}>»</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* FILTER BOTTOM SHEET MODAL */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.filterModalOverlay}>
          <TouchableOpacity
            style={styles.filterModalBackdrop}
            activeOpacity={1}
            onPress={() => setFilterModalVisible(false)}
          />

          <View style={[styles.filterSheet, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.filterSheetHeader}>
              <View>
                <Text style={styles.filterSheetTitle}>Filter Directory</Text>
                <Text style={styles.filterSheetSub}>Refine by college, batch, or passing year</Text>
              </View>
              <TouchableOpacity
                style={styles.filterCloseBtn}
                onPress={() => setFilterModalVisible(false)}
              >
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* College Filter */}
              <Text style={styles.filterGroupTitle}>College Campus</Text>
              <View style={styles.filterChipsWrap}>
                {DIRECTORY_FILTER_OPTIONS.colleges.map((col) => (
                  <TouchableOpacity
                    key={col}
                    style={[
                      styles.filterChip,
                      selectedCollege === col && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedCollege(col)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedCollege === col && styles.filterChipTextActive,
                      ]}
                    >
                      {col}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Batch Filter */}
              <Text style={styles.filterGroupTitle}>Batch Year</Text>
              <View style={styles.filterChipsWrap}>
                {DIRECTORY_FILTER_OPTIONS.batches.map((b) => (
                  <TouchableOpacity
                    key={b}
                    style={[
                      styles.filterChip,
                      selectedBatch === b && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedBatch(b)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedBatch === b && styles.filterChipTextActive,
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Passing Year Filter */}
              <Text style={styles.filterGroupTitle}>Passing Year</Text>
              <View style={styles.filterChipsWrap}>
                {DIRECTORY_FILTER_OPTIONS.passingYears.map((py) => (
                  <TouchableOpacity
                    key={py}
                    style={[
                      styles.filterChip,
                      selectedPassingYear === py && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedPassingYear(py)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedPassingYear === py && styles.filterChipTextActive,
                      ]}
                    >
                      {py}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.filterActionRow}>
              <TouchableOpacity
                style={styles.filterResetBtn}
                onPress={() => {
                  setSelectedCollege('All Colleges');
                  setSelectedBatch('All Batches');
                  setSelectedPassingYear('All Passing Years');
                }}
              >
                <Text style={styles.filterResetBtnText}>Reset All</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.filterApplyBtn}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.filterApplyBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#071D3F',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 1,
  },
  topBarSubtitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  topBarHomeBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 16,
  },

  /* PAGE HEADER */
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
  },
  pageSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  findAlumniTopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    elevation: 2,
  },
  findAlumniTopBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* CARD CONTAINER */
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },

  /* SEARCH ROW */
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    padding: 0,
  },
  filterToggleBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterToggleBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  filterBadgeCircle: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  /* SUB ACTION ROW */
  subActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  entriesWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  entriesLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  entriesSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 32,
    gap: 4,
    backgroundColor: '#F8FAFC',
  },
  entriesValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingVertical: 4,
    marginBottom: 10,
    elevation: 4,
  },
  entriesOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  entriesOptionActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesOptionText: {
    fontSize: 12.5,
    color: '#334155',
  },
  entriesOptionTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  exportExcelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  exportExcelBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* VIEW TOGGLE */
  viewToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 3,
    marginBottom: 14,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#FFFFFF',
    elevation: 1,
  },
  viewToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  /* CARD VIEW */
  cardsListContainer: {
    gap: 12,
  },
  alumniCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expandToggleBtn: {
    marginRight: 8,
  },
  alumniAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  alumniNameCol: {
    flex: 1,
    marginLeft: 10,
  },
  nameVerifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  alumniNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  selfBadgePill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  selfBadgeText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#1E40AF',
  },
  alumniCollegeSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  batchPillsCol: {
    alignItems: 'flex-end',
    gap: 3,
  },
  batchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  batchPillLabel: {
    fontSize: 9.5,
    color: '#64748B',
    marginRight: 2,
  },
  batchPillVal: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  passingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  passingPillLabel: {
    fontSize: 9.5,
    color: '#64748B',
    marginRight: 2,
  },
  passingPillVal: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#334155',
  },

  /* CONTACT STRIP */
  contactDetailsStrip: {
    backgroundColor: '#F8FAFC',
    borderRadius: 6,
    padding: 8,
    marginTop: 10,
    gap: 4,
  },
  contactInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactInfoText: {
    fontSize: 12,
    color: '#475569',
  },

  /* EXPANDED SECTION */
  expandedSection: {
    backgroundColor: '#F0F9FF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 10,
    marginTop: 8,
    gap: 5,
  },
  expandedItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  expandedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
    width: 120,
  },
  expandedValue: {
    flex: 1,
    fontSize: 11.5,
    color: '#0F172A',
    fontWeight: '500',
  },

  /* ACTION TOOLBAR */
  actionToolbarRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionCircleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  /* TABLE VIEW STYLES */
  scrollHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 8,
  },
  scrollHintText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
  },
  horizontalTableScroll: {
    paddingBottom: 6,
  },
  tableInnerWrapper: {
    minWidth: 960,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: '800',
    color: '#334155',
    letterSpacing: 0.5,
  },
  tableDataRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  tableDataRowEven: {
    backgroundColor: '#FAFCFF',
  },
  tableDataCell: {
    paddingHorizontal: 4,
  },
  tableExpandCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  tableExpandCircleActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B3B82',
  },
  tableAvatarImg: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  tableAvatarFallback: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableAvatarText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tableFullNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  selfTableBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  selfTableBadgeText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#1E40AF',
  },
  tableBatchText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  tablePassingYearText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  tableEmailText: {
    fontSize: 12,
    color: '#0B3B82',
  },
  tableMobileText: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '500',
  },
  tableActionIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* TABLE EXPANDED DETAILS ROW */
  tableExpandedDetailsRow: {
    backgroundColor: '#F0F9FF',
    borderBottomWidth: 1,
    borderBottomColor: '#BAE6FD',
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  tableExpandedContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  tableExpandedItem: {
    fontSize: 11.5,
    color: '#0F172A',
  },
  tableExpandedItemLabel: {
    fontWeight: '700',
    color: '#0284C7',
  },

  /* TABLE FOOTER */
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 8,
  },
  showingEntriesText: {
    fontSize: 11.5,
    color: '#64748B',
  },
  paginationRow: {
    flexDirection: 'row',
    gap: 4,
  },
  pageNavBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  pageNavBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  pageNavBtnDisabled: {
    opacity: 0.5,
    backgroundColor: '#F8FAFC',
  },
  pageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  pageNavBtnTextActive: {
    color: '#FFFFFF',
  },

  /* EMPTY STATE */
  emptyStateBox: {
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 8,
  },
  emptyStateSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  clearFiltersBtn: {
    marginTop: 14,
    backgroundColor: '#0B3B82',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  clearFiltersBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* FILTER MODAL */
  filterModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  filterModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  filterSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '80%',
  },
  filterSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  filterSheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  filterSheetSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  filterCloseBtn: {
    padding: 4,
  },
  filterGroupTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
    marginTop: 12,
    marginBottom: 8,
  },
  filterChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  filterChipActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  filterChipText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  filterActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  filterResetBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  filterResetBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  filterApplyBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#0B3B82',
  },
  filterApplyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
