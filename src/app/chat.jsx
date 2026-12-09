import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Modal,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import ContactCardModal from '../components/common/ContactCardModal';
import { chatApi, isUserOnline, formatLastSeen } from '../services/api/chatApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Format bytes to readable KB / MB
 */
function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Map backend chat message item to UI message object
 */
function mapBackendMessageToUi(m) {
  const hasMedia = Array.isArray(m.media) && m.media.length > 0;
  const firstMedia = hasMedia ? m.media[0] : null;

  let type = 'text';
  let mediaUri = null;
  let fileName = null;
  let fileSize = null;

  if (firstMedia) {
    mediaUri = firstMedia.url;
    fileName = firstMedia.name;
    fileSize = formatFileSize(firstMedia.size);
    const ext = (firstMedia.extension || '').toLowerCase();
    const mime = (firstMedia.file_type || '').toLowerCase();

    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext) || mime.startsWith('image/')) {
      type = 'image';
    } else if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext) || mime.startsWith('video/')) {
      type = 'video';
    } else {
      type = 'document';
    }
  }

  const d = m.created_at ? new Date(m.created_at) : new Date();
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return {
    id: String(m.id),
    senderId: String(m.sender_id),
    type,
    text: m.message,
    mediaUri,
    fileName,
    fileSize,
    time,
    isMe: Boolean(m.is_me),
  };
}

/**
 * One-to-One University Chat & Media Sharing System
 * Real-time messaging connected to live Laravel ChatService & ChatApiController.
 */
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

