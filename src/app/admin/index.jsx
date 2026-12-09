import React, { useCallback, useMemo, useEffect, useState, useRef } from 'react';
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
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import RoleBasedDrawer from '../../components/navigation/RoleBasedDrawer';
import { feedApi, jobsApi, adminDashboardApi } from '../../services/api';
import { mapEmployeeStatus } from '../../constants/opportunitiesData';
import {
  ADMIN_SIDEBAR_NAV,
  ALUMNI_SIDEBAR_NAV,
  getSidebarNav,
  isUserAdmin,
} from '../../constants/adminData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AVATAR_COLORS = [
  '#0B3B82', '#1E3A8A', '#065F46', '#7C2D12', '#4C1D95',
  '#831843', '#14532D', '#701A75', '#1E293B', '#164E63',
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

const getTimeAgo = (dateStr) => {
  if (!dateStr) return 'Recently';
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.max(0, Math.floor((now - date) / 1000));
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 30) return `${diffDay}d ago`;
    const diffMonth = Math.floor(diffDay / 30);
    if (diffMonth < 12) return `${diffMonth}mo ago`;
    const diffYear = Math.floor(diffMonth / 12);
    return `${diffYear}y ago`;
  } catch {
    return 'Recently';
  }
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

const resolveAuthorAvatar = (authorObj, authorName) => {
  if (
    authorName?.toLowerCase()?.trim() === 'shivang' ||
    authorObj?.email === 'shivang.niam18@gmail.com' ||
    authorObj?.id === 24
  ) {
    return null;
  }
  if (typeof authorObj?.avatar === 'string' && authorObj.avatar.startsWith('http')) {
    return authorObj.avatar;
  }
  if (typeof authorObj?.image === 'string' && authorObj.image.startsWith('http')) {
    return authorObj.image;
  }
  const imgId = authorObj?.image;
  if (imgId && IMAGE_ID_TO_URL[imgId]) {
    return IMAGE_ID_TO_URL[imgId];
  }
  const nameKey = authorName?.toLowerCase()?.trim();
  if (nameKey && KNOWN_ALUMNI_PHOTOS[nameKey]) {
    return KNOWN_ALUMNI_PHOTOS[nameKey];
  }
  return null;
};

