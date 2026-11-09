import React, { useState, useRef } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, Alert } from 'react-native';
import HeaderHero from '../../components/home/HeaderHero';
import QuickActions from '../../components/home/QuickActions';
import AlumniMarquee from '../../components/home/AlumniMarquee';
import UpcomingEvents from '../../components/home/UpcomingEvents';
import LatestNews from '../../components/home/LatestNews';
import WhyJoinCommunity from '../../components/home/WhyJoinCommunity';
import LeadershipVoices from '../../components/home/LeadershipVoices';
import OurProcess from '../../components/home/OurProcess';
import AboutUs from '../../components/home/AboutUs';
import GlobalNetworkSection from '../../components/home/GlobalNetworkSection';
import AlumniVoices from '../../components/home/AlumniVoices';
import NewAlumni from '../../components/home/NewAlumni';
import MemoriesStories from '../../components/home/MemoriesStories';
import CampusLocation from '../../components/home/CampusLocation';
import { COLORS, SPACING } from '../../constants/theme';

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [aboutY, setAboutY] = useState(0);
  const scrollViewRef = useRef(null);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1200);
  }, []);

  const handleNotificationPress = () => {
    Alert.alert('Notifications', 'You have 2 new updates from VCSG Alumni Association.');
  };

  const scrollToAbout = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        y: Math.max(0, aboutY - 10),
        animated: true,
      });
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* 1. Refined Academic Header & Hero Banner */}
        <HeaderHero
          onNotificationPress={handleNotificationPress}
          onAboutPress={scrollToAbout}
        />

        {/* 2. Compact 2x2 Quick Action Cards (Pulled smoothly over wave) */}
        <QuickActions onAboutPress={scrollToAbout} />

        {/* 3. Soft Academic Marquee Ticker */}
        <AlumniMarquee />

        {/* 4. Upcoming Events (Dashboard Priority) */}
        <UpcomingEvents />

        {/* 5. Latest Community News & Updates */}
        <LatestNews />

        {/* 6. WHY JOIN THE COMMUNITY (More Than an Alumni Network - 6 Cards) */}
        <WhyJoinCommunity />

        {/* 7. LEADERSHIP DESK (From the Desk of Vice Chancellor) */}
        <LeadershipVoices />

        {/* 8. OUR PROCESS (How We Work - 5 Connected Steps) */}
        <OurProcess />

        {/* 9. ABOUT US (About Alumni! & University Stats) */}
        <View onLayout={(e) => setAboutY(e.nativeEvent.layout.y)}>
          <AboutUs />
        </View>

        {/* 10. GLOBAL REACH (Your Network Around the Globe - Counters & Join CTA) */}
        <GlobalNetworkSection />

        {/* 11. ALUMNI VOICES (Inspiring Stories & Journeys) */}
        <AlumniVoices />

        {/* 12. NEW ALUMNI (Recently Joined Alumni) */}
        <NewAlumni />

        {/* 13. CAMPUS STORIES & MEMORIES (Photo Archives & Video Tour) */}
        <MemoriesStories />

        {/* 14. CAMPUS LOCATION (Visit Our Campus - Bharsar & Ranichauri) */}
        <CampusLocation />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxxl + 40, // comfortable clearance above bottom nav bar
  },
});
