import React, { useState, useMemo, useEffect, useRef } from 'react';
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
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { alumniApi } from '../services/api';
import ContactCardModal from '../components/common/ContactCardModal';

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
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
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

const resolveNearbyAvatar = (item) => {
  const name = item.name?.toLowerCase()?.trim();
  if (name === 'shivang' || item.email?.toLowerCase().includes('shivang')) {
    return null;
  }
  if (typeof item.avatar === 'string' && item.avatar.startsWith('http')) {
    return item.avatar;
  }
  if (typeof item.image === 'string' && item.image.startsWith('http')) {
    return item.image;
  }
  const imgId = item.image;
  if (imgId && IMAGE_ID_TO_URL[imgId]) {
    return IMAGE_ID_TO_URL[imgId];
  }
  if (name && KNOWN_ALUMNI_PHOTOS[name]) {
    return KNOWN_ALUMNI_PHOTOS[name];
  }
  return null;
};

const CITY_ID_MAP = {
  '134122': 'Ranichauri, Tehri Garhwal',
  '133394': 'Bharsar, Pauri Garhwal',
  '131676': 'Dehradun',
  '132418': 'Kashipur, US Nagar',
  '58176': 'Chakrata, Dehradun',
  '132976': 'Mirzapur',
  '132384': 'Kanpur',
  '133706': 'Kullu, HP',
  '133345': 'Panchkula, Haryana',
};

const NEARBY_LOCATIONS = [
  'All Locations',
  'Ranichauri',
  'Bharsar / Pauri',
  'Dehradun',
  'Tehri Garhwal',
  'Kashipur',
  'Chakrata',
];

const ENTRIES_OPTIONS = [10, 25, 50, 100];