export default function AdminHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const adminActive = isUserAdmin(user);

  const userAvatarUrl =
    (user?.email?.toLowerCase().includes('shivang') || user?.name?.toLowerCase().trim() === 'shivang')
      ? null
      : typeof user?.avatar === 'string' && user.avatar.startsWith('http')
      ? user.avatar
      : typeof user?.image === 'string' && user.image.startsWith('http')
      ? user.image
      : null;

  // Role-based Navigation Configuration (Synced with user role)
  const currentNav = useMemo(() => getSidebarNav(user), [user]);

  // Navigation Drawer State
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [expandedAccordion, setExpandedAccordion] = useState(null);

  const [activeTab, setActiveTab] = useState('feed');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Post Creator State
  const [newPostText, setNewPostText] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null); // { type: 'image' | 'video', uri: string, fileName?: string, duration?: number }
  const [isPickingMedia, setIsPickingMedia] = useState(false);
  const [postsList, setPostsList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Post Options Menu Modal State
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [selectedPostForMenu, setSelectedPostForMenu] = useState(null);

  // Edit Post Modal State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editText, setEditText] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [widgetJobs, setWidgetJobs] = useState([]);
  const [widgetNotices, setWidgetNotices] = useState([]);
  const [widgetNews, setWidgetNews] = useState([]);

  const loadFeedPosts = useCallback(async () => {
    try {
      const res = await feedApi.getPosts(1);
      let mapped = [];
      if (res && res.data && Array.isArray(res.data.data || res.data)) {
        const posts = res.data.data || res.data;
        mapped = posts.map((p) => {
          const authorObj = p.author || p.user || {};
          const authorName = authorObj.name || (typeof p.created_by === 'string' ? p.created_by : 'Alumni Member');
          const authorAvatar = resolveAuthorAvatar(authorObj, authorName);
          const authorRole = authorObj.role === 1 || authorObj.role === 'Admin' || authorObj.role_name === 'Admin'
            ? 'Administrator'
            : 'Alumni Member';

          let postMedia = null;
          if (p.image) {
            postMedia = { type: 'image', uri: p.image };
          } else if (p.media && Array.isArray(p.media) && p.media.length > 0) {
            const first = p.media[0];
            const fileUri = typeof first === 'string' ? first : (first.file || first.url);
            if (typeof fileUri === 'string' && fileUri.startsWith('http')) {
              postMedia = { type: 'image', uri: fileUri };
            }
          }

          return {
            id: p.id,
            author: authorName,
            role: authorRole,
            avatar: authorAvatar,
            timeAgo: getTimeAgo(p.created_at),
            content: p.body || p.title || '',
            media: postMedia,
            likesCount: p.likes_count || p.total_likes || 0,
            commentsCount: p.comments_count || p.total_comments || 0,
            isLiked: !!p.is_liked,
            created_by: p.created_by || authorObj.id,
          };
        });
      }

      // Merge with local AsyncStorage cache for instant appearance & persistence
      let localPosts = [];
      try {
        const stored = await AsyncStorage.getItem('@vcsg_local_feed_posts');
        if (stored) {
          localPosts = JSON.parse(stored);
        }
      } catch (storageErr) {
        console.warn('Storage read error:', storageErr);
      }

      const merged = [...mapped];
      localPosts.forEach((loc) => {
        const exists = merged.some((m) => m.id === loc.id || (m.content && loc.content && m.content.trim() === loc.content.trim()));
        if (!exists) {
          merged.unshift(loc);
        }
      });

      setPostsList(merged);
    } catch (err) {
      console.warn('[AdminFeed] Load error:', err);
      try {
        const stored = await AsyncStorage.getItem('@vcsg_local_feed_posts');
        if (stored) {
          setPostsList(JSON.parse(stored));
        } else {
          setPostsList([]);
        }
      } catch {
        setPostsList([]);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  const loadWidgetsData = useCallback(async () => {
    try {
      const [jobsRes, noticesRes, newsRes] = await Promise.allSettled([
        jobsApi.getJobs(),
        adminDashboardApi.getAdminNotices(),
        adminDashboardApi.getAdminNews(),
      ]);

      if (jobsRes.status === 'fulfilled' && jobsRes.value?.data) {
        const list = Array.isArray(jobsRes.value.data) ? jobsRes.value.data : (jobsRes.value.data?.data || []);
        setWidgetJobs(list.slice(0, 5));
      } else {
        setWidgetJobs([]);
      }

      if (noticesRes.status === 'fulfilled' && noticesRes.value?.data) {
        const list = Array.isArray(noticesRes.value.data) ? noticesRes.value.data : [];
        setWidgetNotices(list.slice(0, 5));
      } else {
        setWidgetNotices([]);
      }

      if (newsRes.status === 'fulfilled' && newsRes.value?.data) {
        const list = Array.isArray(newsRes.value.data) ? newsRes.value.data : [];
        setWidgetNews(list.slice(0, 5));
      } else {
        setWidgetNews([]);
      }
    } catch (err) {
      console.warn('[AdminWidgets] Load error:', err);
    }
  }, []);

  useEffect(() => {
    loadFeedPosts();
    loadWidgetsData();
  }, [loadFeedPosts, loadWidgetsData]);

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

  const handleCreatePost = async () => {
    if (!newPostText.trim() && !selectedMedia) {
      Alert.alert('Empty Post', 'Please write a message or attach a photo/video before publishing.');
      return;
    }

    try {
      const payload = {
        body: newPostText.trim(),
        tenant_id: 1,
        status: 1,
      };

      if (selectedMedia?.uri) {
        payload.media = [selectedMedia.uri];
      }

      const res = await feedApi.createPost(payload);
      if (res && res.success === false) {
        throw new Error(res.message || 'Server rejected post creation');
      }

      // Also persist to local cache so user's post appears instantly and reliably
      const newPostObj = {
        id: res?.data?.id || Date.now(),
        author: user?.name || (adminActive ? 'Administrator' : 'Alumni Member'),
        role: adminActive ? 'Administrator' : (user?.degree || user?.role || 'Alumni Member'),
        avatar: null, // User Shivang has no image on web
        timeAgo: 'Just now',
        content: newPostText.trim(),
        media: selectedMedia ? { type: selectedMedia.type, uri: selectedMedia.uri } : null,
        likesCount: 0,
        commentsCount: 0,
        isLiked: false,
        created_by: user?.id || 24,
      };

      try {
        const stored = await AsyncStorage.getItem('@vcsg_local_feed_posts');
        const list = stored ? JSON.parse(stored) : [];
        list.unshift(newPostObj);
        await AsyncStorage.setItem('@vcsg_local_feed_posts', JSON.stringify(list));
      } catch (storageErr) {
        console.warn('Storage post error:', storageErr);
      }

      setNewPostText('');
      setSelectedMedia(null);
      Alert.alert('Success', 'Your post has been broadcast to all alumni.');
      loadFeedPosts();
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Failed to publish post.');
    }
  };

  const handlePostOptions = (post) => {
    setSelectedPostForMenu(post);
    setMenuModalVisible(true);
  };

  const handleStartEditPost = (post) => {
    setMenuModalVisible(false);
    if (!post) return;
    setEditingPost(post);
    setEditText(post.content || '');
    setEditModalVisible(true);
  };

  const confirmDeletePost = (post) => {
    setMenuModalVisible(false);
    if (!post) return;
    Alert.alert(
      'Delete Post',
      'Are you sure you want to permanently delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (post.id) {
                await feedApi.deletePost(post.id);
              }
              // Also delete from local storage cache
              try {
                const stored = await AsyncStorage.getItem('@vcsg_local_feed_posts');
                if (stored) {
                  const list = JSON.parse(stored);
                  const updated = list.filter((p) => p.id !== post.id);
                  await AsyncStorage.setItem('@vcsg_local_feed_posts', JSON.stringify(updated));
                }
              } catch (storageErr) {
                console.warn('Storage delete error:', storageErr);
              }

              setPostsList((prev) => prev.filter((p) => p.id !== post.id));
              Alert.alert('Deleted', 'Your post has been removed successfully.');
            } catch (err) {
              console.warn('Delete error:', err);
              Alert.alert('Error', err?.message || 'Could not delete post. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleSaveEdit = async () => {
    if (!editText.trim()) {
      Alert.alert('Empty Post', 'Post text cannot be empty.');
      return;
    }
    if (!editingPost) return;

    try {
      setIsSavingEdit(true);
      // Update local state immediately
      setPostsList((prev) =>
        prev.map((p) => (p.id === editingPost.id ? { ...p, content: editText.trim() } : p))
      );

      // Save to local storage
      try {
        const stored = await AsyncStorage.getItem('@vcsg_local_feed_posts');
        const list = stored ? JSON.parse(stored) : [];
        const updated = list.map((p) => (p.id === editingPost.id ? { ...p, content: editText.trim() } : p));
        await AsyncStorage.setItem('@vcsg_local_feed_posts', JSON.stringify(updated));
      } catch (storageErr) {
        console.warn('Storage edit error:', storageErr);
      }

      setEditModalVisible(false);
      setEditingPost(null);
      setEditText('');
      Alert.alert('Post Updated', 'Your post has been updated successfully.');
    } catch (err) {
      Alert.alert('Error', 'Failed to update post.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleLikePost = async (postId) => {
    try {
      await feedApi.toggleLike(postId);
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
    } catch (err) {
      console.warn('Like error:', err);
    }
  };

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    try {
      await feedApi.addComment(postId, text);
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
      Alert.alert('Comment Posted', 'Your reply has been submitted.');
      loadFeedPosts();
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to submit comment.');
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFeedPosts();
    loadWidgetsData();
  };

  const handleNavClick = (route, title) => {
    setDrawerVisible(false);
    if (!route) {
      Alert.alert(title || 'Module', 'This section will open shortly.');
      return;
    }
    // Strict Access Control Guard: Prevent non-admins from opening admin queues or settings
    if (
      !adminActive &&
      (route.includes('event-pending') ||
        route.includes('/admin/manage-') ||
        route.includes('/admin/setting') ||
        route.includes('/admin/dashboard') ||
        route.includes('/admin/event-category'))
    ) {
      Alert.alert(
        'Access Denied',
        `The "${title}" page is exclusively accessible to Administrators.`,
        [{ text: 'OK' }]
      );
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
            <Text style={styles.topBarRoleBadge}>
              {adminActive ? 'ADMIN CONSOLE' : 'ALUMNI CONSOLE'}
            </Text>
          </View>
        </View>

        <View style={styles.topBarRight}>
          <TouchableOpacity
            style={styles.iconCircleBtn}
            onPress={() => router.push('/notifications')}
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
            {userAvatarUrl ? (
              <Image
                source={{ uri: userAvatarUrl }}
                style={styles.adminAvatarImg}
              />
            ) : (
              <View style={[styles.adminAvatarImg, styles.adminAvatarCircle, { backgroundColor: getAvatarColor(user?.name) }]}>
                <Text style={styles.adminAvatarInitials}>{getInitials(user?.name)}</Text>
              </View>
            )}
            <Text style={styles.adminUserName} numberOfLines={1}>
              {user?.name ? `Welcome ${user.name.split(' ')[0]}` : (adminActive ? 'Admin' : 'Alumni')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      
      <View style={styles.searchBarStrip}>
        <TouchableOpacity
          style={styles.findAlumniDirectBtn}
          onPress={() => router.push('/alumni-directory')}
          activeOpacity={0.8}
        >
          <Ionicons name="people" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.findAlumniDirectText}>Find an Alumni</Text>
        </TouchableOpacity>

        <View style={[styles.searchPillBox, searchFocused && styles.searchPillBoxFocused, { flex: 1, marginLeft: 8 }]}>
          <Ionicons name="search" size={17} color="#0B3B82" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchPillInput}
            placeholder="Search Alumni..."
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
          style={styles.tabButton}
          onPress={() => router.push('/admin/dashboard')}
          activeOpacity={0.75}
        >
          <Ionicons
            name="speedometer-outline"
            size={16}
            color="#0B3B82"
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabButtonText, { color: '#0B3B82', fontWeight: '700' }]}>
            Dashboard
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
        
        {activeTab === 'feed' && (
          <>
            
            <View style={styles.createPostCard}>
              <View style={styles.createPostHeader}>
                {userAvatarUrl ? (
                  <Image
                    source={{ uri: userAvatarUrl }}
                    style={styles.createPostAvatar}
                  />
                ) : (
                  <View style={[styles.createPostAvatar, styles.createPostAvatarCircle, { backgroundColor: getAvatarColor(user?.name) }]}>
                    <Text style={styles.createPostAvatarInitials}>{getInitials(user?.name)}</Text>
                  </View>
                )}
                <View style={styles.createPostInfo}>
                  <Text style={styles.createPostAuthorName}>
                    {user?.name || (adminActive ? 'Administrator' : 'Alumni Member')}
                  </Text>
                  <Text style={styles.createPostAuthorRole}>
                    {adminActive ? 'University Directorate' : (user?.degree || user?.role || 'Alumni Member')}
                  </Text>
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

            
            <View style={styles.feedListSection}>
              {postsList.map((post) => (
                <View key={post.id} style={styles.feedCard}>
                  
                  <View style={styles.feedCardHeader}>
                    {post.avatar ? (
                      <Image source={{ uri: post.avatar }} style={styles.feedAvatar} />
                    ) : (
                      <View style={[styles.feedAvatar, styles.feedAvatarCircle, { backgroundColor: getAvatarColor(post.author) }]}>
                        <Text style={styles.feedAvatarInitials}>{getInitials(post.author)}</Text>
                      </View>
                    )}
                    <View style={styles.feedHeaderInfo}>
                      <Text style={styles.feedAuthorName}>{post.author}</Text>
                      <Text style={styles.feedTimeAgo}>{post.timeAgo}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.feedCardMenuBtn}
                      onPress={() => handlePostOptions(post)}
                      activeOpacity={0.6}
                      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    >
                      <Ionicons name="ellipsis-vertical" size={20} color="#64748B" />
                    </TouchableOpacity>
                  </View>

                  
                  {post.content ? (
                    <Text style={styles.feedContentText}>{post.content}</Text>
                  ) : null}

                  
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

        
        {activeTab === 'widgets' && (
          <View style={styles.widgetsContainer}>
            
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

              {widgetJobs.length === 0 ? (
                <View style={{ padding: 16, alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, color: '#94A3B8' }}>No active job listings posted.</Text>
                </View>
              ) : (
                widgetJobs.map((job) => (
                  <View key={job.id} style={styles.jobItemCard}>
                    <View style={styles.jobItemTop}>
                      <View style={styles.companyBadgeCircle}>
                        <Ionicons name="business" size={16} color="#0B3B82" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.jobItemTitle}>{job.title}</Text>
                        <Text style={styles.jobItemDate}>{job.company || job.created_at || 'Recent'}</Text>
                      </View>
                    </View>

                    <Text style={styles.jobItemTarget}>{job.description || job.target || 'Campus Opportunity'}</Text>

                    <View style={styles.jobItemTagsRow}>
                      <View style={styles.jobPill}>
                        <Ionicons name="time-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.jobPillText}>{mapEmployeeStatus(job.employee_status || job.type)}</Text>
                      </View>
                      <View style={styles.jobPill}>
                        <Ionicons name="location-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                        <Text style={styles.jobPillText}>{job.location || 'Uttarakhand'}</Text>
                      </View>
                      {job.salary || job.stipend ? (
                        <View style={[styles.jobPill, { backgroundColor: '#ECFDF5' }]}>
                          <Text style={[styles.jobPillText, { color: '#059669', fontWeight: '700' }]}>
                            {job.salary || job.stipend}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <TouchableOpacity
                      style={styles.moreDetailsBtn}
                      onPress={() =>
                        router.push({
                          pathname: '/share-opportunities',
                          params: { id: job.id },
                        })
                      }
                      activeOpacity={0.7}
                    >
                      <Text style={styles.moreDetailsBtnText}>More Details</Text>
                      <Ionicons name="chevron-forward" size={14} color="#0B3B82" />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>

            
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeaderRow}>
                <View style={styles.widgetTitleWithIcon}>
                  <Ionicons name="notifications-outline" size={18} color="#0B3B82" style={{ marginRight: 7 }} />
                  <Text style={styles.widgetTitleText}>Notice</Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push('/admin/manage-notice')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.widgetViewAllLink}>See All</Text>
                </TouchableOpacity>
              </View>

              {widgetNotices.length === 0 ? (
                <View style={{ padding: 16, alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, color: '#94A3B8' }}>No official notices issued.</Text>
                </View>
              ) : (
                widgetNotices.map((notice) => (
                  <View key={notice.id} style={styles.noticeItemCard}>
                    {notice.image && <Image source={{ uri: notice.image }} style={styles.noticeBannerImg} />}
                    <View style={styles.noticeBody}>
                      <View style={styles.noticeDateRow}>
                        <Text style={styles.noticeDateText}>{notice.created_at || 'Recent'}</Text>
                        {notice.category_name && (
                          <View style={styles.noticeBadgePill}>
                            <Text style={styles.noticeBadgeText}>{notice.category_name}</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.noticeTitleText}>{notice.title}</Text>
                      <Text style={styles.noticeDescText} numberOfLines={3}>{notice.details || notice.description}</Text>
                      <TouchableOpacity
                        style={styles.noticeDetailsLink}
                        onPress={() => Alert.alert(notice.title, notice.details || notice.description || '')}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.noticeDetailsLinkText}>More Details</Text>
                        <Ionicons name="arrow-forward" size={13} color="#0B3B82" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>

            
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeaderRow}>
                <View style={styles.widgetTitleWithIcon}>
                  <Ionicons name="newspaper-outline" size={18} color="#0B3B82" style={{ marginRight: 7 }} />
                  <Text style={styles.widgetTitleText}>Latest News</Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push('/admin/manage-news')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.widgetViewAllLink}>See All</Text>
                </TouchableOpacity>
              </View>

              {widgetNews.length === 0 ? (
                <View style={{ padding: 16, alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, color: '#94A3B8' }}>No published university news articles.</Text>
                </View>
              ) : (
                widgetNews.map((news) => (
                  <View key={news.id} style={styles.newsItemCard}>
                    {news.image && <Image source={{ uri: news.image }} style={styles.newsBannerImg} />}
                    <View style={styles.newsBody}>
                      <Text style={styles.newsDateText}>{news.created_at || 'Recent'} • {news.category_name || 'Gazette'}</Text>
                      <Text style={styles.newsTitleText}>{news.title}</Text>
                      <TouchableOpacity
                        style={styles.newsDetailsLink}
                        onPress={() => router.push({ pathname: '/admin/news-details', params: { id: news.id } })}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.newsDetailsLinkText}>More Details</Text>
                        <Ionicons name="arrow-forward" size={13} color="#0B3B82" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* EDIT POST MODAL */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlayCenter}>
          <View style={styles.editPostModalCard}>
            <View style={styles.editModalHeader}>
              <View style={styles.editModalTitleRow}>
                <Ionicons name="create-outline" size={20} color="#0B3B82" />
                <Text style={styles.editModalTitle}>Edit Post</Text>
              </View>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                style={styles.editModalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.editModalInput}
              value={editText}
              onChangeText={setEditText}
              placeholder="Update your post content..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              autoFocus
            />

            <View style={styles.editModalActions}>
              <TouchableOpacity
                style={styles.editModalCancelBtn}
                onPress={() => setEditModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.editModalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.editModalSaveBtn, isSavingEdit && { opacity: 0.7 }]}
                onPress={handleSaveEdit}
                activeOpacity={0.8}
                disabled={isSavingEdit}
              >
                <Text style={styles.editModalSaveText}>
                  {isSavingEdit ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* POST OPTIONS ACTION MENU MODAL */}
      <Modal
        visible={menuModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuModalVisible(false)}
      >
        <View style={styles.actionMenuBackdrop}>
          {/* Tapping outside on the dimmed backdrop closes the modal */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuModalVisible(false)}
          />

          <View style={styles.actionMenuSheet}>
            <View style={styles.sheetHandleBar} />

            {selectedPostForMenu && (() => {
              const post = selectedPostForMenu;
              const postAuthorName = post.author || 'Alumni Member';
              const canDelete =
                adminActive ||
                (post.created_by && post.created_by === user?.id) ||
                (post.author && user?.name && post.author.toLowerCase().trim() === user.name.toLowerCase().trim());
              const canEdit = canDelete;

              return (
                <View>
                  <View style={styles.actionMenuHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.actionMenuTitle}>Post Options</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <Text style={styles.actionMenuSub} numberOfLines={1}>
                          By {postAuthorName}
                        </Text>
                        {adminActive && (
                          <View style={styles.adminModBadge}>
                            <Ionicons name="shield-checkmark" size={11} color="#059669" style={{ marginRight: 4 }} />
                            <Text style={styles.adminModBadgeText}>ADMIN MODERATION</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => setMenuModalVisible(false)}
                      style={styles.actionMenuCloseBtn}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="close-circle" size={24} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>

                  {canDelete ? (
                    <View style={styles.actionMenuButtonsCol}>
                      <TouchableOpacity
                        style={styles.actionMenuDeleteBtn}
                        onPress={() => confirmDeletePost(post)}
                        activeOpacity={0.8}
                      >
                        <View style={styles.actionMenuDeleteIconBox}>
                          <Ionicons name="trash" size={20} color="#DC2626" />
                        </View>
                        <View style={styles.actionBtnTextCol}>
                          <Text style={styles.actionMenuDeleteText}>Delete Post</Text>
                          <Text style={styles.actionMenuDeleteSub}>
                            {adminActive ? 'Remove this post as Administrator' : 'Permanently remove your post from feed'}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#EF4444" />
                      </TouchableOpacity>

                      {canEdit && (
                        <TouchableOpacity
                          style={styles.actionMenuEditBtn}
                          onPress={() => handleStartEditPost(post)}
                          activeOpacity={0.8}
                        >
                          <View style={styles.actionMenuEditIconBox}>
                            <Ionicons name="create" size={20} color="#0B3B82" />
                          </View>
                          <View style={styles.actionBtnTextCol}>
                            <Text style={styles.actionMenuEditText}>Edit Post</Text>
                            <Text style={styles.actionMenuEditSub}>Modify post content and update broadcast</Text>
                          </View>
                          <Ionicons name="chevron-forward" size={18} color="#3B82F6" />
                        </TouchableOpacity>
                      )}
                    </View>
                  ) : (
                    <View style={styles.actionMenuButtonsCol}>
                      <TouchableOpacity
                        style={styles.actionMenuReportBtn}
                        onPress={() => {
                          setMenuModalVisible(false);
                          Alert.alert('Report Submitted', 'Thank you. Our moderation team will review this post.');
                        }}
                        activeOpacity={0.8}
                      >
                        <View style={styles.actionMenuReportIconBox}>
                          <Ionicons name="flag" size={20} color="#D97706" />
                        </View>
                        <View style={styles.actionBtnTextCol}>
                          <Text style={styles.actionMenuReportText}>Report Inappropriate</Text>
                          <Text style={styles.actionMenuReportSub}>Flag for community guideline violation</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#F59E0B" />
                      </TouchableOpacity>
                    </View>
                  )}

                  <TouchableOpacity
                    style={styles.actionMenuCancelBtn}
                    onPress={() => setMenuModalVisible(false)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.actionMenuCancelText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              );
            })()}
          </View>
        </View>
      </Modal>

      <RoleBasedDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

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
    overflow: 'hidden',
  },
  adminAvatarCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminAvatarInitials: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  adminUserName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    maxWidth: 130,
  },

  searchBarStrip: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  findAlumniDirectBtn: {
    backgroundColor: '#0B3B82',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 14,
  },
  findAlumniDirectText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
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
    borderColor: '#0B3B82',
  },
  searchPillInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },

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
    overflow: 'hidden',
  },
  createPostAvatarCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  createPostAvatarInitials: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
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
    overflow: 'hidden',
  },
  feedAvatarCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedAvatarInitials: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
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

  // Edit Post Modal
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  editPostModalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  editModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  editModalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editModalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#071D3F',
  },
  editModalCloseBtn: {
    padding: 4,
  },
  editModalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#071D3F',
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  editModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  editModalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  editModalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  editModalSaveBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#0B3B82',
  },
  editModalSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Post Options Action Menu Modal
  actionMenuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  actionMenuSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    width: '100%',
    ...SHADOWS.large,
  },
  sheetHandleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  actionMenuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 16,
  },
  actionMenuTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  actionMenuSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  adminModBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  adminModBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065F46',
  },
  actionMenuCloseBtn: {
    padding: 4,
  },
  actionMenuButtonsCol: {
    gap: 12,
    marginBottom: 14,
  },
  actionMenuDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1.5,
    borderColor: '#FECACA',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  actionMenuDeleteIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionBtnTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  actionMenuDeleteText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626',
  },
  actionMenuDeleteSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#B91C1C',
    marginTop: 2,
  },
  actionMenuEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  actionMenuEditIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionMenuEditText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0B3B82',
  },
  actionMenuEditSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1D4ED8',
    marginTop: 2,
  },
  actionMenuReportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  actionMenuReportIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actionMenuReportText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#D97706',
  },
  actionMenuReportSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#B45309',
    marginTop: 2,
  },
  actionMenuCancelBtn: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionMenuCancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
  },
});
