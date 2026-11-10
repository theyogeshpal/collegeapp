import React, { useState, useMemo } from 'react';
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
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { ALUMNI_DIRECTORY_DATA, DIRECTORY_FILTER_OPTIONS } from '../constants/directoryData';
import { useAuth } from '../context/AuthContext';
import ContactCardModal from '../components/common/ContactCardModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AlumniNearbyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  // Search & Location Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All Locations');

  // Profile Detail Modal
  const [selectedProfile, setSelectedProfile] = useState(null);

  // Contact Modal (Matching Screenshots 1 & 2)
  const [contactCard, setContactCard] = useState({
    visible: false,
    type: 'call',
    name: '',
    value: '',
  });

  // Filtered Nearby List
  const filteredNearby = useMemo(() => {
    return ALUMNI_DIRECTORY_DATA.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.college.toLowerCase().includes(q) ||
        item.batch.includes(q);

      const matchesCity =
        selectedCity === 'All Locations' ||
        item.city === selectedCity ||
        item.address.toLowerCase().includes(selectedCity.toLowerCase());

      return matchesSearch && matchesCity;
    });
  }, [searchQuery, selectedCity]);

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
      {/* ========================================================
          1. TOP APP BAR
          ======================================================== */}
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

      {/* ========================================================
          2. LOCATION CONTROLS & SEARCH BAR
          ======================================================== */}
      <View style={styles.controlHeaderSection}>
        <View style={styles.searchBox}>
          <Ionicons name="location-outline" size={18} color="#0B3B82" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by city, address, or alumni name..."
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

        {/* Quick Location Chips Scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cityChipsScroll}
        >
          {DIRECTORY_FILTER_OPTIONS.locations.map((loc) => {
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

        <View style={styles.resultsBar}>
          <Text style={styles.resultsCountText}>
            Showing <Text style={{ fontWeight: '800', color: '#0F172A' }}>{filteredNearby.length}</Text> alumni in this vicinity
          </Text>
        </View>
      </View>

      {/* ========================================================
          3. NEARBY ALUMNI CARDS (1:1 with Screenshot 2)
          ======================================================== */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {filteredNearby.length === 0 ? (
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
          filteredNearby.map((item) => (
            <View key={item.id} style={styles.nearbyCard}>
              {/* Header row: Avatar, Name, Batch & Passing */}
              <View style={styles.cardHeaderRow}>
                <Image source={{ uri: item.avatar }} style={styles.nearbyAvatar} />

                <View style={styles.nearbyNameCol}>
                  <Text style={styles.nearbyNameText}>{item.name}</Text>
                  <Text style={styles.nearbyCollegeSub}>{item.college}</Text>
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

              {/* Corresponding Address Row (Screenshot Column) */}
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

              {/* Action Toolbar Row (Call, Email, Chat, View Profile) */}
              <View style={styles.actionToolbarRow}>
                <TouchableOpacity
                  style={styles.actionCircleBtn}
                  onPress={() => handleCall(item)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="call" size={16} color="#16A34A" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionCircleBtn}
                  onPress={() => handleEmail(item)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="mail" size={16} color="#0284C7" />
                </TouchableOpacity>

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
                      params: { id: item.id },
                    })
                  }
                  activeOpacity={0.7}
                >
                  <Ionicons name="eye" size={16} color="#0B3B82" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* ========================================================
          4. PROFILE DETAILS MODAL
          ======================================================== */}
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

                <Image source={{ uri: selectedProfile.avatar }} style={styles.profileModalAvatar} />
                <Text style={styles.profileModalName}>{selectedProfile.name}</Text>
                <Text style={styles.profileModalCollege}>{selectedProfile.college}</Text>
                <View style={styles.profileModalBadgePill}>
                  <Ionicons name="location" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                  <Text style={styles.profileModalBadgeText}>{selectedProfile.city}, {selectedProfile.state}</Text>
                </View>
              </LinearGradient>

              <ScrollView style={styles.profileModalBody} showsVerticalScrollIndicator={false}>
                <View style={styles.modalDetailRow}>
                  <Ionicons name="calendar-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Academic Timeline</Text>
                    <Text style={styles.modalDetailValue}>
                      Batch: {selectedProfile.batch} • Passing Year: {selectedProfile.passingYear}
                    </Text>
                  </View>
                </View>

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
                    <Text style={styles.modalDetailValue}>{selectedProfile.mobile}</Text>
                  </View>
                </View>

                <View style={styles.modalDetailRow}>
                  <Ionicons name="mail-outline" size={16} color="#0B3B82" style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalDetailLabel}>Email ID</Text>
                    <Text style={styles.modalDetailValue}>{selectedProfile.email}</Text>
                  </View>
                </View>

                {/* Direct Action Buttons */}
                <View style={styles.modalActionButtonsRow}>
                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: '#DC2626' }]}
                    onPress={() => handleOpenMap(selectedProfile.address)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="navigate" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.modalActionBtnText}>Directions</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: '#16A34A' }]}
                    onPress={() => handleCall(selectedProfile)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="call" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.modalActionBtnText}>Call</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modalActionBtn, { backgroundColor: '#0B3B82' }]}
                    onPress={() => handleEmail(selectedProfile)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="mail" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.modalActionBtnText}>Email</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* CALL / MAIL MODAL POPUP (Matching Screenshots 1 & 2) */}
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

  // 1. TOP APP BAR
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

  // 2. LOCATION CONTROLS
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
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  resultsCountText: {
    fontSize: 12,
    color: '#64748B',
  },

  // 3. NEARBY ALUMNI CARDS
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

  // Address Box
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

  // Action Toolbar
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

  // 4. PROFILE DETAIL MODAL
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
