import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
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
import { settingsApi } from '../../services/api';

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [cmsData, setCmsData] = useState(null);
  const [aboutY, setAboutY] = useState(0);
  const scrollViewRef = useRef(null);

  const fetchPublicCmsData = useCallback(() => {
    return settingsApi.getPublicSettings()
      .then((res) => {
        if (res?.data) {
          setCmsData(res.data);
        } else if (res && typeof res === 'object') {
          setCmsData(res);
        }
      })
      .catch((err) => {
        console.error('Error fetching public website settings:', err);
      });
  }, []);

  useEffect(() => {
    fetchPublicCmsData();
  }, [fetchPublicCmsData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPublicCmsData().finally(() => {
      setRefreshing(false);
    });
  }, [fetchPublicCmsData]);

  const router = useRouter();

  const handleNotificationPress = () => {
    router.push('/notifications');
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
        
        <HeaderHero
          cmsData={cmsData}
          onNotificationPress={handleNotificationPress}
          onAboutPress={scrollToAbout}
        />

        
        <QuickActions onAboutPress={scrollToAbout} />

        
        <AlumniMarquee />

        
        <UpcomingEvents />

        
        <LatestNews />

        
        <WhyJoinCommunity cmsData={cmsData} />

        
        <LeadershipVoices cmsData={cmsData} />

        
        <OurProcess />

        
        <View onLayout={(e) => setAboutY(e.nativeEvent.layout.y)}>
          <AboutUs cmsData={cmsData} />
        </View>

        
        <GlobalNetworkSection />

        
        <AlumniVoices />

        
        <NewAlumni />

        
        <MemoriesStories />

        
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
