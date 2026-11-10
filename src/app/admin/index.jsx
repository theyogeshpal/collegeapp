import React, { useState, useRef } from 'react';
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
  RefreshControl,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { UNIVERSITY_INFO } from '../../constants/mockData';
import { useAuth } from '../../context/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import {
  ADMIN_SIDEBAR_NAV,
  ADMIN_FEED_POSTS,
  ADMIN_WIDGET_JOBS,
  ADMIN_WIDGET_NOTICES,
  ADMIN_WIDGET_NEWS,
  ADMIN_DASHBOARD_METRICS,
} from '../../constants/adminData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  // Navigation Drawer State
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [expandedAccordion, setExpandedAccordion] = useState(null);

  // Active Tab: 'feed' | 'widgets'
  const [activeTab, setActiveTab] = useState('feed');

  // Search Alumni State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Post Creator State
  const [newPostText, setNewPostText] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null); // { type: 'image' | 'video', uri: string, fileName?: string, duration?: number }
  const [isPickingMedia, setIsPickingMedia] = useState(false);
  const [postsList, setPostsList] = useState(ADMIN_FEED_POSTS);
  const [refreshing, setRefreshing] = useState(false);

  // Comments & Likes State
  const [commentInputs, setCommentInputs] = useState({});

  const toggleAccordion = (accordionId) => {
    setExpandedAccordion((prev) => (prev === accordionId ? null : accordionId));
  };

  // Gallery Picker - Images
  const handlePickImage = async () => {
    try {
      setIsPickingMedia(true);
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Gallery access is required to attach images from your device.'
        );
        setIsPickingMedia(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });

      setIsPickingMedia(false);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedMedia({
          type: 'image',
          uri: asset.uri,
          fileName: asset.fileName || 'Photo.jpg',
        });
      }
    } catch (err) {
      setIsPickingMedia(false);
      Alert.alert('Gallery Error', 'Could not open image gallery: ' + (err.message || ''));
    }
  };

  // Gallery Picker - Videos
  const handlePickVideo = async () => {
    try {
      setIsPickingMedia(true);
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Gallery access is required to attach videos from your device.'
        );
        setIsPickingMedia(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
      });

      setIsPickingMedia(false);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedMedia({
          type: 'video',
          uri: asset.uri,
          fileName: asset.fileName || 'Video.mp4',
          duration: asset.duration ? Math.round(asset.duration) : null,
        });
      }
    } catch (err) {
      setIsPickingMedia(false);
      Alert.alert('Gallery Error', 'Could not open video gallery: ' + (err.message || ''));
    }
  };

  const handleCreatePost = () => {
    if (!newPostText.trim() && !selectedMedia) {
      Alert.alert('Empty Post', 'Please write a message or attach a photo/video before publishing.');
      return;
    }

    const createdPost = {
      id: `post-${Date.now()}`,
      author: user?.name || 'Administrator Alumni',
      role: 'Administrator',
      avatar: user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      timeAgo: 'Just now',
      content: newPostText.trim(),
      media: selectedMedia,
      likesCount: 0,
      commentsCount: 0,
      isLiked: false,
    };

    setPostsList([createdPost, ...postsList]);
    setNewPostText('');
    setSelectedMedia(null);
    Alert.alert('Success', 'Your post has been broadcast to all alumni.');
  };

  const handleLikePost = (postId) => {
    setPostsList((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newLiked = !p.isLiked;
          return {
            ...p,
            isLiked: newLiked,
            likesCount: newLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
          };
        }
        return p;
      })
    );
  };

  const handleAddComment = (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    setPostsList((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
          };
        }
        return p;
      })
    );

    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    Alert.alert('Comment Posted', 'Your reply has been submitted.');
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  };

  const handleNavClick = (route, title) => {
    setDrawerVisible(false);
    if (!route) {
      Alert.alert(title || 'Module', 'This administrative section will open shortly.');
      return;
    }
    if (route.startsWith('http')) {
      Alert.alert('Redirecting', `Opening ${title} portal...`);
      return;
    }
    try {
      router.push(route);
    } catch {
      Alert.alert(title, `Navigating to ${title}...`);
    }
  };

  return (
    <View style={styles.screen}>
      {/* ========================================================
          1. TOP APP BAR (Admin Branding & Notification)
          ======================================================== */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            style={styles.hamburgerBtn}
            activeOpacity={0.7}
            onPress={() => setDrawerVisible(true)}
          >
            <Ionicons name="menu" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.brandingCol}>
            <Text style={styles.topBarTitle}>VCSG UUHF</Text>
            <Text style={styles.topBarRoleBadge}>ADMIN CONSOLE</Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          <TouchableOpacity
            style={styles.iconCircleBtn}
            onPress={() => Alert.alert('Notifications', 'No new pending administrative alerts.')}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
            <View style={styles.bellBadgeDot} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.adminUserPill}
            onPress={() => router.push('/(tabs)/profile')}
            activeOpacity={0.8}
          >
            <Image
              source={{
                uri: user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
              }}
              style={styles.adminAvatarImg}
            />
            <Text style={styles.adminUserName} numberOfLines={1}>
              {user?.name?.split(' ')[0] || 'Admin'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ========================================================
          2. SEARCH ALUMNI PILL BAR (1:1 with Screenshot Header)
          ======================================================== */}
      <View style={styles.searchBarStrip}>
        <View style={[styles.searchPillBox, searchFocused && styles.searchPillBoxFocused]}>
          <Ionicons name="search" size={17} color="#22C55E" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchPillInput}
            placeholder="Find an Alumni (Name, Batch, Degree)..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
              <Ionicons name="close-circle" size={16} color="#CBD5E1" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ========================================================
          3. ADMIN SECTION TABS (Feed | Jobs & News)
          ======================================================== */}
      <View style={styles.tabsStrip}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'feed' && styles.tabButtonActive]}
          onPress={() => setActiveTab('feed')}
          activeOpacity={0.75}
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={16}
            color={activeTab === 'feed' ? '#0B3B82' : '#64748B'}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabButtonText, activeTab === 'feed' && styles.tabButtonTextActive]}>
            Home Feed
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'widgets' && styles.tabButtonActive]}
          onPress={() => setActiveTab('widgets')}
          activeOpacity={0.75}
        >
          <Ionicons
            name="newspaper-outline"
            size={16}
            color={activeTab === 'widgets' ? '#0B3B82' : '#64748B'}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabButtonText, activeTab === 'widgets' && styles.tabButtonTextActive]}>
            Jobs & News
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={[styles.mainScrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />}
      >
        {/* ========================================================
            TAB 1: HOME FEED (Post Creator + Live Feed Cards)
            ======================================================== */}
        {activeTab === 'feed' && (
          <>
            {/* CREATE POST CARD (1:1 with Screenshot) */}
            <View style={styles.createPostCard}>
              <View style={styles.createPostHeader}>
                <Image
                  source={{
                    uri: user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
                  }}
                  style={styles.createPostAvatar}
                />
                <View style={styles.createPostInfo}>
                  <Text style={styles.createPostAuthorName}>
                    {user?.name || 'Administrator Alumni'}
                  </Text>
                  <Text style={styles.createPostAuthorRole}>University Directorate</Text>
                </View>
              </View>

              <TextInput
                style={styles.createPostInput}
                placeholder="What's on your mind?"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={3}
                value={newPostText}
                onChangeText={setNewPostText}
              />

              {/* Selected Media Preview */}
              {selectedMedia && (
                <View style={styles.selectedMediaContainer}>
                  {selectedMedia.type === 'image' ? (
                    <View style={styles.mediaPreviewWrapper}>
                      <Image
                        source={{ uri: selectedMedia.uri }}
                        style={styles.selectedMediaImage}
                        resizeMode="cover"
                      />
                      <TouchableOpacity
                        style={styles.removeMediaBtn}
                        onPress={() => setSelectedMedia(null)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="close" size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.videoPreviewWrapper}>
                      <View style={styles.videoIconCircle}>
                        <Ionicons name="videocam" size={22} color="#EF4444" />
                      </View>
                      <View style={styles.videoMetaInfo}>
                        <Text style={styles.videoFileName} numberOfLines={1}>
                          {selectedMedia.fileName || 'Attached Video'}
                        </Text>
                        <Text style={styles.videoDurationText}>
                          {selectedMedia.duration ? `Duration: ${selectedMedia.duration}s` : 'Video clip selected'}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.removeMediaBtnInline}
                        onPress={() => setSelectedMedia(null)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="close-circle" size={22} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}

              <View style={styles.createPostActionRow}>
                <View style={styles.postAttachmentIcons}>
                  <Text style={styles.addPostLabel}>Add to your post:</Text>
                  <TouchableOpacity
                    style={[styles.mediaIconBtn, selectedMedia?.type === 'image' && styles.mediaIconBtnActive]}
                    onPress={handlePickImage}
                    activeOpacity={0.7}
                    disabled={isPickingMedia}
                  >
                    <Ionicons name="image-outline" size={20} color="#10B981" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.mediaIconBtn, selectedMedia?.type === 'video' && styles.mediaIconBtnActive]}
                    onPress={handlePickVideo}
                    activeOpacity={0.7}
                    disabled={isPickingMedia}
                  >
                    <Ionicons name="videocam-outline" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.postNowBtn}
                  onPress={handleCreatePost}
                  activeOpacity={0.85}
                >
                  <Text style={styles.postNowBtnText}>Post Now</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* FEED CARDS (Ankit Koloti, Anil Diman, etc.) */}
            <View style={styles.feedListSection}>
              {postsList.map((post) => (
                <View key={post.id} style={styles.feedCard}>
                  {/* Card Header */}
                  <View style={styles.feedCardHeader}>
                    <Image source={{ uri: post.avatar }} style={styles.feedAvatar} />
                    <View style={styles.feedHeaderInfo}>
                      <Text style={styles.feedAuthorName}>{post.author}</Text>
                      <Text style={styles.feedTimeAgo}>{post.timeAgo}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.feedCardMenuBtn}
                      onPress={() => Alert.alert('Post Options', 'Report or manage this post.')}
                      activeOpacity={0.6}
                    >
                      <Ionicons name="ellipsis-vertical" size={18} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>

                  {/* Card Body */}
                  {post.content ? (
                    <Text style={styles.feedContentText}>{post.content}</Text>
                  ) : null}

                  {/* Attached Media */}
                  {post.media?.type === 'image' && (
                    <View style={styles.feedMediaWrapper}>
                      <Image
                        source={{ uri: post.media.uri }}
                        style={styles.feedPostImage}
                        resizeMode="cover"
                      />
                    </View>
                  )}

                  {post.media?.type === 'video' && (
                    <View style={styles.feedVideoCard}>
                      <View style={styles.videoPlayBadge}>
                        <Ionicons name="play" size={24} color="#FFFFFF" style={{ marginLeft: 3 }} />
                      </View>
                      <View style={styles.feedVideoOverlayInfo}>
                        <Text style={styles.feedVideoTitle} numberOfLines={1}>
                          {post.media.fileName || 'Attached Video'}
                        </Text>
                        {post.media.duration && (
                          <Text style={styles.feedVideoDuration}>{post.media.duration}s</Text>
                        )}
                      </View>
                    </View>
                  )}

                  {/* Card Counters */}
                  <View style={styles.feedStatsRow}>
                    <View style={styles.statPill}>
                      <Ionicons name="thumbs-up" size={13} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.statCountText}>{post.likesCount} Likes</Text>
                    </View>
                    <View style={styles.statPill}>
                      <Ionicons name="chatbubble-outline" size={13} color="#64748B" style={{ marginRight: 4 }} />
                      <Text style={styles.statCountText}>{post.commentsCount} Comments</Text>
                    </View>
                  </View>

                  {/* Card Actions (Like, Comment, Share) */}
                  <View style={styles.feedActionButtonsRow}>
                    <TouchableOpacity
                      style={styles.feedActionBtn}
                      onPress={() => handleLikePost(post.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={post.isLiked ? 'thumbs-up' : 'thumbs-up-outline'}
                        size={17}
                        color={post.isLiked ? '#0B3B82' : '#64748B'}
                      />
                      <Text
                        style={[
                          styles.feedActionBtnText,
                          post.isLiked && { color: '#0B3B82', fontWeight: '700' },
                        ]}
                      >
                        Like
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.feedActionBtn}
                      onPress={() => Alert.alert('Comment', 'Type your comment below.')}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="chatbubble-outline" size={17} color="#64748B" />
                      <Text style={styles.feedActionBtnText}>Comment</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.feedActionBtn}
                      onPress={() => Share.share({ message: `${post.author}: "${post.content}" via VCSG Portal` })}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="share-social-outline" size={17} color="#64748B" />
                      <Text style={styles.feedActionBtnText}>Share</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Comment Input Box */}
                  <View style={styles.commentInputRow}>
                    <TextInput
                      style={styles.commentTextInput}
                      placeholder="Write your comment..."
                      placeholderTextColor="#94A3B8"
                      value={commentInputs[post.id] || ''}
                      onChangeText={(val) =>
                        setCommentInputs((prev) => ({ ...prev, [post.id]: val }))
                      }
                    />
                    <TouchableOpacity
                      style={styles.sendCommentBtn}
                      onPress={() => handleAddComment(post.id)}
                      activeOpacity={0.75}
                    >
                      <Ionicons name="send" size={15} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ========================================================
            TAB 2: WIDGETS (Jobs, Notices & News - 1:1 with Screenshot)
            ======================================================== */}
        {activeTab === 'widgets' && (
          <View style={styles.widgetsContainer}>
            {/* 1. JOBS WIDGET */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeaderRow}>
                <View style={styles.widgetTitleWithIcon}>
                  <Ionicons name="briefcase-outline" size={18} color="#0B3B82" style={{ marginRight: 7 }} />
                  <Text style={styles.widgetTitleText}>Jobs</Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push('/share-opportunities')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.widgetViewAllLink}>See All</Text>
                </TouchableOpacity>
              </View>

              {ADMIN_WIDGET_JOBS.map((job) => (
                <View key={job.id} style={styles.jobItemCard}>
                  <View style={styles.jobItemTop}>
                    <View style={styles.companyBadgeCircle}>
                      <Ionicons name="business" size={16} color="#0B3B82" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.jobItemTitle}>{job.title}</Text>
                      <Text style={styles.jobItemDate}>{job.date}</Text>
                    </View>
                  </View>

                  <Text style={styles.jobItemTarget}>{job.target}</Text>

                  <View style={styles.jobItemTagsRow}>
                    <View style={styles.jobPill}>
                      <Ionicons name="time-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.jobPillText}>{job.type}</Text>
                    </View>
                    <View style={styles.jobPill}>
                      <Ionicons name="location-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                      <Text style={styles.jobPillText}>{job.location}</Text>
                    </View>
                    <View style={[styles.jobPill, { backgroundColor: '#ECFDF5' }]}>
                      <Text style={[styles.jobPillText, { color: '#059669', fontWeight: '700' }]}>
                        {job.stipend}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.moreDetailsBtn}
                    onPress={() =>
                      router.push({
                        pathname: '/share-opportunities',
                        params: { category: 'Internship' },
                      })
                    }
                    activeOpacity={0.7}
                  >
                    <Text style={styles.moreDetailsBtnText}>More Details</Text>
                    <Ionicons name="chevron-forward" size={14} color="#0B3B82" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* 2. NOTICE WIDGET */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeaderRow}>
                <View style={styles.widgetTitleWithIcon}>
                  <Ionicons name="notifications-outline" size={18} color="#0B3B82" style={{ marginRight: 7 }} />
                  <Text style={styles.widgetTitleText}>Notice</Text>
                </View>
                <TouchableOpacity
                  onPress={() => Alert.alert('Notices', 'Opening full notice board...')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.widgetViewAllLink}>See All</Text>
                </TouchableOpacity>
              </View>

              {ADMIN_WIDGET_NOTICES.map((notice) => (
                <View key={notice.id} style={styles.noticeItemCard}>
                  <Image source={{ uri: notice.image }} style={styles.noticeBannerImg} />
                  <View style={styles.noticeBody}>
                    <View style={styles.noticeDateRow}>
                      <Text style={styles.noticeDateText}>{notice.date}</Text>
                      <View style={styles.noticeBadgePill}>
                        <Text style={styles.noticeBadgeText}>{notice.badge}</Text>
                      </View>
                    </View>
                    <Text style={styles.noticeTitleText}>{notice.title}</Text>
                    <Text style={styles.noticeDescText}>{notice.description}</Text>
                    <TouchableOpacity
                      style={styles.noticeDetailsLink}
                      onPress={() => Alert.alert(notice.title, notice.description)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.noticeDetailsLinkText}>More Details</Text>
                      <Ionicons name="arrow-forward" size={13} color="#0B3B82" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>

            {/* 3. LATEST NEWS WIDGET */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeaderRow}>
                <View style={styles.widgetTitleWithIcon}>
                  <Ionicons name="newspaper-outline" size={18} color="#0B3B82" style={{ marginRight: 7 }} />
                  <Text style={styles.widgetTitleText}>Latest News</Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/hub')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.widgetViewAllLink}>See All</Text>
                </TouchableOpacity>
              </View>

              {ADMIN_WIDGET_NEWS.map((news) => (
                <View key={news.id} style={styles.newsItemCard}>
                  <Image source={{ uri: news.image }} style={styles.newsBannerImg} />
                  <View style={styles.newsBody}>
                    <Text style={styles.newsDateText}>{news.date} • {news.category}</Text>
                    <Text style={styles.newsTitleText}>{news.title}</Text>
                    <TouchableOpacity
                      style={styles.newsDetailsLink}
                      onPress={() => router.push('/(tabs)/hub')}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.newsDetailsLinkText}>More Details</Text>
                      <Ionicons name="arrow-forward" size={13} color="#0B3B82" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* ========================================================
          4. ADMIN NAVIGATION DRAWER MODAL (1:1 with Screenshot)
          ======================================================== */}
      <Modal
        visible={drawerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdropTap}
            activeOpacity={1}
            onPress={() => setDrawerVisible(false)}
          />

          <View style={[styles.drawerContainer, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 20 }]}>
            {/* Drawer Header */}
            <View style={styles.drawerHeader}>
              <View style={styles.drawerAdminBadge}>
                <Image
                  source={{
                    uri: user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
                  }}
                  style={styles.drawerAvatarImg}
                />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={styles.drawerAdminName} numberOfLines={1}>
                    {user?.name || 'Administrator Alumni'}
                  </Text>
                  <Text style={styles.drawerAdminSub}>Admin Directorate</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.drawerCloseBtn}
                onPress={() => setDrawerVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Scrollable Navigation List */}
            <ScrollView style={styles.drawerScroll} showsVerticalScrollIndicator={false}>
              {/* SECTION A: DIRECT PORTAL LINKS */}
              <Text style={styles.drawerSectionLabel}>COMMUNITY & SERVICES</Text>
              {ADMIN_SIDEBAR_NAV.portalLinks.map((item) => {
                if (item.subItems && item.subItems.length > 0) {
                  const isExpanded = expandedAccordion === item.id;
                  return (
                    <View key={item.id} style={{ marginBottom: 2 }}>
                      <TouchableOpacity
                        style={[
                          styles.drawerItemRow,
                          isExpanded && styles.drawerItemRowActive,
                        ]}
                        onPress={() => toggleAccordion(item.id)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={item.icon}
                          size={18}
                          color={isExpanded ? '#C89933' : '#94A3B8'}
                          style={{ marginRight: 12 }}
                        />
                        <Text
                          style={[
                            styles.drawerItemText,
                            isExpanded && styles.drawerItemTextActive,
                            { flex: 1 },
                          ]}
                        >
                          {item.title}
                        </Text>
                        <Ionicons
                          name={isExpanded ? 'chevron-up' : 'chevron-down'}
                          size={15}
                          color={isExpanded ? '#C89933' : '#94A3B8'}
                        />
                      </TouchableOpacity>

                      {isExpanded && (
                        <View style={styles.accordionSubList}>
                          {item.subItems.map((sub) => (
                            <TouchableOpacity
                              key={sub.id}
                              style={styles.accordionSubRow}
                              onPress={() => handleNavClick(sub.route, sub.title)}
                              activeOpacity={0.7}
                            >
                              <View
                                style={[
                                  styles.subItemBullet,
                                  sub.id === 'event-category' && {
                                    backgroundColor: '#C89933',
                                  },
                                ]}
                              />
                              <Text
                                style={[
                                  styles.accordionSubText,
                                  sub.id === 'event-category' && {
                                    color: '#E5B856',
                                    fontWeight: '700',
                                  },
                                ]}
                              >
                                {sub.title}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </View>
                  );
                }

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.drawerItemRow,
                      item.id === 'home' && styles.drawerItemRowActive,
                    ]}
                    onPress={() => handleNavClick(item.route, item.title)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={item.id === 'home' ? '#E5B856' : '#94A3B8'}
                      style={{ marginRight: 12 }}
                    />
                    <Text
                      style={[
                        styles.drawerItemText,
                        item.id === 'home' && styles.drawerItemTextActive,
                      ]}
                    >
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {/* SECTION B: DEDICATED ADMIN MANAGEMENT ACCORDIONS */}
              <Text style={[styles.drawerSectionLabel, { marginTop: 20 }]}>
                ADMIN MANAGEMENT
              </Text>

              {ADMIN_SIDEBAR_NAV.managementAccordions.map((acc) => {
                const isExpanded = expandedAccordion === acc.id;
                return (
                  <View key={acc.id} style={styles.accordionGroup}>
                    <TouchableOpacity
                      style={styles.accordionHeaderRow}
                      onPress={() => toggleAccordion(acc.id)}
                      activeOpacity={0.75}
                    >
                      <View style={styles.accordionTitleCol}>
                        <Ionicons
                          name={acc.icon}
                          size={17}
                          color={isExpanded ? '#C89933' : '#94A3B8'}
                          style={{ marginRight: 10 }}
                        />
                        <Text style={styles.accordionTitleText}>{acc.title}</Text>
                      </View>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color="#94A3B8"
                      />
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.accordionSubList}>
                        {acc.subItems.map((sub) => (
                          <TouchableOpacity
                            key={sub.id}
                            style={styles.accordionSubRow}
                            onPress={() => handleNavClick(sub.route, sub.title)}
                            activeOpacity={0.7}
                          >
                            <View style={styles.subItemBullet} />
                            <Text style={styles.accordionSubText}>{sub.title}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}

              {/* LOGOUT BUTTON */}
              <TouchableOpacity
                style={styles.drawerLogoutBtn}
                onPress={() => {
                  setDrawerVisible(false);
                  logout();
                  router.replace('/login');
                }}
                activeOpacity={0.75}
              >
                <Ionicons name="log-out-outline" size={18} color="#EF4444" style={{ marginRight: 10 }} />
                <Text style={styles.drawerLogoutText}>Logout</Text>
              </TouchableOpacity>
            </ScrollView>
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

  // 1. TOP APP BAR
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hamburgerBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brandingCol: {},
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarRoleBadge: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#22C55E',
    letterSpacing: 0.6,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellBadgeDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#EF4444',
  },
  adminUserPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 20,
  },
  adminAvatarImg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 6,
  },
  adminUserName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    maxWidth: 70,
  },

  // 2. SEARCH STRIP
  searchBarStrip: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchPillBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 42,
    paddingHorizontal: 12,
  },
  searchPillBoxFocused: {
    borderWidth: 1.5,
    borderColor: '#22C55E',
  },
  searchPillInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },

  // 3. TABS STRIP
  tabsStrip: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#0B3B82',
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tabButtonTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  // SCROLL CONTENT
  mainScroll: {
    flex: 1,
  },
  mainScrollContent: {
    padding: 16,
  },

  // CREATE POST CARD
  createPostCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  createPostHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  createPostAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  createPostInfo: {
    flex: 1,
  },
  createPostAuthorName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  createPostAuthorRole: {
    fontSize: 11,
    color: '#16A34A',
    fontWeight: '600',
  },
  createPostInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    minHeight: 70,
    textAlignVertical: 'top',
  },
  createPostActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  postAttachmentIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addPostLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginRight: 8,
  },
  mediaIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  mediaIconBtnActive: {
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#0B3B82',
  },
  postNowBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  postNowBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  selectedMediaContainer: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  mediaPreviewWrapper: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectedMediaImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#F1F5F9',
  },
  removeMediaBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoPreviewWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  videoIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoMetaInfo: {
    flex: 1,
    marginHorizontal: 10,
  },
  videoFileName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  videoDurationText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  removeMediaBtnInline: {
    padding: 6,
  },

  // FEED LIST
  feedListSection: {
    gap: 14,
  },
  feedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  feedCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  feedAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 10,
  },
  feedHeaderInfo: {
    flex: 1,
  },
  feedAuthorName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  feedTimeAgo: {
    fontSize: 11,
    color: '#94A3B8',
  },
  feedCardMenuBtn: {
    padding: 4,
  },
  feedContentText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
    marginBottom: 8,
  },
  feedMediaWrapper: {
    marginTop: 6,
    marginBottom: 12,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  feedPostImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#F1F5F9',
  },
  feedVideoCard: {
    marginTop: 6,
    marginBottom: 12,
    borderRadius: 14,
    overflow: 'hidden',
    height: 180,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  videoPlayBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(11, 59, 130, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  feedVideoOverlayInfo: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  feedVideoTitle: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
  },
  feedVideoDuration: {
    fontSize: 11,
    color: '#CBD5E1',
    marginLeft: 8,
    fontWeight: '600',
  },
  feedStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCountText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  feedActionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  feedActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  feedActionBtnText: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '600',
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
  },
  commentTextInput: {
    flex: 1,
    height: 38,
    fontSize: 12.5,
    color: '#0F172A',
  },
  sendCommentBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // WIDGETS
  widgetsContainer: {
    gap: 16,
  },
  widgetCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  widgetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  widgetTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  widgetTitleText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#071D3F',
  },
  widgetViewAllLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0B3B82',
  },

  // Job item
  jobItemCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  jobItemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  companyBadgeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EAF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  jobItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  jobItemDate: {
    fontSize: 11,
    color: '#64748B',
  },
  jobItemTarget: {
    fontSize: 12.5,
    color: '#334155',
    marginBottom: 10,
  },
  jobItemTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  jobPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  jobPillText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  moreDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  moreDetailsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  // Notice item
  noticeItemCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  noticeBannerImg: {
    width: '100%',
    height: 100,
  },
  noticeBody: {
    padding: 12,
  },
  noticeDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  noticeDateText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  noticeBadgePill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  noticeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  noticeTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  noticeDescText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
    marginBottom: 8,
  },
  noticeDetailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  noticeDetailsLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  // News item
  newsItemCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  newsBannerImg: {
    width: '100%',
    height: 110,
  },
  newsBody: {
    padding: 12,
  },
  newsDateText: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  newsTitleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 18,
    marginBottom: 8,
  },
  newsDetailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  newsDetailsLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  // DASHBOARD TAB
  dashboardContainer: {
    gap: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statBox: {
    width: (SCREEN_WIDTH - 44) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValueText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  statLabelText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },

  pendingSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pendingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  pendingSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  pendingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  pendingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  pendingItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  pendingBadgePill: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },

  // 4. DRAWER MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    flexDirection: 'row',
  },
  modalBackdropTap: {
    flex: 1,
  },
  drawerContainer: {
    width: Math.min(SCREEN_WIDTH * 0.82, 320),
    backgroundColor: '#111827',
    paddingHorizontal: 16,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 10,
  },
  drawerAdminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  drawerAvatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#22C55E',
  },
  drawerAdminName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  drawerAdminSub: {
    fontSize: 11,
    color: '#22C55E',
    fontWeight: '600',
  },
  drawerCloseBtn: {
    padding: 6,
  },
  drawerScroll: {
    flex: 1,
  },
  drawerSectionLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 8,
  },
  drawerItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  drawerItemRowActive: {
    backgroundColor: 'rgba(200, 153, 51, 0.16)',
  },
  drawerItemText: {
    fontSize: 13,
    color: '#D1D5DB',
    fontWeight: '500',
  },
  drawerItemTextActive: {
    color: '#E5B856',
    fontWeight: '700',
  },

  // Accordions
  accordionGroup: {
    marginBottom: 4,
  },
  accordionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  accordionTitleCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accordionTitleText: {
    fontSize: 13,
    color: '#F3F4F6',
    fontWeight: '600',
  },
  accordionSubList: {
    paddingLeft: 24,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    marginVertical: 2,
  },
  accordionSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  subItemBullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#9CA3AF',
    marginRight: 8,
  },
  accordionSubText: {
    fontSize: 12,
    color: '#9CA3AF',
  },

  drawerLogoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 30,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  drawerLogoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },
});
