import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as ImagePicker from 'expo-image-picker';

export default function AlumniSocialWall() {
  const router = useRouter();
  const { user } = useAuth();

  // Create Post State
  const [postContent, setPostContent] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [posts, setPosts] = useState([
    {
      id: 'post-1',
      author: 'TARU NEGI',
      role: 'Assistant Professor • College of Horticulture',
      timeAgo: '1 year ago',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      content: 'Pics of alumni meet',
      image: require('../../../assets/images/alumni_meet.jpg'),
      likes: 12,
      comments: 3,
      isLiked: false,
    },
  ]);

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

  const handleCreatePost = () => {
    if (!postContent.trim() && !selectedMedia) {
      Alert.alert('Empty Post', 'Please write something or attach media before posting.');
      return;
    }

    const newPost = {
      id: `post-${Date.now()}`,
      author: user?.name || 'Alumni Member',
      role: `${user?.college || 'VCSG UUHF Alumni'}`,
      timeAgo: 'Just now',
      avatar: user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      content: postContent.trim(),
      image: selectedMedia?.type === 'image' ? { uri: selectedMedia.uri } : null,
      video: selectedMedia?.type === 'video' ? selectedMedia : null,
      likes: 0,
      comments: 0,
      isLiked: false,
    };

    setPosts([newPost, ...posts]);
    setPostContent('');
    setSelectedMedia(null);
    Alert.alert('Post Published', 'Your update has been shared on the VCSG Alumni Network wall.');
  };

  const handleToggleLike = (postId) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            isLiked: !p.isLiked,
            likes: p.isLiked ? p.likes - 1 : p.likes + 1,
          };
        }
        return p;
      })
    );
  };

  return (
    <View style={styles.container}>
      {/* 1. CREATE POST CARD */}
      <View style={styles.cardBox}>
        <Text style={styles.cardHeaderTitle}>Create Post</Text>
        <View style={styles.authorRow}>
          <Image
            source={{
              uri:
                user?.avatar ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            }}
            style={styles.createPostAvatar}
          />
          <View>
            <Text style={styles.createPostAuthorName}>{user?.name || 'SHWETA'}</Text>
            <Text style={styles.createPostAuthorRole}>Verified Alumni Member</Text>
          </View>
        </View>

        {/* Text Input */}
        <TextInput
          style={styles.postInput}
          placeholder="What's on your mind?"
          placeholderTextColor="#94A3B8"
          multiline
          numberOfLines={3}
          value={postContent}
          onChangeText={setPostContent}
        />

        {/* Selected Media Preview */}
        {selectedMedia && (
          <View style={{ marginTop: 8, marginBottom: 8, position: 'relative' }}>
            {selectedMedia.type === 'image' ? (
              <View style={{ borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0' }}>
                <Image source={{ uri: selectedMedia.uri }} style={{ width: '100%', height: 160 }} resizeMode="cover" />
                <TouchableOpacity
                  onPress={() => setSelectedMedia(null)}
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    backgroundColor: 'rgba(0,0,0,0.65)',
                    borderRadius: 12,
                    width: 24,
                    height: 24,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="close" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#F1F5F9',
                  padding: 8,
                  borderRadius: 10,
                }}
              >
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

        {/* Bottom Bar: Add media + Post Now button */}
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
            style={styles.postNowBtn}
            activeOpacity={0.8}
            onPress={handleCreatePost}
          >
            <Text style={styles.postNowBtnText}>Post Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. OPPORTUNITIES & JOBS WIDGET (Haldiram Internship) */}
      <View style={styles.cardBox}>
        <View style={styles.widgetHeaderRow}>
          <View style={styles.widgetTitleGroup}>
            <Ionicons name="briefcase" size={18} color="#0B3B82" style={{ marginRight: 6 }} />
            <Text style={styles.widgetTitle}>Jobs & Internships</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => Alert.alert('Jobs Directory', 'Browse all corporate openings and internships.')}
          >
            <Text style={styles.seeAllText}>See All →</Text>
          </TouchableOpacity>
        </View>

        {/* Haldiram Job Card */}
        <View style={styles.jobCard}>
          <View style={styles.jobTopRow}>
            <Image
              source={require('../../../assets/images/university_logo.png')}
              style={styles.jobLogo}
              resizeMode="contain"
            />
            <View style={styles.jobDetailsCol}>
              <Text style={styles.jobTitle}>Internship to Haldiram</Text>
              <Text style={styles.jobDate}>📅 Friday, April 11, 2025</Text>
            </View>
          </View>

          <Text style={styles.jobDescription}>
            Internship for M.Sc. (PHM) students. Checking of food samples for quality.
          </Text>

          <View style={styles.jobBadgesRow}>
            <View style={styles.jobBadgePill}>
              <Ionicons name="time-outline" size={11} color="#059669" style={{ marginRight: 3 }} />
              <Text style={styles.jobBadgeText}>Full Time</Text>
            </View>
            <View style={[styles.jobBadgePill, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
              <Ionicons name="location-outline" size={11} color="#2563EB" style={{ marginRight: 3 }} />
              <Text style={[styles.jobBadgeText, { color: '#2563EB' }]}>Rudrapur</Text>
            </View>
            <View style={[styles.jobBadgePill, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
              <Ionicons name="cash-outline" size={11} color="#D97706" style={{ marginRight: 3 }} />
              <Text style={[styles.jobBadgeText, { color: '#B45309' }]}>Rs 25,000</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.moreDetailsBtn}
            activeOpacity={0.8}
            onPress={() =>
              Alert.alert(
                'Internship to Haldiram',
                'Location: Rudrapur, Uttarakhand\nStipend: Rs 25,000 / month\nPerk: Free Food\nEligibility: Completed M.Sc. (PHM)\nContact: alumni@uuhf.ac.in'
              )
            }
          >
            <Text style={styles.moreDetailsBtnText}>More Details ➔</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 3. ALUMNI POSTS */}
      {posts.map((post) => (
        <View key={post.id} style={styles.postCard}>
          <View style={styles.postHeader}>
            <Image source={{ uri: post.avatar }} style={styles.postAuthorAvatar} />
            <View style={styles.postAuthorCol}>
              <Text style={styles.postAuthorName}>{post.author}</Text>
              <Text style={styles.postTimeAgo}>{post.timeAgo}</Text>
            </View>
          </View>

          <Text style={styles.postText}>{post.content}</Text>

          {post.image ? (
            <Image source={post.image} style={styles.postImage} resizeMode="cover" />
          ) : null}

          {post.video ? (
            <View
              style={{
                marginTop: 8,
                borderRadius: 12,
                backgroundColor: '#0F172A',
                height: 160,
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: 'rgba(11, 59, 130, 0.85)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="play" size={20} color="#FFFFFF" style={{ marginLeft: 2 }} />
              </View>
              <Text
                style={{
                  position: 'absolute',
                  bottom: 8,
                  left: 10,
                  fontSize: 11,
                  color: '#FFFFFF',
                  fontWeight: '600',
                }}
              >
                {post.video.fileName || 'Video Attachment'}
              </Text>
            </View>
          ) : null}

          <View style={styles.postActionsFooter}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleToggleLike(post.id)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={post.isLiked ? 'thumbs-up' : 'thumbs-up-outline'}
                size={17}
                color={post.isLiked ? '#0B3B82' : '#64748B'}
              />
              <Text
                style={[
                  styles.actionBtnText,
                  post.isLiked && { color: '#0B3B82', fontWeight: '800' },
                ]}
              >
                {post.likes} Likes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.7}
              onPress={() => Alert.alert('Comments', 'No public comments yet on this post.')}
            >
              <Ionicons name="chatbubble-outline" size={16} color="#64748B" />
              <Text style={styles.actionBtnText}>{post.comments} Comments</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.7}
              onPress={() => Alert.alert('Share', 'Link copied to clipboard!')}
            >
              <Ionicons name="share-social-outline" size={16} color="#64748B" />
              <Text style={styles.actionBtnText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* 4. NOTICE BOARD WIDGET */}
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

        <TouchableOpacity
          style={styles.noticeItemCard}
          activeOpacity={0.8}
          onPress={() =>
            Alert.alert(
              'Alumni Networking',
              'Date: Mar 31, 2025\n\nAlumni networking Importance for strengthening institutional linkage across public & private agricultural sectors.'
            )
          }
        >
          <View style={styles.noticeGraphicBannerBlue}>
            <Ionicons name="git-network-outline" size={24} color="#FFFFFF" />
          </View>
          <View style={styles.noticeTextCol}>
            <Text style={styles.noticeDate}>Mar 31, 2025</Text>
            <Text style={styles.noticeTitle}>Alumni Networking</Text>
            <Text style={styles.noticeSubtitle} numberOfLines={1}>
              Alumni networking Importance
            </Text>
            <Text style={styles.noticeMoreDetails}>More Details</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.noticeItemCard, { marginTop: 10 }]}
          activeOpacity={0.8}
          onPress={() =>
            Alert.alert(
              'Alumni Meet Registration Deadline',
              'Date: Mar 31, 2025\n\nDeadline for alumni registration is on 2nd April, 2025. Please register via the portal.'
            )
          }
        >
          <Image
            source={require('../../../assets/images/campus_ranichauri.jpg')}
            style={styles.noticeThumbImg}
          />
          <View style={styles.noticeTextCol}>
            <Text style={styles.noticeDate}>Mar 31, 2025</Text>
            <Text style={styles.noticeTitle}>Alumni Meet Registration Deadline</Text>
            <Text style={styles.noticeSubtitle} numberOfLines={1}>
              Deadline for alumni registration is on 2nd April, 2025
            </Text>
            <Text style={styles.noticeMoreDetails}>More Details</Text>
          </View>
        </TouchableOpacity>
      </View>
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
  cardHeaderTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 10,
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
  jobCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
    marginBottom: 10,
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
  noticeThumbImg: {
    width: 52,
    height: 52,
    borderRadius: 6,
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
});
