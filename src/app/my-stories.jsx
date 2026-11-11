import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MY_STORIES_LIST } from '../constants/storiesData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function MyStoriesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [myStories, setMyStories] = useState(MY_STORIES_LIST);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const filteredStories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return myStories;
    return myStories.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [myStories, searchQuery]);

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Story',
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setMyStories((prev) => prev.filter((s) => s.id !== item.id));
            Alert.alert('Deleted', `"${item.title}" has been removed.`);
          },
        },
      ]
    );
  };

  const handleEdit = (item) => {
    Alert.alert('Edit Story', `Edit details for "${item.title}".`);
  };

  const handleView = (item) => {
    router.push({
      pathname: '/story-detail',
      params: { id: item.id === 'my-story-1' ? 'story-1' : 'story-3', title: item.title },
    });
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
          <Text style={styles.topBarSubtitle}>MY STORIES PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarHomeBtn}
          onPress={() => router.push('/create-story')}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Title Row */}
        <View style={styles.pageHeaderRow}>
          <View>
            <Text style={styles.pageTitle}>My Story</Text>
            <Text style={styles.pageSubtitle}>alumni.vcsguuhf.ac.in/story/my-story</Text>
          </View>
        </View>

        {/* Card Container */}
        <View style={styles.cardContainer}>
          {/* Controls Bar: Search & Show Entries */}
          <View style={styles.controlsRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search story..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.entriesWrapper}>
              <Text style={styles.entriesLabel}>Show</Text>
              <TouchableOpacity
                style={styles.entriesPill}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.entriesPillText}>{entriesPerPage}</Text>
                <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 4 }} />
              </TouchableOpacity>
              <Text style={styles.entriesLabel}>entries</Text>
            </View>
          </View>

          {showEntriesDropdown && (
            <View style={styles.entriesDropdownMenu}>
              {[10, 25, 50, 100].map((num) => (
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
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* View Mode Toggle: Card View vs Table View */}
          <View style={styles.viewModeToggleRow}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('cards')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="albums-outline"
                size={14}
                color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.viewToggleText,
                  viewMode === 'cards' && styles.viewToggleTextActive,
                ]}
              >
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
              <Text
                style={[
                  styles.viewToggleText,
                  viewMode === 'table' && styles.viewToggleTextActive,
                ]}
              >
                Table View
              </Text>
            </TouchableOpacity>
          </View>

          {/* DUAL VIEW: CARDS OR HORIZONTAL TABLE */}
          {viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredStories.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="book-outline" size={42} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Stories Found</Text>
                  <Text style={styles.emptyCardSubtitle}>You haven't published any stories yet. Share your journey today!</Text>
                </View>
              ) : (
                filteredStories.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.storyItemCard}>
                    <View style={styles.cardHeaderRow}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.cardStoryTitle}>{item.title}</Text>
                        <View style={styles.cardCategoryRow}>
                          <View style={styles.categoryPill}>
                            <Text style={styles.categoryPillText}>{item.category}</Text>
                          </View>
                          <View style={styles.statusApprovedBadge}>
                            <Text style={styles.statusApprovedText}>{item.status}</Text>
                          </View>
                          <View style={styles.viewsBadge}>
                            <Ionicons name="eye-outline" size={11} color="#64748B" style={{ marginRight: 3 }} />
                            <Text style={styles.viewsBadgeText}>{item.viewsCount} views</Text>
                          </View>
                        </View>
                      </View>
                    </View>

                    <Text style={styles.cardStorySummary}>{item.summary}</Text>

                    <View style={styles.cardDivider} />

                    <View style={styles.cardMetaGrid}>
                      <View style={styles.cardMetaItem}>
                        <Ionicons name="calendar-outline" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                        <Text style={styles.cardMetaText}>{item.date}</Text>
                      </View>
                    </View>

                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.cardActionPillBtn}
                        onPress={() => handleView(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="eye-outline" size={15} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.cardActionPillText}>Read</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionPillBtn, { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' }]}
                        onPress={() => handleEdit(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="create-outline" size={15} color="#475569" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionPillText, { color: '#475569' }]}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.cardActionPillBtn, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="trash-outline" size={15} color="#DC2626" style={{ marginRight: 4 }} />
                        <Text style={[styles.cardActionPillText, { color: '#DC2626' }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          ) : (
            <>
              {/* Scroll Hint Badge */}
              <View style={styles.scrollHintBadge}>
                <Ionicons name="swap-horizontal" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.scrollHintText}>Swipe horizontally to view all columns</Text>
              </View>

              {/* Horizontal Scrollable Table Container */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                persistentScrollbar={true}
                contentContainerStyle={styles.horizontalTableScroll}
              >
                <View style={styles.tableInnerWrapper}>
                  {/* Table Header Row */}
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, { width: 190 }]}>Story Title</Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Category</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Date</Text>
                    <Text style={[styles.tableHeaderCell, { width: 95 }]}>Status</Text>
                    <Text style={[styles.tableHeaderCell, { width: 80 }]}>Views</Text>
                    <Text style={[styles.tableHeaderCell, { width: 100, textAlign: 'center' }]}>Action</Text>
                  </View>

                  {/* Table Rows */}
                  {filteredStories.length === 0 ? (
                    <View style={styles.emptyTableState}>
                      <Text style={styles.emptyTableText}>No stories found</Text>
                    </View>
                  ) : (
                    filteredStories.slice(0, entriesPerPage).map((item, idx) => (
                      <View
                        key={item.id}
                        style={[
                          styles.tableDataRow,
                          idx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd,
                        ]}
                      >
                        <View style={{ width: 190, paddingRight: 10 }}>
                          <Text style={styles.storyTitleText}>{item.title}</Text>
                        </View>
                        <View style={{ width: 140 }}>
                          <View style={styles.categoryPill}>
                            <Text style={styles.categoryPillText}>{item.category}</Text>
                          </View>
                        </View>
                        <View style={{ width: 120 }}>
                          <Text style={styles.metaText}>{item.date}</Text>
                        </View>
                        <View style={{ width: 95 }}>
                          <View style={styles.statusApprovedBadge}>
                            <Text style={styles.statusApprovedText}>{item.status}</Text>
                          </View>
                        </View>
                        <View style={{ width: 80 }}>
                          <Text style={styles.metaText}>{item.viewsCount}</Text>
                        </View>
                        <View style={[styles.actionCol, { width: 100, justifyContent: 'center' }]}>
                          <TouchableOpacity
                            style={styles.actionIconBtn}
                            onPress={() => handleView(item)}
                          >
                            <Ionicons name="eye-outline" size={15} color="#0B3B82" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.actionIconBtn, { marginLeft: 6 }]}
                            onPress={() => handleEdit(item)}
                          >
                            <Ionicons name="create-outline" size={15} color="#475569" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.actionIconBtn, { marginLeft: 6 }]}
                            onPress={() => handleDelete(item)}
                          >
                            <Ionicons name="trash-outline" size={15} color="#DC2626" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              </ScrollView>
            </>
          )}

          {/* Table Footer */}
          <View style={styles.tableFooterRow}>
            <Text style={styles.footerCountText}>
              Showing 1 to {Math.min(filteredStories.length, entriesPerPage)} of {filteredStories.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageBtn} disabled>
                <Text style={styles.pageBtnText}>«</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pageBtn} disabled>
                <Text style={styles.pageBtnText}>»</Text>
              </TouchableOpacity>
            </View>
          </View>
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
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C89933',
    letterSpacing: 1,
    marginTop: 2,
  },
  topBarHomeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  pageHeaderRow: {
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  pageSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    paddingVertical: 0,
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
  entriesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  entriesPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    position: 'absolute',
    top: 60,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    zIndex: 99,
    paddingVertical: 4,
    width: 110,
    elevation: 6,
  },
  entriesDropdownItem: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  entriesDropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesDropdownText: {
    fontSize: 12,
    color: '#334155',
  },
  entriesDropdownTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  viewModeToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 3,
    marginBottom: 12,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 8,
  },
  viewToggleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 2 },
    }),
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
  cardsListContainer: {
    gap: 12,
    marginBottom: 14,
  },
  storyItemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 1 },
    }),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardStoryTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  cardCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  statusApprovedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusApprovedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  viewsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  viewsBadgeText: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '600',
  },
  cardStorySummary: {
    fontSize: 12.5,
    color: '#475569',
    marginTop: 8,
    lineHeight: 18,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  cardMetaGrid: {
    gap: 6,
    marginBottom: 12,
  },
  cardMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMetaText: {
    fontSize: 12,
    color: '#475569',
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  cardActionPillBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingVertical: 7,
    borderRadius: 8,
  },
  cardActionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  emptyCardState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  scrollHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  scrollHintText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  horizontalTableScroll: {
    paddingBottom: 6,
  },
  tableInnerWrapper: {
    minWidth: 850,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    minWidth: 850,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  emptyTableState: {
    width: 850,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyTableText: {
    fontSize: 13.5,
    color: '#64748B',
    fontStyle: 'italic',
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tableRowEven: {
    backgroundColor: '#FFFFFF',
  },
  tableRowOdd: {
    backgroundColor: '#FCFDFF',
  },
  storyTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  metaText: {
    fontSize: 11.5,
    color: '#475569',
  },
  actionCol: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  footerCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
});