export default function AlumniNearbyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const scrollViewRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All Locations');
  const [nearbyList, setNearbyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);

  // Profile Detail Modal
  const [selectedProfile, setSelectedProfile] = useState(null);

  // Contact Modal
  const [contactCard, setContactCard] = useState({
    visible: false,
    type: 'call',
    name: '',
    value: '',
  });

  const fetchNearby = async () => {
    try {
      // 1. Call nearby endpoint
      const resNearby = await alumniApi.getNearbyAlumni().catch(() => null);
      const rawNearby = resNearby?.data?.data || resNearby?.data || [];
      const nearbyArr = Array.isArray(rawNearby) ? rawNearby : [];

      // 2. Fetch full directory pages so ALL 47+ alumni in university are available
      let allDirectory = [];
      try {
        let page = 1;
        let hasMore = true;
        while (hasMore && page <= 6) {
          const dirRes = await alumniApi.getAlumniDirectory({ page });
          const raw = dirRes?.data?.data || dirRes?.data || [];
          const items = Array.isArray(raw) ? raw : Object.values(raw);
          if (!items || items.length === 0) break;
          allDirectory.push(...items);
          hasMore = !!dirRes?.data?.pagination?.has_more;
          page++;
        }
      } catch (e) {
        console.warn('Directory fetch extra pages in nearby:', e);
      }

      // 3. Deduplicate by ID (preserving nearby order first)
      const mapById = new Map();
      nearbyArr.forEach((item) => {
        if (item && item.id) mapById.set(String(item.id), item);
      });
      allDirectory.forEach((item) => {
        if (item && item.id && !mapById.has(String(item.id))) {
          mapById.set(String(item.id), item);
        }
      });
      const combined = Array.from(mapById.values());

      // 4. Map with live nested alumni fields
      const mapped = combined.map((item) => {
        const al = item.alumni || {};

        const batchName = al.batch?.name
          ? `Batch ${al.batch.name}`
          : item.batch_year
            ? `Batch ${item.batch_year}`
            : item.batch
              ? (String(item.batch).startsWith('Batch') ? item.batch : `Batch ${item.batch}`)
              : 'Alumni';

        const passingYear = al.passing_year?.name
          || item.passing_year
          || item.passingYear
          || (al.batch?.name ? String(Number(al.batch.name) + 4) : '2024');

        const collegeName = al.college?.college_name
          || al.college?.name
          || item.college
          || (al.course?.name?.toLowerCase().includes('forestry') ? 'College of Forestry' : 'College of Horticulture');

        const degree = al.course?.name
          || item.course
          || item.degree
          || 'Agriculture / Forestry';

        const designation = al.company_designation || item.designation || '';
        const company = al.company || item.company || '';

        const rawAddress = al.address || al.company_address || item.address || '';
        const cityNamed = CITY_ID_MAP[String(al.city)]
          || (rawAddress.toLowerCase().includes('ranichauri') ? 'Ranichauri, Tehri Garhwal'
            : rawAddress.toLowerCase().includes('bharsar') ? 'Bharsar, Pauri Garhwal'
            : rawAddress.toLowerCase().includes('dehradun') ? 'Dehradun'
            : rawAddress.toLowerCase().includes('kashipur') ? 'Kashipur'
            : rawAddress.toLowerCase().includes('chakrata') ? 'Chakrata'
            : 'Uttarakhand');

        const address = rawAddress || `${cityNamed}, Uttarakhand, India`;

        const avatar = resolveNearbyAvatar(item) || ((typeof al.file === 'string' && al.file.startsWith('http')) ? al.file : null);

        return {
          id: String(item.id),
          name: item.name || 'Alumni Member',
          batch: batchName,
          passingYear: String(passingYear),
          college: collegeName,
          degree,
          city: cityNamed,
          address,
          avatar,
          mobile: item.mobile || '',
          email: item.email || '',
          designation,
          company,
          state: 'Uttarakhand',
          rawAlumni: al,
        };
      });

      setNearbyList(mapped);
    } catch (err) {
      console.warn('Failed to load nearby alumni:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNearby();
  }, []);

  // Reset to page 1 whenever search, location, or entriesPerPage changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCity, entriesPerPage]);

  // Filtered Nearby List
  const filteredNearby = useMemo(() => {
    return nearbyList.filter((item) => {
      // 1. Location Filter
      if (selectedCity && selectedCity !== 'All Locations') {
        const sel = selectedCity.toLowerCase();
        const addressText = (item.address || '').toLowerCase();
        const cityText = (item.city || '').toLowerCase();
        const collegeText = (item.college || '').toLowerCase();
        const companyText = (item.company || '').toLowerCase();

        let matchesLoc = false;
        if (sel.includes('ranichauri')) {
          matchesLoc = addressText.includes('ranichauri') || cityText.includes('ranichauri') || addressText.includes('tehri') || collegeText.includes('forestry');
        } else if (sel.includes('bharsar') || sel.includes('pauri')) {
          matchesLoc = addressText.includes('bharsar') || addressText.includes('pauri') || cityText.includes('pauri') || collegeText.includes('horticulture');
        } else if (sel.includes('dehradun')) {
          matchesLoc = addressText.includes('dehradun') || cityText.includes('dehradun');
        } else if (sel.includes('tehri')) {
          matchesLoc = addressText.includes('tehri') || cityText.includes('tehri') || addressText.includes('ranichauri');
        } else if (sel.includes('kashipur')) {
          matchesLoc = addressText.includes('kashipur') || cityText.includes('kashipur');
        } else if (sel.includes('chakrata')) {
          matchesLoc = addressText.includes('chakrata') || cityText.includes('chakrata');
        } else {
          matchesLoc = addressText.includes(sel) || cityText.includes(sel) || companyText.includes(sel);
        }

        if (!matchesLoc) return false;
      }

      // 2. Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          (item.name || '').toLowerCase().includes(q) ||
          (item.address || '').toLowerCase().includes(q) ||
          (item.city || '').toLowerCase().includes(q) ||
          (item.college || '').toLowerCase().includes(q) ||
          (item.batch || '').toLowerCase().includes(q) ||
          (item.degree || '').toLowerCase().includes(q) ||
          (item.company || '').toLowerCase().includes(q) ||
          (item.designation || '').toLowerCase().includes(q) ||
          (item.mobile || '').includes(q) ||
          (item.email || '').toLowerCase().includes(q);

        if (!matchesSearch) return false;
      }

      return true;
    });
  }, [nearbyList, selectedCity, searchQuery]);

  // Pagination calculation
  const totalItems = filteredNearby.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / entriesPerPage));
  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * entriesPerPage + 1;
  const endIndex = Math.min(currentPage * entriesPerPage, totalItems);

  const paginatedNearby = useMemo(() => {
    const start = (currentPage - 1) * entriesPerPage;
    return filteredNearby.slice(start, start + entriesPerPage);
  }, [filteredNearby, currentPage, entriesPerPage]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const escapeCsv = (str) => {
    if (str === null || str === undefined) return '""';
    const s = String(str).replace(/"/g, '""');
    return `"${s}"`;
  };

  const performExport = async (records) => {
    try {
      const timestamp = new Date().toISOString().slice(0, 10);
      const fileName = `VCSG_Alumni_Nearby_${timestamp}.csv`;

      const headers = [
        'S.No.',
        'Full Name',
        'Email Address',
        'Mobile Number',
        'Batch Year',
        'Passing Year',
        'College / Campus',
        'Course / Degree',
        'Current Designation',
        'Organization / Company',
        'City',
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
        escapeCsv(item.designation || '-'),
        escapeCsv(item.company || '-'),
        escapeCsv(item.city || '-'),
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
          subject: `VCSG UUHF Alumni Spreadsheet (${records.length} Records)`,
        }
      );
    } catch (err) {
      console.warn('Failed to export excel sheet:', err);
      Alert.alert('Export Failed', 'An error occurred while exporting the spreadsheet.');
    }
  };

  const handleExportExcel = () => {
    const records = filteredNearby && filteredNearby.length > 0 ? filteredNearby : nearbyList;
    if (!records || records.length === 0) {
      Alert.alert('No Records', 'No alumni records found to export.');
      return;
    }

    Alert.alert(
      'Export Alumni Spreadsheet',
      `Generate Excel-compatible spreadsheet for ${records.length} alumni records?\n\nYou can save it directly to Google Drive, Files, WhatsApp, or Gmail.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export Now',
          onPress: () => performExport(records),
        },
      ]
    );
  };

  const handleOpenMap = (address) => {
    if (!address) return;
    const url = Platform.select({
      ios: `maps:0,0?q=${encodeURIComponent(address)}`,
      android: `geo:0,0?q=${encodeURIComponent(address)}`,
      default: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
    });
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`);
    });
  };

  const handleCall = (item) => {
    const name = typeof item === 'object' ? item.name : 'Alumni';
    const mobile = typeof item === 'object' ? item.mobile : item;
    setContactCard({
      visible: true,
      type: 'call',
      name: name,
      value: mobile,
    });
  };

  const handleEmail = (item) => {
    const name = typeof item === 'object' ? item.name : 'Alumni';
    const email = typeof item === 'object' ? item.email : item;
    setContactCard({
      visible: true,
      type: 'mail',
      name: name,
      value: email,
    });
  };

  const handleChat = (item) => {
    router.push({
      pathname: '/chat',
      params: {
        receiverId: item.id || '86',
        name: item.name,
        avatar: item.avatar,
      },
    });
  };

  return (
    <View style={styles.screen}>
      {/* Top Header Bar */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Alumni Near By</Text>
          <Text style={styles.topBarSub}>alumni/alumni-near-by</Text>
        </View>

        <TouchableOpacity
          style={styles.homeShortcutButton}
          onPress={() => router.push('/(tabs)')}
          activeOpacity={0.7}
        >
          <Ionicons name="home-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Control Header: Search & Location Chips */}
      <View style={styles.controlHeaderSection}>
        <View style={styles.searchBox}>
          <Ionicons name="location-outline" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by city, address, name, or company..."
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

        {/* Location Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cityChipsScroll}
        >
          {NEARBY_LOCATIONS.map((loc) => {
            const isActive = selectedCity === loc;
            return (
              <TouchableOpacity
                key={loc}
                style={[styles.cityChip, isActive && styles.cityChipActive]}
                onPress={() => setSelectedCity(loc)}
                activeOpacity={0.75}
              >
                {loc !== 'All Locations' && (
                  <Ionicons
                    name="navigate"
                    size={11}
                    color={isActive ? '#FFFFFF' : '#0B3B82'}
                    style={{ marginRight: 4 }}
                  />
                )}
                <Text style={[styles.cityChipText, isActive && styles.cityChipTextActive]}>
                  {loc}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Results Count & Entries Selector Bar */}
        <View style={styles.resultsBar}>
          <Text style={styles.resultsCountText}>
            Showing <Text style={{ fontWeight: '800', color: '#0F172A' }}>{startIndex} to {endIndex}</Text> of{' '}
            <Text style={{ fontWeight: '800', color: '#0B3B82' }}>{totalItems}</Text> alumni
          </Text>

          {/* Right Controls: Export Excel & Show Entries Dropdown */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              style={styles.exportNearbyBtn}
              onPress={handleExportExcel}
              activeOpacity={0.8}
            >
              <Ionicons name="document-text-outline" size={13} color="#FFFFFF" style={{ marginRight: 4 }} />
              <Text style={styles.exportNearbyBtnText}>Export</Text>
            </TouchableOpacity>

            {/* Show Entries Dropdown */}
            <View style={styles.entriesDropdownWrapper}>
              <TouchableOpacity
                style={styles.entriesPill}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.75}
              >
                <Text style={styles.entriesPillLabel}>Show:</Text>
                <Text style={styles.entriesPillValue}>{entriesPerPage}</Text>
                <Ionicons
                  name={showEntriesDropdown ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color="#0B3B82"
                />
              </TouchableOpacity>

              {showEntriesDropdown && (
                <View style={styles.entriesDropdownMenu}>
                  {ENTRIES_OPTIONS.map((num) => (
                    <TouchableOpacity
                      key={num}
                      style={[
                        styles.entriesDropdownItem,
                        entriesPerPage === num && styles.entriesDropdownItemActive,
                      ]}
                      onPress={() => {
                        setEntriesPerPage(num);
                        setShowEntriesDropdown(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.entriesDropdownText,
                          entriesPerPage === num && styles.entriesDropdownTextActive,
                        ]}
                      >
                        {num} entries
                      </Text>
                      {entriesPerPage === num && (
                        <Ionicons name="checkmark" size={14} color="#0B3B82" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Main List ScrollView */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchNearby();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        {loading && !refreshing ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0B3B82" />
            <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>
              Locating nearby alumni...
            </Text>
          </View>
        ) : filteredNearby.length === 0 ? (
          <View style={styles.emptyStateBox}>
            <Ionicons name="location-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyStateTitle}>No Alumni Found in this Area</Text>
            <Text style={styles.emptyStateSub}>
              No alumni match the selected location. Try selecting "All Locations".
            </Text>
            <TouchableOpacity
              style={styles.clearFiltersBtn}
              onPress={() => {
                setSearchQuery('');
                setSelectedCity('All Locations');
              }}
              activeOpacity={0.75}
            >
              <Text style={styles.clearFiltersBtnText}>Show All Locations</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {paginatedNearby.map((item) => (
              <View key={item.id} style={styles.nearbyCard}>
                {/* Card Header */}
                <View style={styles.cardHeaderRow}>
                  {item.avatar ? (
                    <Image source={{ uri: item.avatar }} style={styles.nearbyAvatar} />
                  ) : (
                    <View
                      style={[
                        styles.nearbyAvatar,
                        {
                          backgroundColor: getAvatarColor(item.name),
                          alignItems: 'center',
                          justifyContent: 'center',
                        },
                      ]}
                    >
                      <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                        {getInitials(item.name)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.nearbyNameCol}>
                    <Text style={styles.nearbyNameText}>{item.name}</Text>
                    <Text style={styles.nearbyCollegeSub}>{item.college}</Text>
                    {item.designation ? (
                      <Text style={styles.nearbyDesignationSub} numberOfLines={1}>
                        {item.designation}{item.company ? ` • ${item.company}` : ''}
                      </Text>
                    ) : null}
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

                {/* Degree / Course Tag */}
                {item.degree ? (
                  <View style={styles.degreePillRow}>
                    <Ionicons name="school-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                    <Text style={styles.degreePillText} numberOfLines={1}>
                      {item.degree}
                    </Text>
                  </View>
                ) : null}

                {/* Address Box with Map Launch */}
                <TouchableOpacity
                  style={styles.addressBox}
                  onPress={() => handleOpenMap(item.address)}
                  activeOpacity={0.75}
                >
                  <View style={styles.pinCircle}>
                    <Ionicons name="location" size={15} color="#DC2626" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.addressLabel}>Corresponding Address:</Text>
                    <Text style={styles.addressValueText}>{item.address}</Text>
                  </View>
                  <Ionicons name="navigate-circle-outline" size={20} color="#0B3B82" />
                </TouchableOpacity>

                {/* Action Toolbar */}
                <View style={styles.actionToolbarRow}>
                  {item.mobile ? (
                    <TouchableOpacity
                      style={styles.actionCircleBtn}
                      onPress={() => handleCall(item)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="call" size={16} color="#16A34A" />
                    </TouchableOpacity>
                  ) : null}

                  {item.email ? (
                    <TouchableOpacity
                      style={styles.actionCircleBtn}
                      onPress={() => handleEmail(item)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="mail" size={16} color="#0284C7" />
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    style={styles.actionCircleBtn}
                    onPress={() => handleChat(item)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="chatbubbles" size={16} color="#D97706" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionCircleBtn, styles.actionCircleBtnPrimary]}
                    onPress={() =>
                      router.push({
                        pathname: '/alumni-profile',
                        params: {
                          id: item.id,
                          name: item.name,
                          batch: item.batch,
                          college: item.college,
                          degree: item.degree,
                          mobile: item.mobile,
                          email: item.email,
                          city: item.city,
                        },
                      })
                    }
                    activeOpacity={0.7}
                  >
                    <Ionicons name="eye" size={16} color="#0B3B82" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* Pagination Controls Footer */}
            <View style={styles.paginationCard}>
              <Text style={styles.paginationInfoText}>
                Showing {startIndex} to {endIndex} of {totalItems} entries
              </Text>

              <View style={styles.paginationButtonsRow}>
                {/* Prev Button */}
                <TouchableOpacity
                  style={[
                    styles.pageNavBtn,
                    currentPage === 1 && styles.pageNavBtnDisabled,
                  ]}
                  onPress={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="chevron-back"
                    size={16}
                    color={currentPage === 1 ? '#94A3B8' : '#0B3B82'}
                  />
                  <Text
                    style={[
                      styles.pageNavBtnText,
                      currentPage === 1 && styles.pageNavBtnTextDisabled,
                    ]}
                  >
                    Prev
                  </Text>
                </TouchableOpacity>

                {/* Page Number Pills */}
                <View style={styles.pageNumbersRow}>
                  {getPageNumbers().map((pageNum) => {
                    const isActive = pageNum === currentPage;
                    return (
                      <TouchableOpacity
                        key={pageNum}
                        style={[styles.pageNumberPill, isActive && styles.pageNumberPillActive]}
                        onPress={() => handlePageChange(pageNum)}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.pageNumberText,
                            isActive && styles.pageNumberTextActive,
                          ]}
                        >
                          {pageNum}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Next Button */}
                <TouchableOpacity
                  style={[
                    styles.pageNavBtn,
                    currentPage === totalPages && styles.pageNavBtnDisabled,
                  ]}
                  onPress={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.pageNavBtnText,
                      currentPage === totalPages && styles.pageNavBtnTextDisabled,
                    ]}
                  >
                    Next
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={currentPage === totalPages ? '#94A3B8' : '#0B3B82'}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Selected Profile Detail Modal */}
      {selectedProfile && (
        <Modal
          visible={!!selectedProfile}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedProfile(null)}
        >
          <View style={styles.profileModalOverlay}>
            <View style={styles.profileCardModal}>
              <LinearGradient
                colors={['#071D3F', '#0B3B82']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.profileModalGradientHead}
              >
                <TouchableOpacity
                  style={styles.profileModalClose}
                  onPress={() => setSelectedProfile(null)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={20} color="#FFFFFF" />
                </TouchableOpacity>

                {selectedProfile.avatar ? (
                  <Image source={{ uri: selectedProfile.avatar }} style={styles.profileModalAvatar} />
                ) : (
                  <View
                    style={[
                      styles.profileModalAvatar,
                      {
                        backgroundColor: getAvatarColor(selectedProfile.name),
                        alignItems: 'center',
                        justifyContent: 'center',
                      },
                    ]}
                  >
                    <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 24 }}>
                      {getInitials(selectedProfile.name)}
                    </Text>
                  </View>
                )}
                <Text style={styles.profileModalName}>{selectedProfile.name}</Text>
                <Text style={styles.profileModalCollege}>{selectedProfile.college}</Text>
                <View style={styles.profileModalBadgePill}>
                  <Ionicons name="location" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                  <Text style={styles.profileModalBadgeText}>
                    {selectedProfile.city}, {selectedProfile.state}
                  </Text>
                </View>
              </LinearGradient>

              <ScrollView style={styles.profileModalBody} showsVerticalScrollIndicator={false}>
                <View style={styles.modalDetailRow}>
                  <Ionicons name="calendar-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Academic Timeline</Text>
                    <Text style={styles.modalDetailValue}>
                      {selectedProfile.batch} • Passing Year: {selectedProfile.passingYear}
                    </Text>
                  </View>
                </View>

                {selectedProfile.degree ? (
                  <View style={styles.modalDetailRow}>
                    <Ionicons name="school-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalDetailLabel}>Program / Degree</Text>
                      <Text style={styles.modalDetailValue}>{selectedProfile.degree}</Text>
                    </View>
                  </View>
                ) : null}

                {selectedProfile.designation ? (
                  <View style={styles.modalDetailRow}>
                    <Ionicons name="briefcase-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalDetailLabel}>Professional Role</Text>
                      <Text style={styles.modalDetailValue}>
                        {selectedProfile.designation}
                        {selectedProfile.company ? ` at ${selectedProfile.company}` : ''}
                      </Text>
                    </View>
                  </View>
                ) : null}

                <View style={styles.modalDetailRow}>
                  <Ionicons name="location-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Corresponding Address</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.address}</Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="call-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Contact Number</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.mobile || 'Not disclosed'}</Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="mail-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Email ID</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.email || 'Not disclosed'}</Text>
                  </View>
                </View>

                <View style={styles.modalActionButtonsRow}>
                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: '#DC2626' }]}
                    onPress={() => handleOpenMap(selectedProfile.address)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="navigate" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.modalActionBtnText}>Directions</Text>
                  </TouchableOpacity>

                  {selectedProfile.mobile ? (
                    <TouchableOpacity
                      style={[styles.modalActionBtn, { backgroundColor: '#16A34A' }]}
                      onPress={() => handleCall(selectedProfile)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="call" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                      <Text style={styles.modalActionBtnText}>Call</Text>
                    </TouchableOpacity>
                  ) : null}

                  {selectedProfile.email ? (
                    <TouchableOpacity
                      style={[styles.modalActionBtn, { backgroundColor: '#0B3B82' }]}
                      onPress={() => handleEmail(selectedProfile)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="mail" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                      <Text style={styles.modalActionBtnText}>Email</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Contact Card Modal */}
      <ContactCardModal
        visible={contactCard.visible}
        type={contactCard.type}
        name={contactCard.name}
        value={contactCard.value}
        onClose={() => setContactCard((prev) => ({ ...prev, visible: false }))}
      />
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  topBarSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 1,
  },
  homeShortcutButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  controlHeaderSection: {
    backgroundColor: '#FFFFFF',
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },
  cityChipsScroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 10,
  },
  cityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cityChipActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  cityChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  cityChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  resultsCountText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  exportNearbyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  exportNearbyBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  entriesDropdownWrapper: {
    position: 'relative',
    zIndex: 10,
  },
  entriesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  entriesPillLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  entriesPillValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  entriesDropdownMenu: {
    position: 'absolute',
    top: 32,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minWidth: 110,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 999,
  },
  entriesDropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  entriesDropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesDropdownText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '500',
  },
  entriesDropdownTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },

  nearbyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nearbyAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
    backgroundColor: '#E2E8F0',
  },
  nearbyNameCol: {
    flex: 1,
    paddingRight: 6,
  },
  nearbyNameText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  nearbyCollegeSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  nearbyDesignationSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0B3B82',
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
    borderRadius: 6,
  },
  batchPillLabel: {
    fontSize: 10,
    color: '#64748B',
    marginRight: 2,
  },
  batchPillVal: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B3B82',
  },
  passingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  passingPillLabel: {
    fontSize: 10,
    color: '#64748B',
    marginRight: 2,
  },
  passingPillVal: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
  },

  degreePillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignSelf: 'flex-start',
  },
  degreePillText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },

  addressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  pinCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
  },
  addressValueText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 1,
  },

  actionToolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionCircleBtnPrimary: {
    backgroundColor: '#EAF3FF',
    borderColor: '#BFDBFE',
  },

  // Pagination Footer Card
  paginationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    marginTop: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  paginationInfoText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 12,
  },
  paginationButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 2,
  },
  pageNavBtnDisabled: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
  pageNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  pageNavBtnTextDisabled: {
    color: '#94A3B8',
  },
  pageNumbersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pageNumberPill: {
    minWidth: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 6,
  },
  pageNumberPillActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  pageNumberText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  pageNumberTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  // Empty State
  emptyStateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyStateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
  },
  emptyStateSub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 280,
  },
  clearFiltersBtn: {
    marginTop: 16,
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  clearFiltersBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  profileModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  profileCardModal: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
  },
  profileModalGradientHead: {
    padding: 20,
    alignItems: 'center',
    position: 'relative',
  },
  profileModalClose: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileModalAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    marginBottom: 10,
  },
  profileModalName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileModalCollege: {
    fontSize: 12,
    color: '#E0E7FF',
    marginTop: 2,
  },
  profileModalBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    marginTop: 8,
  },
  profileModalBadgeText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  profileModalBody: {
    padding: 18,
  },
  modalDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalDetailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  modalDetailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  modalActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    marginBottom: 10,
  },
  modalActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 12,
  },
  modalActionBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
