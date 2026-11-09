import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';
import {
  EVENTS_PAGE_DATA,
  ALL_STORIES_PAGE_DATA,
} from '../../constants/eventsData';
import EventsTabsBar from '../../components/events/EventsTabsBar';
import AppHeaderBar from '../../components/common/AppHeaderBar';
import MyEventModal from '../../components/events/MyEventModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function EventsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);

  // My Event Command Center Modal
  const [myEventModalVisible, setMyEventModalVisible] = useState(false);

  // 2 Main Tabs matching user requirement: 'events' (CAMPUS EVENTS) | 'stories' (ALUMNI STORIES)
  const [activeTab, setActiveTab] = useState('events');
  const [searchQuery, setSearchQuery] = useState('');
  const [eventsSubFilter, setEventsSubFilter] = useState('all'); // 'all' | 'upcoming' | 'past'
  const [listingPosY, setListingPosY] = useState(0);

  const { hero, pastEvents, stories } = EVENTS_PAGE_DATA;
  const { hero: storiesHero, featuredStory, latestChroniclesHeading, latestChroniclesSub } =
    ALL_STORIES_PAGE_DATA;

  // Search filtering
  const filteredPastEvents = useMemo(() => {
    if (!searchQuery.trim()) return pastEvents;
    const q = searchQuery.toLowerCase();
    return pastEvents.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.month.toLowerCase().includes(q)
    );
  }, [searchQuery, pastEvents]);

  const filteredStories = useMemo(() => {
    if (!searchQuery.trim()) return stories;
    const q = searchQuery.toLowerCase();
    return stories.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.author && s.author.toLowerCase().includes(q))
    );
  }, [searchQuery, stories]);

  // Non-featured stories for Latest Alumni Chronicles
  const latestChroniclesList = useMemo(() => {
    return filteredStories.filter((s) => s.id !== 'story-1');
  }, [filteredStories]);

  const scrollToContent = () => {
    if (scrollViewRef.current && listingPosY > 0) {
      scrollViewRef.current.scrollTo({
        y: listingPosY - 10,
        animated: true,
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* 1. TOP APP BAR WITH MY EVENT COMMAND CENTER TRIGGER */}
      <AppHeaderBar
        rightElement={
          <TouchableOpacity
            style={styles.myEventHeaderBtn}
            onPress={() => setMyEventModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="calendar" size={14} color="#FFFFFF" style={{ marginRight: 5 }} />
            <Text style={styles.myEventHeaderBtnText}>My Event</Text>
          </TouchableOpacity>
        }
      />

      {/* 2. SEARCH BAR */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="#64748B" style={styles.searchIcon} />
          <TextInput
            placeholder="Search conclaves, stories, venues, batches..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color="#94A3B8" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* 3. DUAL SUB-PAGES TABS BAR (CAMPUS EVENTS | ALUMNI STORIES) */}
      <EventsTabsBar activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* 4. MAIN SCROLLABLE CONTENT */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================
            TAB 1: CAMPUS EVENTS
           ======================================================== */}
        {activeTab === 'events' && (
          <View>
            {/* Cinematic Hero */}
            <View style={styles.subHeroWrap}>
              <LinearGradient
                colors={['#071D3F', '#0B3B82', '#1558B0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={styles.subHeroInner}>
                <View style={styles.badgeRow}>
                  <View style={styles.badgePillWhite}>
                    <Ionicons name="school" size={11} color="#F7D58B" style={{ marginRight: 5 }} />
                    <Text style={styles.badgePillWhiteText}>CAMPUS EVENTS</Text>
                  </View>
                  <View style={styles.badgePillGold}>
                    <Text style={styles.badgePillGoldText}>ALL GATHERINGS</Text>
                  </View>
                </View>

                <Text style={styles.subHeroTitle}>
                  Moments That <Text style={styles.subHeroTitleGold}>Inspire</Text>
                </Text>

                <Text style={styles.subHeroLead}>
                  Discover university events, alumni gatherings, celebrations, academic activities,
                  and stories that bring the VCSG UUHF community together.
                </Text>

                {/* Hero Actions Row: Explore Events Button + Breadcrumb */}
                <View style={styles.heroActionsRow}>
                  <TouchableOpacity
                    style={styles.exploreEventsBtn}
                    activeOpacity={0.88}
                    onPress={scrollToContent}
                  >
                    <Ionicons name="calendar-outline" size={14} color="#071D3F" style={{ marginRight: 6 }} />
                    <Text style={styles.exploreEventsBtnText}>Explore Events</Text>
                    <Ionicons name="arrow-down" size={13} color="#071D3F" style={{ marginLeft: 6 }} />
                  </TouchableOpacity>

                  <View style={styles.heroBreadcrumbPill}>
                    <Ionicons name="home-outline" size={12} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.heroBreadcrumbText}>Home / Events & Stories / All Events</Text>
                  </View>
                </View>

                {/* Floating Image Collage (Convocation, Alumni Meet, Campus Life) */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.heroCollageScroll}
                >
                  {(hero?.heroCards || []).map((card, idx) => (
                    <View
                      key={card.id}
                      style={[
                        styles.heroCollageCard,
                        idx === 0 && styles.heroCardRotate1,
                        idx === 1 && styles.heroCardRotate2,
                        idx === 2 && styles.heroCardRotate3,
                      ]}
                    >
                      <Image source={card.image} style={styles.heroCollageImg} resizeMode="cover" />
                      <View style={[styles.heroCollageTag, { backgroundColor: card.tagBg }]}>
                        <Ionicons
                          name={card.icon}
                          size={11}
                          color={card.tagColor}
                          style={{ marginRight: 4 }}
                        />
                        <Text style={[styles.heroCollageTagText, { color: card.tagColor }]}>
                          {card.title}
                        </Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.heroBottomArch} />
            </View>

            {/* Sub-Filters Pill Bar (All · Upcoming · Past Conclaves) */}
            <View
              style={styles.segmentedContainer}
              onLayout={(e) => setListingPosY(e.nativeEvent.layout.y)}
            >
              <TouchableOpacity
                style={[
                  styles.segmentedTab,
                  eventsSubFilter === 'all' && styles.segmentedTabActive,
                ]}
                onPress={() => setEventsSubFilter('all')}
              >
                <Text
                  style={[
                    styles.segmentedTabText,
                    eventsSubFilter === 'all' && styles.segmentedTabTextActive,
                  ]}
                >
                  All (4)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.segmentedTab,
                  eventsSubFilter === 'upcoming' && styles.segmentedTabActive,
                ]}
                onPress={() => setEventsSubFilter('upcoming')}
              >
                <Text
                  style={[
                    styles.segmentedTabText,
                    eventsSubFilter === 'upcoming' && styles.segmentedTabTextActive,
                  ]}
                >
                  Upcoming (0)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.segmentedTab,
                  eventsSubFilter === 'past' && styles.segmentedTabActive,
                ]}
                onPress={() => setEventsSubFilter('past')}
              >
                <Text
                  style={[
                    styles.segmentedTabText,
                    eventsSubFilter === 'past' && styles.segmentedTabTextActive,
                  ]}
                >
                  Past Conclaves (4)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Content for Events */}
            <View style={styles.mainPadding}>
              {eventsSubFilter === 'upcoming' ? (
                <View style={styles.emptyStateBox}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons name="calendar-outline" size={28} color="#0B3B82" />
                  </View>
                  <Text style={styles.emptyTitle}>No Upcoming Events Found</Text>
                  <Text style={styles.emptySubtitle}>
                    Stay tuned! New conclaves, reunions, and webinars will be announced soon on this portal.
                  </Text>
                </View>
              ) : (
                <View style={styles.cardsGrid}>
                  {filteredPastEvents.map((event) => (
                    <EventCardItem key={event.id} event={event} />
                  ))}
                </View>
              )}
            </View>
          </View>
        )}

        {/* ========================================================
            TAB 2: ALUMNI STORIES
           ======================================================== */}
        {activeTab === 'stories' && (
          <View>
            {/* Cinematic Hero: Stories That Connect Us */}
            <View style={styles.subHeroWrap}>
              <LinearGradient
                colors={['#071D3F', '#0B3B82', '#1558B0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={styles.subHeroInner}>
                <View style={styles.badgeRow}>
                  <View style={styles.badgePillWhite}>
                    <Ionicons name="school" size={11} color="#F7D58B" style={{ marginRight: 5 }} />
                    <Text style={styles.badgePillWhiteText}>{storiesHero.badge}</Text>
                  </View>
                </View>

                <Text style={styles.subHeroTitle}>
                  {storiesHero.title}{' '}
                  <Text style={styles.subHeroTitleGold}>{storiesHero.titleHighlight}</Text>
                </Text>

                <Text style={styles.subHeroLead}>{storiesHero.lead}</Text>

                {/* Hero Actions Row: Explore Stories Button + Breadcrumb */}
                <View style={styles.heroActionsRow}>
                  <TouchableOpacity
                    style={styles.exploreEventsBtn}
                    activeOpacity={0.88}
                    onPress={scrollToContent}
                  >
                    <Ionicons name="book-outline" size={14} color="#071D3F" style={{ marginRight: 6 }} />
                    <Text style={styles.exploreEventsBtnText}>Explore Stories</Text>
                    <Ionicons name="arrow-down" size={13} color="#071D3F" style={{ marginLeft: 6 }} />
                  </TouchableOpacity>

                  <View style={styles.heroBreadcrumbPill}>
                    <Ionicons name="home-outline" size={12} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.heroBreadcrumbText}>{storiesHero.breadcrumb}</Text>
                  </View>
                </View>

                {/* Floating Tilted Cards Collage (Graduates & Campus) */}
                <View style={styles.storiesFloatingCollage}>
                  {(storiesHero?.floatingCards || []).map((c, i) => (
                    <View
                      key={c.id}
                      style={[
                        styles.storiesCollageCard,
                        i === 0 ? styles.storiesCard1 : styles.storiesCard2,
                      ]}
                    >
                      <Image source={c.image} style={styles.storiesCollageImg} resizeMode="cover" />
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.heroBottomArch} />
            </View>

            <View
              style={styles.mainPadding}
              onLayout={(e) => setListingPosY(e.nativeEvent.layout.y)}
            >
              {/* ----------------------------------------------------
                  FEATURED STORY CARD: Lane of Memories (Exact from screenshot)
                 ---------------------------------------------------- */}
              <TouchableOpacity
                style={styles.featuredStoryCard}
                activeOpacity={0.9}
                onPress={() =>
                  router.push({
                    pathname: '/story-detail',
                    params: { id: featuredStory.id },
                  })
                }
              >
                {/* Image */}
                <View style={styles.featuredStoryImgWrap}>
                  <Image source={featuredStory.image} style={styles.featuredStoryImg} resizeMode="cover" />
                </View>

                {/* Details */}
                <View style={styles.featuredStoryBody}>
                  {/* Badges: ⭐ Featured Story | 📅 Mar 31, 2025 */}
                  <View style={styles.featuredBadgeRow}>
                    <View style={styles.featuredStoryPill}>
                      <Ionicons name="star" size={11} color="#D97706" style={{ marginRight: 4 }} />
                      <Text style={styles.featuredStoryPillText}>Featured Story</Text>
                    </View>

                    <View style={styles.featuredDatePill}>
                      <Ionicons name="calendar-outline" size={11} color="#64748B" style={{ marginRight: 4 }} />
                      <Text style={styles.featuredDateText}>{featuredStory.date}</Text>
                    </View>
                  </View>

                  <Text style={styles.featuredStoryTitle}>{featuredStory.title}</Text>
                  <Text style={styles.featuredStorySubtitle}>{featuredStory.subtitle}</Text>

                  {/* Read Full Story Button */}
                  <View style={styles.featuredCtaRow}>
                    <View style={styles.featuredCtaBtn}>
                      <Text style={styles.featuredCtaBtnText}>Read Full Story</Text>
                      <Ionicons name="arrow-forward" size={13} color="#FFFFFF" style={{ marginLeft: 6 }} />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>

              {/* ----------------------------------------------------
                  LATEST ALUMNI CHRONICLES SECTION (5 Story Cards)
                 ---------------------------------------------------- */}
              <View style={styles.chroniclesHeaderWrap}>
                <Text style={styles.chroniclesSectionHeading}>{latestChroniclesHeading}</Text>
                <Text style={styles.chroniclesSectionSub}>{latestChroniclesSub}</Text>
              </View>

              {/* 5 Editorial Story Cards */}
              <View style={styles.cardsGrid}>
                {latestChroniclesList.map((story) => (
                  <StoryCardItem key={story.id} story={story} />
                ))}
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* 5. MY EVENT COMMAND CENTER MODAL */}
      <MyEventModal
        visible={myEventModalVisible}
        onClose={() => setMyEventModalVisible(false)}
        onSelectAllEvents={() => {
          setActiveTab('events');
          setEventsSubFilter('all');
        }}
        onSelectMyEvents={() => {
          setActiveTab('events');
          setEventsSubFilter('upcoming');
        }}
        onSelectMyTickets={() => {
          Alert.alert('My Tickets', 'You have 1 active alumni ticket for "Campus Reunion 2026".');
        }}
      />
    </KeyboardAvoidingView>
  );
}

// -------------------------------------------------------------
// Sub-components: EventCardItem, StoryCardItem
// -------------------------------------------------------------

function EventCardItem({ event }) {
  const router = useRouter();

  const handleOpenDetail = () => {
    router.push({
      pathname: '/event-detail',
      params: {
        id: event.id,
      },
    });
  };

  return (
    <TouchableOpacity
      style={styles.eventCard}
      activeOpacity={0.9}
      onPress={handleOpenDetail}
    >
      <View style={styles.eventImageWrap}>
        <Image source={event.image} style={styles.eventImage} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(7, 29, 63, 0.25)', 'transparent']}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.dateBadge}>
          <Text style={styles.dateDay}>{event.day}</Text>
          <Text style={styles.dateMonth}>{event.month}</Text>
        </View>
      </View>

      <View style={styles.eventBody}>
        <View style={styles.eventMetaRow}>
          <View style={styles.eventMetaItem}>
            <Ionicons name="time-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
            <Text style={styles.eventMetaText}>{event.time}</Text>
          </View>
          <View style={[styles.eventMetaItem, { flex: 1 }]}>
            <Ionicons name="location-sharp" size={13} color="#E11D48" style={{ marginRight: 4 }} />
            <Text style={styles.eventMetaText} numberOfLines={1}>
              {event.location}
            </Text>
          </View>
        </View>

        <Text style={styles.eventTitle} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.eventFooterRow}>
          <View style={styles.completedBadge}>
            <Ionicons name="checkmark-circle" size={13} color="#059669" style={{ marginRight: 4 }} />
            <Text style={styles.completedText}>Completed</Text>
          </View>

          <TouchableOpacity
            style={styles.eventLinkBtn}
            onPress={handleOpenDetail}
            activeOpacity={0.8}
          >
            <Text style={styles.eventLinkText}>View Recap</Text>
            <Ionicons name="arrow-forward" size={12} color="#0B3B82" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function StoryCardItem({ story }) {
  const router = useRouter();

  const handleOpenStory = () => {
    router.push({
      pathname: '/story-detail',
      params: {
        id: story.id,
      },
    });
  };

  return (
    <TouchableOpacity
      style={styles.storyCard}
      activeOpacity={0.9}
      onPress={handleOpenStory}
    >
      <View style={styles.storyImageWrap}>
        <Image source={story.image} style={styles.storyImage} resizeMode="cover" />
      </View>

      <View style={styles.storyBody}>
        <View style={styles.storyHeaderMetaRow}>
          <View style={styles.storyDateBadge}>
            <Ionicons name="calendar-outline" size={12} color="#64748B" style={{ marginRight: 4 }} />
            <Text style={styles.storyDateText}>{story.date}</Text>
          </View>

          <View style={styles.storyCategoryPill}>
            <Text style={styles.storyCategoryPillText}>{story.category}</Text>
          </View>
        </View>

        <Text style={styles.storyTitle} numberOfLines={2}>
          {story.title}
        </Text>

        <TouchableOpacity
          style={styles.storyCtaRow}
          onPress={handleOpenStory}
          activeOpacity={0.8}
        >
          <Text style={styles.storyCtaText}>Read Story</Text>
          <Ionicons name="arrow-forward" size={12} color="#0B3B82" style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

// -------------------------------------------------------------
// Styles
// -------------------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  mainPadding: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },

  /* MY EVENT HEADER BTN */
  myEventHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    ...SHADOWS.small,
  },
  myEventHeaderBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  /* 1. TOP NAVBAR */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 59, 130, 0.08)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F6F9FD',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.1)',
  },
  logoImage: {
    width: 28,
    height: 28,
  },
  titleColumn: {
    flex: 1,
  },
  shortName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0B1930',
    letterSpacing: 0.3,
  },
  fullName: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },

  /* 2. SEARCH BAR */
  searchContainer: {
    paddingHorizontal: SPACING.md,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#0B1930',
    paddingVertical: 0,
  },

  /* HERO FOR CAMPUS EVENTS & ALUMNI STORIES */
  subHeroWrap: {
    position: 'relative',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 28,
    overflow: 'hidden',
    backgroundColor: '#071D3F',
  },
  subHeroInner: {
    zIndex: 3,
  },
  subHeroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subHeroTitleGold: {
    color: '#F7D58B',
    fontWeight: '900',
  },
  subHeroLead: {
    fontSize: 13,
    color: 'rgba(234, 243, 255, 0.92)',
    lineHeight: 19,
    marginBottom: 16,
  },
  heroActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  exploreEventsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7D58B',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    elevation: 2,
  },
  exploreEventsBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  heroBreadcrumbPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
  },
  heroBreadcrumbText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  /* Floating Tilted Cards Collage on Stories Hero */
  storiesFloatingCollage: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 12,
  },
  storiesCollageCard: {
    width: 140,
    height: 95,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    elevation: 4,
  },
  storiesCard1: {
    transform: [{ rotate: '-3deg' }],
  },
  storiesCard2: {
    transform: [{ rotate: '2.5deg' }],
  },
  storiesCollageImg: {
    width: '100%',
    height: '100%',
  },

  heroCollageScroll: {
    paddingRight: 20,
    gap: 12,
    paddingVertical: 6,
  },
  heroCollageCard: {
    width: 160,
    height: 115,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 4,
  },
  heroCardRotate1: {
    transform: [{ rotate: '-2deg' }],
  },
  heroCardRotate2: {
    transform: [{ rotate: '2deg' }],
  },
  heroCardRotate3: {
    transform: [{ rotate: '-1deg' }],
  },
  heroCollageImg: {
    width: '100%',
    height: '100%',
  },
  heroCollageTag: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  heroCollageTagText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  heroBottomArch: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 16,
    backgroundColor: '#F6F9FD',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 2,
  },

  /* BADGES & BREADCRUMB */
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  badgePillWhite: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.full,
  },
  badgePillWhiteText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  badgePillGold: {
    backgroundColor: 'rgba(247, 213, 139, 0.16)',
    borderWidth: 1,
    borderColor: '#F7D58B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  badgePillGoldText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#F7D58B',
    letterSpacing: 0.6,
  },

  /* SUB-FILTERS FOR CAMPUS EVENTS */
  segmentedContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.full,
    padding: 4,
    marginHorizontal: SPACING.md,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.12)',
    elevation: 2,
  },
  segmentedTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  segmentedTabActive: {
    backgroundColor: '#0B3B82',
  },
  segmentedTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  segmentedTabTextActive: {
    color: '#FFFFFF',
  },

  /* FEATURED STORY CARD (Lane of Memories) */
  featuredStoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.1)',
    marginBottom: 24,
    elevation: 3,
  },
  featuredStoryImgWrap: {
    width: '100%',
    height: 180,
    backgroundColor: '#071D3F',
  },
  featuredStoryImg: {
    width: '100%',
    height: '100%',
  },
  featuredStoryBody: {
    padding: 16,
  },
  featuredBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  featuredStoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: 'rgba(217, 119, 6, 0.25)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  featuredStoryPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
  },
  featuredDatePill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredDateText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  featuredStoryTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0B1930',
    marginBottom: 4,
  },
  featuredStorySubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 14,
  },
  featuredCtaRow: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  featuredCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
    elevation: 2,
  },
  featuredCtaBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  /* LATEST ALUMNI CHRONICLES SECTION */
  chroniclesHeaderWrap: {
    marginBottom: 14,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(11, 59, 130, 0.08)',
  },
  chroniclesSectionHeading: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0B1930',
    marginBottom: 3,
  },
  chroniclesSectionSub: {
    fontSize: 12,
    color: '#64748B',
  },

  /* EMPTY STATE */
  emptyStateBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    marginVertical: 10,
    elevation: 2,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EAF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.12)',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0B1930',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 16,
  },

  /* CARDS GRID */
  cardsGrid: {
    gap: 16,
  },

  /* EVENT CARD */
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    elevation: 2,
  },
  eventImageWrap: {
    width: '100%',
    height: 170,
    backgroundColor: '#071D3F',
    position: 'relative',
  },
  eventImage: {
    width: '100%',
    height: '100%',
  },
  dateBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    paddingHorizontal: 11,
    paddingVertical: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.12)',
    elevation: 3,
  },
  dateDay: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0B3B82',
    lineHeight: 19,
  },
  dateMonth: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#C89933',
    textTransform: 'uppercase',
  },
  eventBody: {
    padding: 14,
  },
  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  eventMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventMetaText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0B1930',
    lineHeight: 21,
    marginBottom: 12,
  },
  eventFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.full,
  },
  completedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  eventLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF3FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  eventLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  /* STORY CARD */
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.08)',
    elevation: 2,
  },
  storyImageWrap: {
    width: '100%',
    height: 165,
    position: 'relative',
    backgroundColor: '#071D3F',
  },
  storyImage: {
    width: '100%',
    height: '100%',
  },
  storyBody: {
    padding: 14,
  },
  storyHeaderMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  storyDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storyDateText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  storyCategoryPill: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: 'rgba(11, 59, 130, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: RADIUS.full,
  },
  storyCategoryPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B3B82',
  },
  storyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0B1930',
    lineHeight: 21,
    marginBottom: 8,
  },
  storyCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 6,
  },
  storyCtaText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
});