export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const flatListRef = useRef(null);

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const receiverId = params.receiverId || params.id || '1';

  // Selected contact identity
  const [selectedContact, setSelectedContact] = useState({
    id: String(params.id || receiverId),
    receiverId: String(receiverId),
    name: params.name || 'Alumni Member',
    role: params.role || 'Alumni Member',
    college: params.college || 'VCSG UUHF',
    status: params.status || 'Offline',
    lastSeenText: params.lastSeenText || (params.status === 'Online' ? 'Online' : 'Offline'),
    avatar: (params.avatar && typeof params.avatar === 'string' && params.avatar.startsWith('http')) ? params.avatar : null,
    email: '',
    phone: '',
  });

  // Conversations list & active messages
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [contacts, setContacts] = useState([]);

  const [inputMessage, setInputMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [contactsModalVisible, setContactsModalVisible] = useState(false);
  const [attachModalVisible, setAttachModalVisible] = useState(false);
  const [imagePreviewUri, setImagePreviewUri] = useState(null);
  const [isPickingMedia, setIsPickingMedia] = useState(false);

  const [contactCard, setContactCard] = useState({
    visible: false,
    type: 'call',
    name: '',
    value: '',
  });

  // Fetch messages from backend for current user
  const fetchMessages = useCallback(async (showLoading = false) => {
    if (!receiverId) return;
    if (showLoading) setLoading(true);

    try {
      const res = await chatApi.getMessages(receiverId);
      const data = res?.data;

      if (data) {
        if (Array.isArray(data.messages)) {
          const mapped = data.messages.map(mapBackendMessageToUi);
          setMessages(mapped);
        }

        if (data.contact) {
          const contactOnline = isUserOnline(data.contact.last_seen);
          setSelectedContact((prev) => ({
            ...prev,
            id: String(data.contact.id),
            receiverId: String(data.contact.id),
            name: data.contact.name || prev.name,
            avatar: data.contact.avatar || prev.avatar,
            role: data.contact.role || prev.role,
            college: data.contact.college || prev.college,
            email: data.contact.email || '',
            status: contactOnline ? 'Online' : 'Offline',
            lastSeenText: formatLastSeen(data.contact.last_seen),
          }));
        }
      }
    } catch (err) {
      console.warn('Failed to fetch chat messages:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [receiverId]);

  // Fetch all contacts for contacts modal
  const fetchContactsList = useCallback(async () => {
    try {
      const res = await chatApi.getConversations();
      const list = res?.data || [];
      if (Array.isArray(list)) {
        setContacts(list);
      }
    } catch (err) {
      console.warn('Failed to load contacts for modal:', err);
    }
  }, []);

  // Initial load on mount and when receiverId changes
  useEffect(() => {
    fetchMessages(true);
    fetchContactsList();

    // Background live polling every 4 seconds
    const interval = setInterval(() => {
      fetchMessages(false);
    }, 4000);

    return () => clearInterval(interval);
  }, [fetchMessages, fetchContactsList]);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [messages.length]);

  const handleSendMessage = async () => {
    const trimmed = inputMessage.trim();
    if (!trimmed || sending) return;

    setInputMessage('');
    setSending(true);

    // Optimistic message append
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
      id: tempId,
      senderId: 'me',
      type: 'text',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const res = await chatApi.sendMessage({
        receiver_id: Number(receiverId),
        message: trimmed,
      });

      if (res?.data && res.data.id) {
        const serverMsg = mapBackendMessageToUi(res.data);
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? serverMsg : m))
        );
      }
    } catch (err) {
      console.warn('Failed to send text message:', err);
      // Remove optimistic message if failed
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      Alert.alert('Send Failed', 'Could not send message. Please check your connection.');
    } finally {
      setSending(false);
    }
  };

  // Helper to send FormData file attachment
  const sendMediaFile = async (fileObj, caption = '', type = 'image') => {
    setSending(true);
    setIsPickingMedia(true);

    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
      id: tempId,
      senderId: 'me',
      type,
      mediaUri: fileObj.uri,
      fileName: fileObj.name || (type === 'image' ? 'Photo.jpg' : 'Document.pdf'),
      fileSize: formatFileSize(fileObj.size),
      text: caption,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const formData = new FormData();
      formData.append('receiver_id', String(receiverId));
      if (caption) {
        formData.append('message', caption);
      }
      formData.append('file[0]', {
        uri: fileObj.uri,
        name: fileObj.name || (type === 'image' ? 'photo.jpg' : 'attachment.pdf'),
        type: fileObj.type || (type === 'image' ? 'image/jpeg' : 'application/octet-stream'),
      });

      const res = await chatApi.sendMessage(formData);

      if (res?.data && res.data.id) {
        const serverMsg = mapBackendMessageToUi(res.data);
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? serverMsg : m))
        );
      }
    } catch (err) {
      console.warn('Failed to send media file:', err);
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      Alert.alert('Upload Failed', 'Could not upload attachment. Please try again.');
    } finally {
      setSending(false);
      setIsPickingMedia(false);
      setInputMessage('');
    }
  };

  const handlePickImage = async () => {
    try {
      setAttachModalVisible(false);
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Gallery permission is needed to select and share photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const caption = inputMessage.trim();
        await sendMediaFile(
          {
            uri: asset.uri,
            name: asset.fileName || 'Photo.jpg',
            type: asset.mimeType || 'image/jpeg',
            size: asset.fileSize,
          },
          caption,
          'image'
        );
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access gallery: ' + (err.message || ''));
    }
  };

  const handlePickVideo = async () => {
    try {
      setAttachModalVisible(false);
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Gallery permission is needed to select and share videos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const caption = inputMessage.trim();
        await sendMediaFile(
          {
            uri: asset.uri,
            name: asset.fileName || 'Video.mp4',
            type: asset.mimeType || 'video/mp4',
            size: asset.fileSize,
          },
          caption,
          'video'
        );
      }
    } catch (err) {
      Alert.alert('Video Error', 'Could not access video: ' + (err.message || ''));
    }
  };

  const handleCaptureCamera = async () => {
    try {
      setAttachModalVisible(false);
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Camera Permission', 'Camera access is required to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const caption = inputMessage.trim();
        await sendMediaFile(
          {
            uri: asset.uri,
            name: asset.fileName || 'Camera_Photo.jpg',
            type: asset.mimeType || 'image/jpeg',
            size: asset.fileSize,
          },
          caption,
          'image'
        );
      }
    } catch (err) {
      Alert.alert('Camera Error', 'Could not open camera: ' + (err.message || ''));
    }
  };

  const handlePickDocument = async () => {
    try {
      setAttachModalVisible(false);
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const doc = result.assets[0];
        const caption = inputMessage.trim();
        await sendMediaFile(
          {
            uri: doc.uri,
            name: doc.name || 'Document.pdf',
            type: doc.mimeType || 'application/octet-stream',
            size: doc.size,
          },
          caption,
          'document'
        );
      }
    } catch (err) {
      Alert.alert('File Manager Error', 'Could not select document: ' + (err.message || ''));
    }
  };

  // Switch active contact from modal
  const handleSelectContact = (contact) => {
    const contactOnline = isUserOnline(contact.last_seen);
    const lastSeenText = formatLastSeen(contact.last_seen);
    setSelectedContact({
      id: String(contact.id),
      receiverId: String(contact.receiver_id || contact.id),
      name: contact.name,
      role: contact.role || 'Alumni Member',
      college: contact.college || 'VCSG UUHF',
      status: contactOnline ? 'Online' : 'Offline',
      lastSeenText,
      avatar: contact.avatar,
      email: contact.email || '',
      phone: '',
    });
    setContactsModalVisible(false);

    router.replace({
      pathname: '/chat',
      params: {
        id: String(contact.id),
        receiverId: String(contact.receiver_id || contact.id),
        name: contact.name,
        avatar: contact.avatar,
        role: contact.role,
        college: contact.college,
        status: contactOnline ? 'Online' : 'Offline',
        lastSeenText,
      },
    });
  };

  const filteredContacts = contacts.filter((c) =>
    (c.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent />

      
      <View style={[styles.header, { paddingTop: topInset + 10 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/messages');
            }
          }}
          hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#071D3F" />
        </TouchableOpacity>

        
        <TouchableOpacity
          style={styles.headerUserRow}
          onPress={() => setContactsModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.avatarWrapper}>
            {selectedContact.avatar ? (
              <Image
                source={{ uri: selectedContact.avatar }}
                style={styles.headerAvatar}
              />
            ) : (
              <View style={[styles.headerAvatar, { backgroundColor: getAvatarColor(selectedContact.name), alignItems: 'center', justifyContent: 'center' }]}>
                <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>{getInitials(selectedContact.name)}</Text>
              </View>
            )}
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    selectedContact.status === 'Online' ? '#22C55E' : '#94A3B8',
                },
              ]}
            />
          </View>

          <View style={styles.headerTitleCol}>
            <Text style={styles.headerName} numberOfLines={1}>
              {selectedContact.name}
            </Text>
            <Text style={styles.headerStatusText}>
              {selectedContact.status === 'Online'
                ? 'Online'
                : (selectedContact.lastSeenText || 'Offline')}
            </Text>
          </View>
        </TouchableOpacity>

        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() =>
              setContactCard({
                visible: true,
                type: 'call',
                name: selectedContact.name,
                value: '+91-1348-226070',
              })
            }
            activeOpacity={0.7}
          >
            <Ionicons name="call-outline" size={20} color="#0B3B82" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() =>
              setContactCard({
                visible: true,
                type: 'mail',
                name: selectedContact.name,
                value: selectedContact.email || 'alumni@uuhf.ac.in',
              })
            }
            activeOpacity={0.7}
          >
            <Ionicons name="mail-outline" size={20} color="#0B3B82" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => setContactsModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="people-outline" size={21} color="#0B3B82" />
          </TouchableOpacity>
        </View>
      </View>

      
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0B3B82" />
            <Text style={styles.loadingText}>Loading conversation...</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={styles.encryptionNotice}>
                <Ionicons name="lock-closed" size={13} color="#64748B" style={{ marginRight: 4 }} />
                <Text style={styles.encryptionNoticeText}>
                  End-to-end encrypted under VCSG UUHF alumni network
                </Text>
              </View>
            }
            ListEmptyComponent={
              <View style={styles.emptyChatState}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons name="chatbubbles-outline" size={42} color="#0B3B82" />
                </View>
                <Text style={styles.emptyChatTitle}>No messages yet</Text>
                <Text style={styles.emptyChatSubtitle}>
                  Send a message or share photos, videos, and documents to start the conversation with {selectedContact.name}.
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const isMe = item.isMe;

              return (
                <View
                  style={[
                    styles.messageBubbleWrapper,
                    isMe ? styles.myBubbleWrapper : styles.theirBubbleWrapper,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      isMe ? styles.myBubble : styles.theirBubble,
                    ]}
                  >
                    
                    {item.type === 'image' && item.mediaUri && (
                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => setImagePreviewUri(item.mediaUri)}
                        style={styles.mediaImageContainer}
                      >
                        <Image
                          source={{ uri: item.mediaUri }}
                          style={styles.messageImage}
                          resizeMode="cover"
                        />
                        <View style={styles.imageOverlayBadge}>
                          <Ionicons name="expand-outline" size={14} color="#FFFFFF" />
                        </View>
                      </TouchableOpacity>
                    )}

                    
                    {item.type === 'video' && item.mediaUri && (
                      <View style={styles.mediaVideoContainer}>
                        <View style={styles.videoPlaceholder}>
                          <Ionicons name="play-circle" size={44} color="#FFFFFF" />
                          <Text style={styles.videoDurationText}>Video</Text>
                        </View>
                        <View style={styles.videoInfoRow}>
                          <Text
                            style={[
                              styles.mediaFileName,
                              isMe ? styles.myFileName : styles.theirFileName,
                            ]}
                            numberOfLines={1}
                          >
                            {item.fileName || 'Video attachment'}
                          </Text>
                          {item.fileSize ? (
                            <Text style={styles.mediaFileSize}>{item.fileSize}</Text>
                          ) : null}
                        </View>
                      </View>
                    )}

                    
                    {item.type === 'document' && (
                      <View
                        style={[
                          styles.documentCard,
                          isMe ? styles.myDocCard : styles.theirDocCard,
                        ]}
                      >
                        <View style={styles.docIconCircle}>
                          <Ionicons name="document-text" size={24} color="#0B3B82" />
                        </View>
                        <View style={styles.docDetailsCol}>
                          <Text
                            style={[
                              styles.docFileName,
                              isMe ? styles.myFileName : styles.theirFileName,
                            ]}
                            numberOfLines={1}
                          >
                            {item.fileName || 'Document'}
                          </Text>
                          <Text style={styles.docFileSizeText}>
                            {item.fileSize || 'Document'}
                          </Text>
                        </View>
                      </View>
                    )}

                    
                    {Boolean(item.text) && (
                      <Text
                        style={[
                          styles.messageText,
                          isMe ? styles.myMessageText : styles.theirMessageText,
                          item.type && item.type !== 'text' && { marginTop: 6 },
                        ]}
                      >
                        {item.text}
                      </Text>
                    )}

                    
                    <View style={styles.bubbleFooter}>
                      <Text
                        style={[
                          styles.messageTimeText,
                          isMe ? styles.myTimeText : styles.theirTimeText,
                        ]}
                      >
                        {item.time}
                      </Text>
                      {isMe && (
                        <Ionicons
                          name="checkmark-done"
                          size={15}
                          color="#93C5FD"
                          style={{ marginLeft: 4 }}
                        />
                      )}
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}

        
        {isPickingMedia && (
          <View style={styles.pickingMediaBar}>
            <ActivityIndicator size="small" color="#0B3B82" />
            <Text style={styles.pickingMediaText}>Uploading attachment...</Text>
          </View>
        )}

        
        <View style={[styles.bottomInputBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          <TouchableOpacity
            style={styles.attachBtn}
            onPress={() => setAttachModalVisible(true)}
            activeOpacity={0.7}
            disabled={sending}
          >
            <Ionicons name="add-circle" size={30} color="#0B3B82" />
          </TouchableOpacity>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              placeholder="Type message or attach media..."
              placeholderTextColor="#94A3B8"
              value={inputMessage}
              onChangeText={setInputMessage}
              multiline
              maxLength={1000}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.sendBtn,
              !inputMessage.trim() && !sending && styles.sendBtnDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={!inputMessage.trim() || sending}
            activeOpacity={0.8}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="send" size={17} color="#FFFFFF" style={{ marginLeft: 2 }} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      
      <Modal
        visible={Boolean(imagePreviewUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setImagePreviewUri(null)}
      >
        <SafeAreaView style={styles.imageViewerContainer}>
          <StatusBar barStyle="light-content" backgroundColor="#000000" />
          <View style={styles.imageViewerHeader}>
            <TouchableOpacity
              style={styles.imageViewerCloseBtn}
              onPress={() => setImagePreviewUri(null)}
            >
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          {Boolean(imagePreviewUri) && (
            <Image
              source={{ uri: imagePreviewUri }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          )}
        </SafeAreaView>
      </Modal>

      
      <Modal
        visible={attachModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAttachModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setAttachModalVisible(false)}
        >
          <View style={styles.attachSheet}>
            <View style={styles.attachSheetHandle} />
            <Text style={styles.attachSheetTitle}>Share with Alumni Network</Text>

            <View style={styles.attachGrid}>
              <TouchableOpacity
                style={styles.attachGridItem}
                onPress={handlePickImage}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="images" size={26} color="#0B3B82" />
                </View>
                <Text style={styles.attachGridLabel}>Photos</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachGridItem}
                onPress={handleCaptureCamera}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#ECFDF5' }]}>
                  <Ionicons name="camera" size={26} color="#059669" />
                </View>
                <Text style={styles.attachGridLabel}>Camera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachGridItem}
                onPress={handlePickVideo}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="videocam" size={26} color="#D97706" />
                </View>
                <Text style={styles.attachGridLabel}>Video</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachGridItem}
                onPress={handlePickDocument}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#F3E8FF' }]}>
                  <Ionicons name="document-text" size={26} color="#7C3AED" />
                </View>
                <Text style={styles.attachGridLabel}>Documents</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      
      <Modal
        visible={contactsModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setContactsModalVisible(false)}
      >
        <View style={styles.contactsModalContainer}>
          <View style={styles.contactsModalHeader}>
            <View>
              <Text style={styles.contactsModalTitle}>Select Conversation</Text>
              <Text style={styles.contactsModalSub}>
                {contacts.length} University Members
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeModalBtn}
              onPress={() => setContactsModalVisible(false)}
            >
              <Ionicons name="close" size={20} color="#0F172A" />
            </TouchableOpacity>
          </View>

          
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color="#64748B" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search People"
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

          
          <FlatList
            data={filteredContacts}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.contactsList}
            renderItem={({ item }) => {
              const isSelected = String(item.id) === String(selectedContact.id);
              return (
                <TouchableOpacity
                  style={[
                    styles.contactItemCard,
                    isSelected && styles.contactItemCardActive,
                  ]}
                  onPress={() => handleSelectContact(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.contactAvatarWrap}>
                    {item.avatar ? (
                      <Image source={{ uri: item.avatar }} style={styles.contactAvatar} />
                    ) : (
                      <View style={[styles.contactAvatar, { backgroundColor: getAvatarColor(item.name), alignItems: 'center', justifyContent: 'center' }]}>
                        <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>{getInitials(item.name)}</Text>
                      </View>
                    )}
                    <View
                      style={[
                        styles.contactStatusDot,
                        {
                          backgroundColor:
                            isUserOnline(item.last_seen) ? '#22C55E' : '#94A3B8',
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.contactInfoCol}>
                    <View style={styles.contactNameRow}>
                      <Text
                        style={[
                          styles.contactItemName,
                          isSelected && styles.contactItemNameActive,
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                    </View>

                    <Text style={styles.contactItemRole} numberOfLines={1}>
                      {item.role || 'Alumni Member'}
                    </Text>

                    {Boolean(item.last_message) && (
                      <Text style={styles.contactLastMsg} numberOfLines={1}>
                        {item.last_message}
                      </Text>
                    )}
                  </View>

                  {item.unread > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadBadgeText}>{item.unread}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </Modal>

      
      <ContactCardModal
        visible={contactCard.visible}
        type={contactCard.type}
        name={contactCard.name}
        value={contactCard.value}
        onClose={() => setContactCard((prev) => ({ ...prev, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  backBtn: {
    padding: 6,
    marginRight: 6,
  },
  headerUserRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 10,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  headerTitleCol: {
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#071D3F',
  },
  headerStatusText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 50,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: '#64748B',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
  },
  encryptionNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignSelf: 'center',
    marginBottom: 16,
  },
  encryptionNoticeText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  emptyChatState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyChatTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#071D3F',
    marginBottom: 6,
  },
  emptyChatSubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },
  messageBubbleWrapper: {
    marginBottom: 10,
    flexDirection: 'row',
  },
  myBubbleWrapper: {
    justifyContent: 'flex-end',
  },
  theirBubbleWrapper: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: SCREEN_WIDTH * 0.78,
    borderRadius: 16,
    padding: 10,
    paddingHorizontal: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  myBubble: {
    backgroundColor: '#0B3B82',
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#FFFFFF',
  },
  theirMessageText: {
    color: '#0F172A',
  },
  bubbleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  messageTimeText: {
    fontSize: 10,
    fontWeight: '500',
  },
  myTimeText: {
    color: '#93C5FD',
  },
  theirTimeText: {
    color: '#94A3B8',
  },
  mediaImageContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 4,
  },
  messageImage: {
    width: SCREEN_WIDTH * 0.65,
    height: 180,
    borderRadius: 10,
  },
  imageOverlayBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderRadius: 12,
    padding: 4,
  },
  mediaVideoContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 4,
  },
  videoPlaceholder: {
    width: SCREEN_WIDTH * 0.65,
    height: 140,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoDurationText: {
    color: '#FFFFFF',
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
  videoInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  mediaFileName: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  mediaFileSize: {
    fontSize: 10,
    color: '#94A3B8',
    marginLeft: 6,
  },
  myFileName: {
    color: '#FFFFFF',
  },
  theirFileName: {
    color: '#0F172A',
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
    marginBottom: 4,
  },
  myDocCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  theirDocCard: {
    backgroundColor: '#F1F5F9',
  },
  docIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  docDetailsCol: {
    flex: 1,
  },
  docFileName: {
    fontSize: 12,
    fontWeight: '700',
  },
  docFileSizeText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  pickingMediaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 6,
    gap: 8,
  },
  pickingMediaText: {
    fontSize: 12,
    color: '#0B3B82',
    fontWeight: '600',
  },
  bottomInputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 8,
  },
  attachBtn: {
    padding: 2,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 14,
    color: '#0F172A',
    padding: 0,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  imageViewerContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
  },
  imageViewerHeader: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
  },
  imageViewerCloseBtn: {
    padding: 8,
  },
  fullScreenImage: {
    width: SCREEN_WIDTH,
    height: '80%',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  attachSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
  },
  attachSheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  attachSheetTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 18,
    textAlign: 'center',
  },
  attachGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  attachGridItem: {
    alignItems: 'center',
  },
  attachIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  attachGridLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  contactsModalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
  },
  contactsModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  contactsModalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#071D3F',
  },
  contactsModalSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  closeModalBtn: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    padding: 0,
  },
  contactsList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  contactItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  contactItemCardActive: {
    backgroundColor: '#F8FAFC',
  },
  contactAvatarWrap: {
    position: 'relative',
    marginRight: 12,
  },
  contactAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E2E8F0',
  },
  contactStatusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  contactInfoCol: {
    flex: 1,
  },
  contactNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contactItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  contactItemNameActive: {
    color: '#0B3B82',
  },
  contactItemRole: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  contactLastMsg: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  unreadBadge: {
    backgroundColor: '#0B3B82',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
