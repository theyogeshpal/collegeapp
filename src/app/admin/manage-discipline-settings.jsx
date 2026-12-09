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

export default function ManageDisciplineSettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 20
  );

  const [disciplines, setDisciplines] = useState([]);
  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [isLoading, setIsLoading] = useState(true);

  // Fetch live disciplines and courses from API
  useEffect(() => {
    let isMounted = true;
    Promise.all([settingsApi.getDisciplines(), settingsApi.getCourses()])
      .then(([discRes, courseRes]) => {
        if (!isMounted) return;
        if (discRes?.data && Array.isArray(discRes.data)) {
          setDisciplines(discRes.data);
        } else if (Array.isArray(discRes)) {
          setDisciplines(discRes);
        } else {
          setDisciplines([]);
        }

        if (courseRes?.data && Array.isArray(courseRes.data)) {
          setCourses(courseRes.data);
        } else if (Array.isArray(courseRes)) {
          setCourses(courseRes);
        } else {
          setCourses([]);
        }
      })
      .catch((err) => {
        console.error('Error loading disciplines/courses:', err);
        if (isMounted) {
          setDisciplines([]);
          setCourses([]);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [disciplineName, setDisciplineName] = useState('');
  const [shortName, setShortName] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [courseDropdownOpen, setCourseDropdownOpen] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin');
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setDisciplineName('');
    setShortName('');
    setSelectedCourse(
      courses.find((c) => c.name.includes('Bachelors'))?.name ||
        courses[0]?.name ||
        'Bachelors of Science (B.Sc.)/ B.Sc. (Hons.)'
    );
    setCourseDropdownOpen(false);
    setModalVisible(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setDisciplineName(item.name);
    setShortName(item.shortName || '');
    setSelectedCourse(item.courseDegree || courses[0]?.name || '');
    setCourseDropdownOpen(false);
    setModalVisible(true);
  };

  const handleSaveDiscipline = () => {
    if (!disciplineName.trim()) {
      Alert.alert('Validation Error', 'Discipline name is required.');
      return;
    }
    if (!shortName.trim()) {
      Alert.alert('Validation Error', 'Short name is required.');
      return;
    }
    if (!selectedCourse.trim()) {
      Alert.alert('Validation Error', 'Course/Degree is required.');
      return;
    }

    if (editingItem) {
      setDisciplines((prev) =>
        prev.map((d) =>
          d.id === editingItem.id
            ? {
                ...d,
                name: disciplineName.trim(),
                shortName: shortName.trim(),
                courseDegree: selectedCourse.trim(),
              }
            : d
        )
      );
      Alert.alert('Success', 'Discipline updated successfully!');
    } else {
      const newDiscipline = {
        id: `disc-${Date.now()}`,
        sl: disciplines.length + 1,
        name: disciplineName.trim(),
        shortName: shortName.trim(),
        courseDegree: selectedCourse.trim(),
      };
      setDisciplines((prev) => [newDiscipline, ...prev]);
      Alert.alert('Success', 'New discipline added successfully!');
    }

    setModalVisible(false);
  };

  const handleDelete = (item) => {
    Alert.alert('Delete Discipline', `Are you sure you want to delete "${item.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setDisciplines((prev) => prev.filter((d) => d.id !== item.id));
        },
      },
    ]);
  };

  // Filter list
  const filteredList = disciplines.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.shortName && d.shortName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.courseDegree && d.courseDegree.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
              Discipline Setting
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
            <Text style={styles.cardSectionTitle}>Discipline Setting</Text>
            <TouchableOpacity
              style={styles.btnAddGreen}
              onPress={handleOpenAddModal}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.btnAddGreenText}>+ Add Discipline</Text>
            </TouchableOpacity>
          </View>

          
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Discipline"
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
              Showing {filteredList.length} of {disciplines.length} entries
            </Text>
            <View style={styles.toggleBtnGroup}>
              <TouchableOpacity
                style={[styles.toggleBtn, viewMode === 'cards' && styles.toggleBtnActive]}
                onPress={() => setViewMode('cards')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="grid-outline"
                  size={14}
                  color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.toggleBtnText,
                    viewMode === 'cards' && styles.toggleBtnTextActive,
                  ]}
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
                  size={14}
                  color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                />
                <Text
                  style={[
                    styles.toggleBtnText,
                    viewMode === 'table' && styles.toggleBtnTextActive,
                  ]}
                >
                  Table
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          
          {filteredList.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="school-outline" size={38} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No disciplines found</Text>
              <Text style={styles.emptySubtitle}>Try searching with another keyword</Text>
            </View>
          ) : viewMode === 'cards' ? (
            /* CARDS VIEW */
            <View style={styles.cardsWrapper}>
              {filteredList.map((item, idx) => (
                <View key={item.id} style={styles.batchCard}>
                  <View style={styles.batchCardTop}>
                    <View style={styles.slCircle}>
                      <Text style={styles.slCircleText}>{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.batchCardName}>{item.name}</Text>
                      {item.shortName ? (
                        <Text style={styles.batchShortName}>Short: {item.shortName}</Text>
                      ) : null}
                    </View>
                    <View style={styles.actionBtnRow}>
                      <TouchableOpacity
                        style={styles.actionBtnSquare}
                        onPress={() => handleOpenEditModal(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="create-outline" size={15} color="#64748B" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtnSquare, { marginLeft: 6 }]}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="trash-outline" size={15} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  
                  {item.courseDegree ? (
                    <View style={styles.batchCardBottom}>
                      <View style={styles.limeCourseBadge}>
                        <Text style={styles.limeCourseBadgeText}>{item.courseDegree}</Text>
                      </View>
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          ) : (
            /* TABLE VIEW (with horizontal scroll) */
            <View>
              <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.horizontalScroll}>
                <View style={styles.tableBox}>
                  
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableTh, { width: 55 }]}>SL#</Text>
                    <Text style={[styles.tableTh, { width: 170 }]}>Discipline</Text>
                    <Text style={[styles.tableTh, { width: 120 }]}>Short Name</Text>
                    <Text style={[styles.tableTh, { width: 230 }]}>Course/Degree</Text>
                    <Text style={[styles.tableTh, { width: 85, textAlign: 'center' }]}>Action</Text>
                  </View>

                  
                  {filteredList.map((item, idx) => (
                    <View
                      key={item.id}
                      style={[
                        styles.tableRow,
                        idx % 2 === 1 && { backgroundColor: '#F8FAFC' },
                      ]}
                    >
                      <Text style={[styles.tableTd, { width: 55 }]}>{idx + 1}</Text>
                      <Text style={[styles.tableTd, { width: 170, fontWeight: '600', color: '#0F172A' }]}>
                        {item.name}
                      </Text>
                      <Text style={[styles.tableTd, { width: 120, color: '#475569' }]}>
                        {item.shortName || '-'}
                      </Text>
                      <View style={{ width: 230, justifyContent: 'center', alignItems: 'flex-start' }}>
                        <View style={styles.limeCourseBadge}>
                          <Text style={styles.limeCourseBadgeText} numberOfLines={1}>
                            {item.courseDegree}
                          </Text>
                        </View>
                      </View>
                      <View style={[styles.tableTdAction, { width: 85 }]}>
                        <TouchableOpacity
                          style={styles.actionBtnSquare}
                          onPress={() => handleOpenEditModal(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="create-outline" size={15} color="#64748B" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionBtnSquare, { marginLeft: 6 }]}
                          onPress={() => handleDelete(item)}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="trash-outline" size={15} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>
              <Text style={styles.tableScrollHint}>
                Swipe horizontally to view full columns
              </Text>
            </View>
          )}

          
          <View style={styles.paginationRow}>
            <Text style={styles.paginationInfo}>
              Showing 1 to {filteredList.length} of {filteredList.length} entries
            </Text>
            <View style={styles.pageButtons}>
              <TouchableOpacity style={styles.pageArrow} disabled>
                <Ionicons name="chevron-back" size={13} color="#94A3B8" />
              </TouchableOpacity>
              <View style={styles.pageNumberActive}>
                <Text style={styles.pageNumberActiveText}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageArrow} disabled>
                <Ionicons name="chevron-forward" size={13} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalCard}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit Discipline' : 'Add Discipline'}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Discipline <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                placeholder="Type Discipline Name"
                placeholderTextColor="#94A3B8"
                value={disciplineName}
                onChangeText={setDisciplineName}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Short Name <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.formInput}
                placeholder="Type Short Name"
                placeholderTextColor="#94A3B8"
                value={shortName}
                onChangeText={setShortName}
              />
            </View>

            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>
                Course/Degree <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TouchableOpacity
                style={styles.dropdownTrigger}
                onPress={() => setCourseDropdownOpen(!courseDropdownOpen)}
                activeOpacity={0.8}
              >
                <Text style={styles.dropdownValueText} numberOfLines={1}>
                  {selectedCourse || '--Select Course/Degree--'}
                </Text>
                <Ionicons
                  name={courseDropdownOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#64748B"
                />
              </TouchableOpacity>

              {courseDropdownOpen && (
                <ScrollView style={[styles.dropdownMenu, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                  {courses.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.dropdownMenuItem,
                        selectedCourse === c.name && styles.dropdownMenuItemActive,
                      ]}
                      onPress={() => {
                        setSelectedCourse(c.name);
                        setCourseDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownMenuText,
                          selectedCourse === c.name && styles.dropdownMenuTextActive,
                        ]}
                      >
                        {c.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            
            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.btnModalSaveGreen}
                onPress={handleSaveDiscipline}
                activeOpacity={0.85}
              >
                <Text style={styles.btnModalSaveGreenText}>Save</Text>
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
  mainScrollView: {
    flex: 1,
  },
  scrollBodyContainer: {
    padding: 12,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
  btnAddGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 7,
    gap: 4,
  },
  btnAddGreenText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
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
  viewToggleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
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
  cardsWrapper: {
    gap: 10,
  },
  batchCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 9,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  batchCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batchCardBottom: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
  },
  slCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slCircleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  batchCardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  batchShortName: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  limeCourseBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
  },
  limeCourseBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtnSquare: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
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
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tableTh: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  tableTd: {
    fontSize: 12,
    color: '#0F172A',
  },
  tableTdAction: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableScrollHint: {
    fontSize: 10,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
    fontStyle: 'italic',
  },
  paginationRow: {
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
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  formGroup: {
    marginBottom: 14,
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
  dropdownTrigger: {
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
  dropdownValueText: {
    fontSize: 12,
    color: '#0F172A',
    flex: 1,
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    marginTop: 4,
    maxHeight: 140,
    overflow: 'hidden',
  },
  dropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownMenuItemActive: {
    backgroundColor: '#F1F5F9',
  },
  dropdownMenuText: {
    fontSize: 12,
    color: '#334155',
  },
  dropdownMenuTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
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
});
