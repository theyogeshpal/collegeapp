import React, { useState, useMemo, useRef, useEffect } from 'react';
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
  ActivityIndicator,
  RefreshControl,
  Alert,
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
import { eventsApi, feedApi } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const getTimeAgo = (dateStr) => {
  if (!dateStr) return 'Recent';
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.max(0, Math.floor((now - date) / 1000));
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDays = Math.floor(diffHr / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    const diffWeeks = Math.floor(diffDays / 7);
    if (diffDays < 30) return `${diffWeeks} ${diffWeeks === 1 ? 'week' : 'weeks'} ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffDays < 365) return `${diffMonths} ${diffMonths === 1 ? 'month' : 'months'} ago`;
    const diffYears = Math.floor(diffDays / 365);
    return `${diffYears} ${diffYears === 1 ? 'year' : 'years'} ago`;
  } catch (e) {
    return 'Recent';
  }
};

export default function EventsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef(null);

  const [myEventModalVisible, setMyEventModalVisible] = useState(false);

  const [activeTab, setActiveTab] = useState('events');
  const [searchQuery, setSearchQuery] = useState('');
  const [eventsSubFilter, setEventsSubFilter] = useState('all'); // 'all' | 'upcoming' | 'past'
  const [listingPosY, setListingPosY] = useState(0);

  const [liveEvents, setLiveEvents] = useState([]);
  const [liveStories, setLiveStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { hero } = EVENTS_PAGE_DATA;
  const { hero: storiesHero, latestChroniclesHeading, latestChroniclesSub } =
    ALL_STORIES_PAGE_DATA;

  const fetchEventsAndStories = async () => {
    try {
      const [eventsRes, storiesRes] = await Promise.all([
        eventsApi.getEvents().catch(() => null),
        feedApi.getStories().catch(() => null),
      ]);

      if (eventsRes) {
        const raw = eventsRes?.data?.data || eventsRes?.data || eventsRes || [];
        const list = Array.isArray(raw) ? raw : [];
        const now = new Date();
        const formatted = list.map((item) => {
          const rawDate = item.date ? String(item.date).replace(' ', 'T') : null;
          const d = rawDate ? new Date(rawDate) : new Date();
          const validDate = !isNaN(d.getTime()) ? d : new Date();
          const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
          const bannerUrl = (typeof item.event_banner === 'string' && item.event_banner.startsWith('http'))
            ? item.event_banner
            : (typeof item.thumbnail === 'string' && item.thumbnail.startsWith('http'))
            ? item.thumbnail
            : null;
          return {
            id: item.id,
            title: item.title || 'Untitled Event',
            category: item.category?.name || item.category || 'Conclave',
            location: item.location || 'Campus / Virtual',
            time: item.time || '10:00 AM - 04:00 PM',
            day: String(validDate.getDate()).padStart(2, '0'),
            month: months[validDate.getMonth()],
            rawDate: validDate,
            isPast: validDate < now,
            type: (item.type === 2 || item.type === '2' || (item.price && parseFloat(item.price) > 0)) ? 'Paid' : 'Free',
            price: item.price ? `₹${item.price}` : 'Free',
            image: bannerUrl ? { uri: bannerUrl } : require('../../../assets/icon.png'),
          };
        });
        setLiveEvents(formatted);
      } else {
        setLiveEvents([]);
      }

      if (storiesRes) {
        const raw = storiesRes?.data?.data || storiesRes?.data || storiesRes || [];
        const list = Array.isArray(raw) ? raw : [];
        const formatted = list.map((s) => ({
          id: s.id,
          title: s.title || 'Untitled Story',
          subtitle: s.body ? s.body.replace(/<[^>]*>/g, '').substring(0, 110) + '...' : '',
          category: s.category || 'Alumni Reflections',
          author: s.author?.name || s.user?.name || 'Alumni Member',
          batch: s.author?.batch_year || s.user?.batch_year ? `Batch ${s.author?.batch_year || s.user?.batch_year}` : 'Alumni',
          date: getTimeAgo(s.created_at),
          readTime: '3 min read',
          image: (typeof s.thumbnail === 'string' && s.thumbnail.startsWith('http')) ? { uri: s.thumbnail } : require('../../../assets/icon.png'),
        }));
        setLiveStories(formatted);
      } else {
        setLiveStories([]);
      }
    } catch (err) {
      console.warn('Failed to load events and stories:', err);
      setLiveEvents([]);
      setLiveStories([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEventsAndStories();
  }, []);

  const upcomingEvents = useMemo(() => {
    return liveEvents.filter((e) => !e.isPast);
  }, [liveEvents]);

  const pastEvents = useMemo(() => {
    return liveEvents.filter((e) => e.isPast);
  }, [liveEvents]);

  const displayEvents = useMemo(() => {
    let source = liveEvents;
    if (eventsSubFilter === 'upcoming') source = upcomingEvents;
    else if (eventsSubFilter === 'past') source = pastEvents;

    if (!searchQuery.trim()) return source;
    const q = searchQuery.toLowerCase().trim();
    return source.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    );
  }, [liveEvents, upcomingEvents, pastEvents, eventsSubFilter, searchQuery]);

  const filteredStories = useMemo(() => {
    if (!searchQuery.trim()) return liveStories;
    const q = searchQuery.toLowerCase().trim();
    return liveStories.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q)
    );
  }, [liveStories, searchQuery]);

  const featuredStory = filteredStories.length > 0 ? filteredStories[0] : null;
  const latestChroniclesList = filteredStories.length > 1 ? filteredStories.slice(1) : [];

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
      
      <AppHeaderBar />

      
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

      
      <EventsTabsBar activeTab={activeTab} onSelectTab={setActiveTab} />

      
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchEventsAndStories();
            }}
            colors={['#0B3B82']}
          />
        }
      >
        
        {activeTab === 'events' && (
          <View>
            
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
                </View>

                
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
                  All ({liveEvents.length})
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
                  Upcoming ({upcomingEvents.length})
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
                  Past Conclaves ({pastEvents.length})
                </Text>
              </TouchableOpacity>
            </View>

            
            <View style={styles.mainPadding}>
              {loading && !refreshing ? (
                <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                  <ActivityIndicator size="large" color="#0B3B82" />
                  <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>Loading events...</Text>
                </View>
              ) : displayEvents.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons name="calendar-outline" size={28} color="#0B3B82" />
                  </View>
                  <Text style={styles.emptyTitle}>No Events Found</Text>
                  <Text style={styles.emptySubtitle}>
                    {eventsSubFilter === 'upcoming'
                      ? 'No upcoming events are currently scheduled. Check back soon!'
                      : 'No university events match your current search or filter.'}
                  </Text>
                </View>
              ) : (
                <View style={styles.cardsGrid}>
                  {displayEvents.map((event) => (
                    <EventCardItem key={event.id} event={event} />
                  ))}
                </View>
              )}
            </View>
          </View>
        )}

        
        {activeTab === 'stories' && (
          <View>
            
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
                    <Text style={styles.badgePillWhiteText}>{storiesHero?.badge || 'ALUMNI REFLECTIONS'}</Text>
                  </View>
                </View>

                <Text style={styles.subHeroTitle}>
                  {storiesHero?.title || 'Campus'}{' '}
                  <Text style={styles.subHeroTitleGold}>{storiesHero?.titleHighlight || 'Stories'}</Text>
                </Text>

                <Text style={styles.subHeroLead}>{storiesHero?.lead || 'Explore personal reflections, memoirs, and achievements from VCSG UUHF alumni.'}</Text>

                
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
                </View>

                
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
              {loading && !refreshing ? (
                <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                  <ActivityIndicator size="large" color="#0B3B82" />
                  <Text style={{ marginTop: 10, color: '#64748B', fontSize: 13, fontWeight: '500' }}>Loading stories...</Text>
                </View>
              ) : filteredStories.length === 0 ? (
                <View style={styles.emptyStateBox}>
                  <View style={styles.emptyIconCircle}>
                    <Ionicons name="book-outline" size={28} color="#0B3B82" />
                  </View>
                  <Text style={styles.emptyTitle}>No Stories Found</Text>
                  <Text style={styles.emptySubtitle}>No alumni stories or memoirs match your search.</Text>
                </View>
              ) : (
                <>
                  {featuredStory && (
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
                      
                      <View style={styles.featuredStoryImgWrap}>
                        <Image source={featuredStory.image} style={styles.featuredStoryImg} resizeMode="cover" />
                      </View>

                      
                      <View style={styles.featuredStoryBody}>
                        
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

                        
                        <View style={styles.featuredCtaRow}>
                          <View style={styles.featuredCtaBtn}>
                            <Text style={styles.featuredCtaBtnText}>Read Full Story</Text>
                            <Ionicons name="arrow-forward" size={13} color="#FFFFFF" style={{ marginLeft: 6 }} />
                          </View>
                        </View>
                      </View>
                    </TouchableOpacity>
                  )}

                  
                  {latestChroniclesList.length > 0 && (
                    <>
                      <View style={styles.chroniclesHeaderWrap}>
                        <Text style={styles.chroniclesSectionHeading}>{latestChroniclesHeading || 'Alumni Chronicles'}</Text>
                        <Text style={styles.chroniclesSectionSub}>{latestChroniclesSub || 'Reflections and memoirs from our community'}</Text>
                      </View>

                      
                      <View style={styles.cardsGrid}>
                        {latestChroniclesList.map((story) => (
                          <StoryCardItem key={story.id} story={story} />
                        ))}
                      </View>
                    </>
                  )}
                </>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      
      <MyEventModal
        visible={myEventModalVisible}
        onClose={() => setMyEventModalVisible(false)}
        onSelectAllEvents={() => {
          setMyEventModalVisible(false);
          router.push('/all-events');
        }}
        onSelectMyEvents={() => {
          setMyEventModalVisible(false);
          router.push('/my-events');
        }}
        onSelectMyTickets={() => {
          setMyEventModalVisible(false);
          router.push('/my-tickets');
        }}
      />
    </KeyboardAvoidingView>
  );
}

// Sub-components: EventCardItem, StoryCardItem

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
          {event.isPast ? (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={13} color="#059669" style={{ marginRight: 4 }} />
              <Text style={styles.completedText}>Completed</Text>
            </View>
          ) : (
            <View style={[styles.completedBadge, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="calendar-outline" size={13} color="#2563EB" style={{ marginRight: 4 }} />
              <Text style={[styles.completedText, { color: '#2563EB' }]}>Upcoming</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.eventLinkBtn}
            onPress={handleOpenDetail}
            activeOpacity={0.8}
          >
            <Text style={styles.eventLinkText}>{event.isPast ? 'View Recap' : 'View Details'}</Text>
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

// Styles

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
