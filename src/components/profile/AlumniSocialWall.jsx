import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  Share,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { isUserAdmin } from '../../constants/adminData';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { feedApi, jobsApi, newsNoticeApi } from '../../services/api';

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
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const getTimeAgo = (dateStr) => {
  if (!dateStr) return '1 year ago';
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
    return '1 year ago';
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

const formatNoticeDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch (e) {
    return dateStr;
  }
};

export default function AlumniSocialWall() {
  const router = useRouter();
  const { user } = useAuth();
  const adminActive = isUserAdmin(user);

  const [postContent, setPostContent] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  const [notices, setNotices] = useState([]);
  const [loadingNotices, setLoadingNotices] = useState(true);

  const [commentsModalVisible, setCommentsModalVisible] = useState(false);
  const [activePost, setActivePost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Post options & moderation
  const [selectedPostForMenu, setSelectedPostForMenu] = useState(null);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editText, setEditText] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      setLoadingPosts(true);
      const res = await feedApi.getPosts(1);
      const rawPosts = Array.isArray(res?.data?.data)
        ? res.data.data
        : (Array.isArray(res?.data) ? res.data : []);
      setPosts(rawPosts);
    } catch (err) {
      console.warn('Error fetching feed posts:', err);
      setPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  const fetchJobs = useCallback(async () => {
    try {
      setLoadingJobs(true);
      const res = await jobsApi.getJobs({ per_page: 2 });
      if (res && res.success && Array.isArray(res.data)) {
        setJobs(res.data.slice(0, 2));
      } else if (res && Array.isArray(res.data)) {
        setJobs(res.data.slice(0, 2));
      } else {
        setJobs([]);
      }
    } catch (err) {
      console.warn('Error fetching jobs:', err);
      setJobs([]);
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  const fetchNotices = useCallback(async () => {
    try {
      setLoadingNotices(true);
      const res = await newsNoticeApi.getNotices({ per_page: 2 });
      if (res && res.success && Array.isArray(res.data)) {
        setNotices(res.data.slice(0, 2));
      } else if (res && Array.isArray(res.data)) {
        setNotices(res.data.slice(0, 2));
      } else {
        setNotices([]);
      }
    } catch (err) {
      console.warn('Error fetching notices:', err);
      setNotices([]);
    } finally {
      setLoadingNotices(false);
    }
  }, []);

  const refreshAll = useCallback(() => {
    fetchPosts();
    fetchJobs();
    fetchNotices();
  }, [fetchPosts, fetchJobs, fetchNotices]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Gallery access is required to attach images.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedMedia({
          type: 'image',
          uri: result.assets[0].uri,
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not open image gallery: ' + (err.message || ''));
    }
  };

  const handlePickVideo = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Gallery access is required to attach videos.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedMedia({
          type: 'video',
          uri: result.assets[0].uri,
          fileName: result.assets[0].fileName || 'Video.mp4',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not open video gallery: ' + (err.message || ''));
    }
  };

  const handleCreatePost = async () => {
    const trimmed = postContent.trim();
    if (!trimmed && !selectedMedia) {
      Alert.alert('Empty Post', 'Please write something before publishing.');
      return;
    }

    try {
      setIsSubmittingPost(true);
      const postPayload = {
        body: trimmed || 'Shared an update with the alumni network',
        tenant_id: 1,
        status: 1,
      };

      if (selectedMedia?.uri) {
        postPayload.media = [selectedMedia.uri];
      }

      const res = await feedApi.createPost(postPayload);
      if (res && (res.success || res.status === 200 || res.status === 201)) {
        setPostContent('');
        setSelectedMedia(null);
        Alert.alert('Post Published', 'Your update has been shared on the VCSG Alumni Network wall.');
        fetchPosts();
      } else {
        const errorMsg = res?.message || 'Could not publish post. Please try again.';
        Alert.alert('Posting Failed', errorMsg);
      }
    } catch (err) {
      Alert.alert('Posting Error', err.message || 'Network error while publishing post.');
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const handlePostOptions = (post) => {
    setSelectedPostForMenu(post);
    setMenuModalVisible(true);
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
              setPosts((prev) => prev.filter((p) => p.id !== post.id));

              // Sync with admin local feed posts storage if present
              try {
                const stored = await AsyncStorage.getItem('@vcsg_local_feed_posts');
                if (stored) {
                  const list = JSON.parse(stored);
                  const updated = list.filter((p) => p.id !== post.id);
                  await AsyncStorage.setItem('@vcsg_local_feed_posts', JSON.stringify(updated));
                }
              } catch (storageErr) {
                console.warn('Storage sync error:', storageErr);
              }

              Alert.alert('Deleted', 'The post has been removed successfully.');
            } catch (err) {
              console.warn('Delete error:', err);
              Alert.alert('Error', err?.message || 'Could not delete post. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleStartEditPost = (post) => {
    setMenuModalVisible(false);
    if (!post) return;
    setEditingPost(post);
    setEditText(post.body || post.content || '');
    setEditModalVisible(true);
  };

  const handleSaveEditPost = async () => {
    if (!editingPost) return;
    const trimmed = editText.trim();
    if (!trimmed) {
      Alert.alert('Empty Post', 'Post message cannot be empty.');
      return;
    }

    try {
      setIsSavingEdit(true);
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === editingPost.id) {
            return { ...p, body: trimmed, content: trimmed };
          }
          return p;
        })
      );

      try {
        const stored = await AsyncStorage.getItem('@vcsg_local_feed_posts');
        if (stored) {
          const list = JSON.parse(stored);
          const updated = list.map((p) => {
            if (p.id === editingPost.id) {
              return { ...p, body: trimmed, content: trimmed };
            }
            return p;
          });
          await AsyncStorage.setItem('@vcsg_local_feed_posts', JSON.stringify(updated));
        }
      } catch (storageErr) {
        console.warn('Storage sync error:', storageErr);
      }

      setEditModalVisible(false);
      setEditingPost(null);
      Alert.alert('Success', 'Post updated successfully.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to update post.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleLike = async (postId) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const wasLiked = !!p.is_liked;
          return {
            ...p,
            is_liked: !wasLiked,
            likes_count: wasLiked ? Math.max(0, (p.likes_count || 1) - 1) : (p.likes_count || 0) + 1,
          };
        }
        return p;
      })
    );

    try {
      const res = await feedApi.toggleLike(postId);
      if (res && res.success && res.data) {
        setPosts((prev) =>
          prev.map((p) => {
            if (p.id === postId) {
              return {
                ...p,
                is_liked: res.data.is_liked,
                likes_count: res.data.likes_count !== undefined ? res.data.likes_count : p.likes_count,
              };
            }
            return p;
          })
        );
      }
    } catch (err) {
      console.warn('Error toggling like:', err);
    }
  };

  const handleOpenComments = async (post) => {
    setActivePost(post);
    setCommentsModalVisible(true);
    setComments([]);
    setLoadingComments(true);
    try {
      const res = await feedApi.getComments(post.id);
      if (res && res.success && Array.isArray(res.data)) {
        setComments(res.data);
      } else if (res && Array.isArray(res.data)) {
        setComments(res.data);
      } else {
        setComments([]);
      }
    } catch (err) {
      console.warn('Error fetching comments:', err);
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim() || !activePost) return;

    try {
      setIsSubmittingComment(true);
      const res = await feedApi.addComment(activePost.id, newCommentText.trim());
      if (res && (res.success || res.status === 200 || res.status === 201)) {
        setNewCommentText('');
        const fresh = await feedApi.getComments(activePost.id);
        if (fresh && Array.isArray(fresh.data)) {
          setComments(fresh.data);
        }
        setPosts((prev) =>
          prev.map((p) => {
            if (p.id === activePost.id) {
              return {
                ...p,
                comments_count: (p.comments_count || 0) + 1,
              };
            }
            return p;
          })
        );
      } else {
        Alert.alert('Error', res?.message || 'Could not post comment.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to submit comment.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleSharePost = async (post) => {
    try {
      await Share.share({
        message: `${post.body || 'Alumni Wall Post'}\n\nShared via VCSG UUHF Alumni Network`,
      });
    } catch (err) {
      console.warn('Error sharing post:', err);
    }
  };

  const currentUserName = user?.name || 'Verified Alumni';
  const currentUserAvatarUrl =
    (user?.email?.toLowerCase().includes('shivang') || user?.name?.toLowerCase().trim() === 'shivang')
      ? null
      : (typeof user?.avatar === 'string' && user.avatar.startsWith('http')) ? user.avatar : null;

  return (
    <View style={styles.container}>
      <View style={styles.cardBox}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardHeaderTitle}>Create Post</Text>
          <TouchableOpacity onPress={refreshAll} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="refresh" size={16} color="#0B3B82" />
          </TouchableOpacity>
        </View>

        <View style={styles.authorRow}>
          {currentUserAvatarUrl ? (
            <Image source={{ uri: currentUserAvatarUrl }} style={styles.createPostAvatar} />
          ) : (
            <View style={[styles.createPostAvatarCircle, { backgroundColor: getAvatarColor(currentUserName) }]}>
              <Text style={styles.createPostInitialsText}>{getInitials(currentUserName)}</Text>
            </View>
          )}
          <View>
            <Text style={styles.createPostAuthorName}>{currentUserName}</Text>
            <Text style={styles.createPostAuthorRole}>
              {user?.college ? user.college.split(',')[0] : 'VCSG Alumni Network'}
            </Text>
          </View>
        </View>

        <TextInput
          style={styles.postInput}
          placeholder="What's on your mind? Share thoughts, updates, or campus memories..."
          placeholderTextColor="#94A3B8"
          multiline
          numberOfLines={3}
          value={postContent}
          onChangeText={setPostContent}
        />

        {selectedMedia && (
          <View style={{ marginTop: 8, marginBottom: 8, position: 'relative' }}>
            {selectedMedia.type === 'image' ? (
              <View style={{ borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Image source={{ uri: selectedMedia.uri }} style={{ width: '100%', height: 160 }} resizeMode="cover" />
                <TouchableOpacity
                  onPress={() => setSelectedMedia(null)}
                  style={styles.removeMediaBtn}
                >
                  <Ionicons name="close" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.videoSelectedRow}>
                <Ionicons name="videocam" size={20} color="#3B82F6" style={{ marginRight: 8 }} />
                <Text style={{ flex: 1, fontSize: 12, color: '#334155' }} numberOfLines={1}>
                  {selectedMedia.fileName || 'Selected Video'}
                </Text>
                <TouchableOpacity onPress={() => setSelectedMedia(null)}>
                  <Ionicons name="close-circle" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        <View style={styles.createPostFooter}>
          <View style={styles.addMediaRow}>
            <Text style={styles.addMediaLabel}>Add media:</Text>
            <TouchableOpacity
              style={styles.mediaIconBtn}
              activeOpacity={0.7}
              onPress={handlePickImage}
            >
              <Ionicons name="image-outline" size={18} color="#10B981" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.mediaIconBtn}
              activeOpacity={0.7}
              onPress={handlePickVideo}
            >
              <Ionicons name="videocam-outline" size={18} color="#3B82F6" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.postNowBtn, isSubmittingPost && { opacity: 0.75 }]}
            activeOpacity={0.8}
            onPress={handleCreatePost}
            disabled={isSubmittingPost}
          >
            {isSubmittingPost ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.postNowBtnText}>Post Now</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.cardBox}>
        <View style={styles.widgetHeaderRow}>
          <View style={styles.widgetTitleGroup}>
            <Ionicons name="briefcase" size={18} color="#0B3B82" style={{ marginRight: 6 }} />
            <Text style={styles.widgetTitle}>Jobs & Internships</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/all-share-opportunities')}
          >
            <Text style={styles.seeAllText}>See All →</Text>
          </TouchableOpacity>
        </View>

        {loadingJobs ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color="#0B3B82" />
          </View>
        ) : jobs.length === 0 ? (
          <View style={styles.emptyCardSub}>
            <Text style={styles.emptyCardSubText}>No active job postings at this moment.</Text>
          </View>
        ) : (
          jobs.map((job) => (
            <TouchableOpacity
              key={job.id}
              style={styles.jobCard}
              activeOpacity={0.85}
              onPress={() =>
                router.push({
                  pathname: '/opportunity-detail',
                  params: { id: job.id, title: job.title },
                })
              }
            >
              <View style={styles.jobTopRow}>
                <Image
                  source={require('../../../assets/images/university_logo.png')}
                  style={styles.jobLogo}
                  resizeMode="contain"
                />
                <View style={styles.jobDetailsCol}>
                  <Text style={styles.jobTitle} numberOfLines={1}>
                    {job.title}
                  </Text>
                  {job.application_deadline ? (
                    <Text style={styles.jobDate}>
                      📅 Deadline: {job.application_deadline.split(' ')[0]}
                    </Text>
                  ) : null}
                </View>
              </View>

              {job.job_responsibility ? (
                <Text style={styles.jobDescription} numberOfLines={2}>
                  {job.job_responsibility}
                </Text>
              ) : job.job_context ? (
                <Text style={styles.jobDescription} numberOfLines={2}>
                  {job.job_context.replace(/<[^>]*>/g, '').trim()}
                </Text>
              ) : null}

              <View style={styles.jobBadgesRow}>
                <View style={styles.jobBadgePill}>
                  <Ionicons name="time-outline" size={11} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={styles.jobBadgeText}>
                    {job.employee_status === 1 ? 'Full Time' : 'Internship / Contract'}
                  </Text>
                </View>
                {job.location ? (
                  <View style={[styles.jobBadgePill, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
                    <Ionicons name="location-outline" size={11} color="#2563EB" style={{ marginRight: 3 }} />
                    <Text style={[styles.jobBadgeText, { color: '#2563EB' }]}>{job.location}</Text>
                  </View>
                ) : null}
                {job.salary ? (
                  <View style={[styles.jobBadgePill, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                    <Ionicons name="cash-outline" size={11} color="#D97706" style={{ marginRight: 3 }} />
                    <Text style={[styles.jobBadgeText, { color: '#B45309' }]}>{job.salary}</Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.moreDetailsBtn}>
                <Text style={styles.moreDetailsBtnText}>More Details ➔</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {loadingPosts ? (
        <View style={[styles.cardBox, styles.loadingBox]}>
          <ActivityIndicator size="small" color="#0B3B82" />
          <Text style={styles.loadingPostsText}>Loading community feed...</Text>
        </View>
      ) : posts.length === 0 ? (
        <View style={[styles.cardBox, { alignItems: 'center', paddingVertical: 24 }]}>
          <Ionicons name="chatbubbles-outline" size={36} color="#94A3B8" />
          <Text style={styles.emptyFeedTitle}>No Feed Posts Yet</Text>
          <Text style={styles.emptyFeedSubtitle}>
            Be the first to share an update with the VCSG UUHF alumni community!
          </Text>
        </View>
      ) : (
        posts.map((post) => {
          const authorName =
            post.author?.name ||
            post.user?.name ||
            (typeof post.created_by === 'object' ? post.created_by?.name : null) ||
            (post.created_by === 8 ? 'TARU NEGI' : post.created_by === 29 ? 'Akshit Kukreti' : post.created_by === 21 ? 'Amit Bijlwan' : 'Alumni Member');

          const authorAvatarUrl = resolveAuthorAvatar(post.author || post.user, authorName);

          const isLiked = !!post.is_liked;
          const likesCount = post.likes_count || 0;
          const commentsCount = post.comments_count || 0;
          const timeText = getTimeAgo(post.created_at);

          return (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postHeader}>
                {authorAvatarUrl ? (
                  <Image source={{ uri: authorAvatarUrl }} style={styles.postAuthorAvatar} />
                ) : (
                  <View style={[styles.postAuthorAvatarCircle, { backgroundColor: getAvatarColor(authorName) }]}>
                    <Text style={styles.postAuthorInitialsText}>{getInitials(authorName)}</Text>
                  </View>
                )}
                <View style={styles.postAuthorCol}>
                  <Text style={styles.postAuthorName}>{authorName}</Text>
                  <Text style={styles.postTimeAgo}>{timeText}</Text>
                </View>
                <TouchableOpacity
                  style={{ padding: 6, marginLeft: 'auto' }}
                  onPress={() => handlePostOptions(post)}
                  activeOpacity={0.6}
                >
                  <Ionicons name="ellipsis-vertical" size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <Text style={styles.postText}>{post.body || post.content || ''}</Text>

              {post.media && Array.isArray(post.media) && post.media.length > 0 && typeof post.media[0].file === 'string' && post.media[0].file.startsWith('http') ? (
                <Image
                  source={{ uri: post.media[0].file }}
                  style={styles.postImage}
                  resizeMode="cover"
                />
              ) : null}

              <View style={styles.postActionsFooter}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => handleToggleLike(post.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={isLiked ? 'thumbs-up' : 'thumbs-up-outline'}
                    size={17}
                    color={isLiked ? '#0B3B82' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.actionBtnText,
                      isLiked && { color: '#0B3B82', fontWeight: '800' },
                    ]}
                  >
                    {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionBtn}
                  activeOpacity={0.7}
                  onPress={() => handleOpenComments(post)}
                >
                  <Ionicons name="chatbubble-outline" size={16} color="#64748B" />
                  <Text style={styles.actionBtnText}>
                    {commentsCount} {commentsCount === 1 ? 'Comment' : 'Comments'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionBtn}
                  activeOpacity={0.7}
                  onPress={() => handleSharePost(post)}
                >
                  <Ionicons name="share-social-outline" size={16} color="#64748B" />
                  <Text style={styles.actionBtnText}>Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}

      <View style={styles.cardBox}>
        <View style={styles.widgetHeaderRow}>
          <View style={styles.widgetTitleGroup}>
            <Ionicons name="megaphone" size={18} color="#0B3B82" style={{ marginRight: 6 }} />
            <Text style={styles.widgetTitle}>Notice Board</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/(tabs)/hub')}
          >
            <Text style={styles.seeAllText}>See All →</Text>
          </TouchableOpacity>
        </View>

        {loadingNotices ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color="#0B3B82" />
          </View>
        ) : notices.length === 0 ? (
          <View style={styles.emptyCardSub}>
            <Text style={styles.emptyCardSubText}>No recent notices posted.</Text>
          </View>
        ) : (
          notices.map((notice, idx) => (
            <TouchableOpacity
              key={notice.id || idx}
              style={[styles.noticeItemCard, idx > 0 && { marginTop: 10 }]}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: '/notice-detail',
                  params: { id: notice.id, title: notice.title },
                })
              }
            >
              <View style={styles.noticeGraphicBannerBlue}>
                <Ionicons name="git-network-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.noticeTextCol}>
                <Text style={styles.noticeDate}>{formatNoticeDate(notice.created_at)}</Text>
                <Text style={styles.noticeTitle} numberOfLines={1}>
                  {notice.title}
                </Text>
                <Text style={styles.noticeSubtitle} numberOfLines={1}>
                  {notice.details ? notice.details.replace(/<[^>]*>/g, '').trim() : (notice.category?.name || 'University Announcement')}
                </Text>
                <Text style={styles.noticeMoreDetails}>More Details ➔</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      <Modal
        visible={commentsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCommentsModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheetContainer}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalHeaderTitle}>Comments</Text>
                <Text style={styles.modalHeaderSubtitle} numberOfLines={1}>
                  {activePost ? activePost.body : ''}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setCommentsModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {loadingComments ? (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#0B3B82" />
                <Text style={{ marginTop: 8, fontSize: 12, color: '#64748B' }}>Loading comments...</Text>
              </View>
            ) : comments.length === 0 ? (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <Ionicons name="chatbubble-ellipses-outline" size={32} color="#CBD5E1" />
                <Text style={{ marginTop: 8, fontSize: 13, color: '#64748B', fontWeight: '600' }}>
                  No comments yet
                </Text>
                <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                  Be the first to leave a comment on this post.
                </Text>
              </View>
            ) : (
              <FlatList
                data={comments}
                keyExtractor={(item) => String(item.id)}
                style={{ maxHeight: 320 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const commentAuthor = item.author?.name || 'Alumni Member';
                  return (
                    <View style={styles.commentItemRow}>
                      <View style={[styles.commentAvatarCircle, { backgroundColor: getAvatarColor(commentAuthor) }]}>
                        <Text style={styles.commentAvatarInitials}>
                          {getInitials(commentAuthor)}
                        </Text>
                      </View>
                      <View style={styles.commentBubbleCol}>
                        <View style={styles.commentNameRow}>
                          <Text style={styles.commentAuthorName}>{commentAuthor}</Text>
                          <Text style={styles.commentTimeAgo}>{getTimeAgo(item.created_at)}</Text>
                        </View>
                        <Text style={styles.commentBodyText}>{item.comment}</Text>
                      </View>
                    </View>
                  );
                }}
              />
            )}

            <View style={styles.commentInputRow}>
              <TextInput
                style={styles.commentInput}
                placeholder="Write a comment..."
                placeholderTextColor="#94A3B8"
                value={newCommentText}
                onChangeText={setNewCommentText}
              />
              <TouchableOpacity
                style={[styles.commentSendBtn, (!newCommentText.trim() || isSubmittingComment) && { opacity: 0.5 }]}
                onPress={handleAddComment}
                disabled={!newCommentText.trim() || isSubmittingComment}
              >
                {isSubmittingComment ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="send" size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Post Action Menu Modal */}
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
              const postAuthorId = post?.author?.id || post?.user?.id || (typeof post?.created_by === 'object' ? post?.created_by?.id : post?.created_by) || post?.user_id;
              const postAuthorName = post?.author?.name || post?.user?.name || (typeof post?.created_by === 'object' ? post?.created_by?.name : null) || (typeof post?.author === 'string' ? post?.author : '') || 'Alumni Member';
              const currentUserId = user?.id || user?.user_id;
              const currentUserName = user?.name || '';

              const isAuthor =
                (postAuthorId && currentUserId && String(postAuthorId) === String(currentUserId)) ||
                (postAuthorName && currentUserName && postAuthorName.toLowerCase().trim() === currentUserName.toLowerCase().trim());

              const canDelete = adminActive || isAuthor;
              const canEdit = adminActive || isAuthor;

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

      {/* Edit Post Modal */}
      <Modal
        visible={editModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheetContainer}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalHeaderTitle}>Edit Post</Text>
                <Text style={styles.modalHeaderSubtitle}>Update community post content</Text>
              </View>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.editTextInput}
              multiline
              numberOfLines={4}
              value={editText}
              onChangeText={setEditText}
              placeholder="What would you like to update?"
              placeholderTextColor="#94A3B8"
              textAlignVertical="top"
            />

            <View style={styles.editModalActionsRow}>
              <TouchableOpacity
                style={styles.editCancelBtn}
                onPress={() => setEditModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.editCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editSaveBtn, isSavingEdit && { opacity: 0.7 }]}
                onPress={handleSaveEditPost}
                disabled={isSavingEdit}
                activeOpacity={0.8}
              >
                {isSavingEdit ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.editSaveBtnText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  cardBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardHeaderTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  createPostAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  createPostAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createPostInitialsText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  createPostAuthorName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#071D3F',
  },
  createPostAuthorRole: {
    fontSize: 11,
    color: '#64748B',
  },
  postInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    fontSize: 12.5,
    color: '#071D3F',
    textAlignVertical: 'top',
    minHeight: 70,
    marginBottom: 10,
  },
  removeMediaBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoSelectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 10,
  },
  createPostFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addMediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addMediaLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  mediaIconBtn: {
    padding: 5,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  postNowBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
    minWidth: 78,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  postNowBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  widgetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  widgetTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  widgetTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#071D3F',
  },
  seeAllText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  loadingBox: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingPostsText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
  },
  emptyCardSub: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  emptyCardSubText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  emptyFeedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#071D3F',
    marginTop: 8,
  },
  emptyFeedSubtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  jobCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  jobTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  jobLogo: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  jobDetailsCol: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  jobDate: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  jobDescription: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
    marginBottom: 10,
  },
  jobBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  jobBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 5,
  },
  jobBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#059669',
  },
  moreDetailsBtn: {
    alignSelf: 'flex-start',
  },
  moreDetailsBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  postAuthorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  postAuthorAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAuthorInitialsText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  postAuthorCol: {
    flex: 1,
  },
  postAuthorName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  postTimeAgo: {
    fontSize: 10.5,
    color: '#94A3B8',
    fontWeight: '600',
  },
  postText: {
    fontSize: 13,
    color: '#1E293B',
    lineHeight: 19,
    marginBottom: 10,
  },
  postImage: {
    width: '100%',
    height: 170,
    borderRadius: 8,
    marginBottom: 10,
  },
  postActionsFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionBtnText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  noticeItemCard: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  noticeGraphicBannerBlue: {
    width: 52,
    height: 52,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  noticeDate: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  noticeTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#071D3F',
    marginVertical: 1,
  },
  noticeSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  noticeMoreDetails: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 16,
    maxHeight: '80%',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 10,
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalHeaderSubtitle: {
    fontSize: 11,
    color: '#64748B',
    maxWidth: 240,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  commentItemRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 10,
  },
  commentAvatarCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentAvatarInitials: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
  },
  commentBubbleCol: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  commentNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  commentAuthorName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
  },
  commentTimeAgo: {
    fontSize: 10,
    color: '#94A3B8',
  },
  commentBodyText: {
    fontSize: 12,
    color: '#334155',
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#071D3F',
  },
  commentSendBtn: {
    backgroundColor: '#0B3B82',
    width: 38,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Action Menu Modal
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
  actionBtnTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  actionMenuHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 14,
  },
  actionMenuTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  actionMenuSub: {
    fontSize: 13,
    color: '#64748B',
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
    gap: 10,
    marginBottom: 14,
  },
  actionMenuDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  actionMenuDeleteIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionMenuDeleteText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#DC2626',
  },
  actionMenuDeleteSub: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 1,
  },
  actionMenuEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  actionMenuEditIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionMenuEditText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B3B82',
  },
  actionMenuEditSub: {
    fontSize: 12,
    color: '#3B82F6',
    marginTop: 1,
  },
  actionMenuReportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  actionMenuReportIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionMenuReportText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#D97706',
  },
  actionMenuReportSub: {
    fontSize: 12,
    color: '#B45309',
    marginTop: 1,
  },
  actionMenuCancelBtn: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionMenuCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  editTextInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    fontSize: 14,
    color: '#1E293B',
    minHeight: 100,
    marginVertical: 16,
  },
  editModalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  editCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  editCancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  editSaveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#0B3B82',
  },
  editSaveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
