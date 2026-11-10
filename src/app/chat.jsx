import React, { useState, useRef, useEffect } from 'react';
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
import { CHAT_CONTACTS, INITIAL_MESSAGES } from '../constants/chatData';
import ContactCardModal from '../components/common/ContactCardModal';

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
 * One-to-One University Chat & Media Sharing System
 * Real-time messaging with Gallery photos, videos, and File Manager documents.
 * Completely clean without default fake pre-written chats.
 */
export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const flatListRef = useRef(null);

  // Top spacing calculation ensuring status bar clock & icons do not overlap header
  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  // Contacts list
  const [contacts, setContacts] = useState(CHAT_CONTACTS);
  const [selectedContact, setSelectedContact] = useState(() => {
    if (params.receiverId || params.id || params.name) {
      const found = CHAT_CONTACTS.find(
        (c) =>
          c.receiverId === params.receiverId ||
          c.id === params.id ||
          (params.name && c.name.toLowerCase() === String(params.name).toLowerCase())
      );
      if (found) return found;

      return {
        id: `param-${params.id || params.receiverId || 'user'}`,
        receiverId: params.receiverId || '86',
        name: params.name || 'Alumni Member',
        role: 'Alumni Member',
        status: 'Offline',
        avatar:
          params.avatar ||
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        lastMessage: '',
        lastTime: '',
        unreadCount: 0,
      };
    }
    return CHAT_CONTACTS[0];
  });

  // Messages per conversation thread (clean initial state, no default messages)
  const [conversations, setConversations] = useState(INITIAL_MESSAGES);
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

  // Active messages list for selected contact
  const activeMessages = conversations[selectedContact.id] || [];

  // Scroll to bottom on message update
  useEffect(() => {
    if (activeMessages.length > 0) {
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [activeMessages.length, selectedContact.id]);

  // Append new message helper
  const addMessageToCurrentChat = (messagePayload) => {
    setConversations((prev) => {
      const currentList = prev[selectedContact.id] || [];
      return {
        ...prev,
        [selectedContact.id]: [...currentList, messagePayload],
      };
    });

    // Update lastMessage preview in contact list
    setContacts((prevContacts) =>
      prevContacts.map((c) =>
        c.id === selectedContact.id
          ? {
              ...c,
              lastMessage:
                messagePayload.type === 'image'
                  ? '📷 Photo'
                  : messagePayload.type === 'video'
                  ? '🎥 Video'
                  : messagePayload.type === 'document'
                  ? `📄 ${messagePayload.fileName}`
                  : messagePayload.text,
              lastTime: messagePayload.time,
            }
          : c
      )
    );
  };

  // 1. Send Text Message
  const handleSendMessage = () => {
    const trimmed = inputMessage.trim();
    if (!trimmed) return;

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId: 'me',
      senderName: 'Administrator',
      type: 'text',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
    };

    addMessageToCurrentChat(newMsg);
    setInputMessage('');
  };

  // 2. Pick Photos from Gallery
  const handlePickImage = async () => {
    try {
      setAttachModalVisible(false);
      setIsPickingMedia(true);

      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Gallery permission is needed to select and share photos.'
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
        const caption = inputMessage.trim();

        const imageMsg = {
          id: `media-${Date.now()}`,
          senderId: 'me',
          senderName: 'Administrator',
          type: 'image',
          mediaUri: asset.uri,
          fileName: asset.fileName || 'Photo.jpg',
          fileSize: formatFileSize(asset.fileSize),
          text: caption,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isMe: true,
        };

        addMessageToCurrentChat(imageMsg);
        setInputMessage('');
      }
    } catch (err) {
      setIsPickingMedia(false);
      Alert.alert('Gallery Error', 'Could not access gallery: ' + (err.message || ''));
    }
  };

  // 3. Pick Videos from Gallery
  const handlePickVideo = async () => {
    try {
      setAttachModalVisible(false);
      setIsPickingMedia(true);

      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Gallery permission is needed to select and share videos.'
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
        const caption = inputMessage.trim();

        const videoMsg = {
          id: `video-${Date.now()}`,
          senderId: 'me',
          senderName: 'Administrator',
          type: 'video',
          mediaUri: asset.uri,
          fileName: asset.fileName || 'Video.mp4',
          fileSize: formatFileSize(asset.fileSize),
          duration: asset.duration ? `${Math.round(asset.duration)}s` : '',
          text: caption,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isMe: true,
        };

        addMessageToCurrentChat(videoMsg);
        setInputMessage('');
      }
    } catch (err) {
      setIsPickingMedia(false);
      Alert.alert('Video Error', 'Could not access video: ' + (err.message || ''));
    }
  };

  // 4. Take Photo from Camera
  const handleCaptureCamera = async () => {
    try {
      setAttachModalVisible(false);
      setIsPickingMedia(true);

      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          'Camera Permission',
          'Camera access is required to take photos.'
        );
        setIsPickingMedia(false);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });

      setIsPickingMedia(false);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const photoMsg = {
          id: `camera-${Date.now()}`,
          senderId: 'me',
          senderName: 'Administrator',
          type: 'image',
          mediaUri: asset.uri,
          fileName: asset.fileName || 'Camera_Capture.jpg',
          fileSize: formatFileSize(asset.fileSize),
          text: inputMessage.trim(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isMe: true,
        };

        addMessageToCurrentChat(photoMsg);
        setInputMessage('');
      }
    } catch (err) {
      setIsPickingMedia(false);
      Alert.alert('Camera Error', 'Could not open camera: ' + (err.message || ''));
    }
  };

  // 5. Pick Documents from File Manager
  const handlePickDocument = async () => {
    try {
      setAttachModalVisible(false);
      setIsPickingMedia(true);

      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      setIsPickingMedia(false);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const doc = result.assets[0];
        const caption = inputMessage.trim();

        const docMsg = {
          id: `doc-${Date.now()}`,
          senderId: 'me',
          senderName: 'Administrator',
          type: 'document',
          mediaUri: doc.uri,
          fileName: doc.name || 'University_Document.pdf',
          fileSize: formatFileSize(doc.size),
          mimeType: doc.mimeType || 'application/octet-stream',
          text: caption,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isMe: true,
        };

        addMessageToCurrentChat(docMsg);
        setInputMessage('');
      }
    } catch (err) {
      setIsPickingMedia(false);
      Alert.alert('File Manager Error', 'Could not select document: ' + (err.message || ''));
    }
  };

  // Switch active contact
  const handleSelectContact = (contact) => {
    setSelectedContact(contact);
    setContactsModalVisible(false);
  };

  // Filter contacts by search query
  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent />

      {/* TOP HEADER (WhatsApp/VCSG Academic Style with Safe Top Inset) */}
      <View style={[styles.header, { paddingTop: topInset + 10 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#071D3F" />
        </TouchableOpacity>

        {/* User Identity Info */}
        <TouchableOpacity
          style={styles.headerUserRow}
          onPress={() => setContactsModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.avatarWrapper}>
            <Image
              source={{ uri: selectedContact.avatar }}
              style={styles.headerAvatar}
            />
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
              {selectedContact.status === 'Online' ? 'Online' : 'Offline'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Right Header Action Icons */}
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() =>
              setContactCard({
                visible: true,
                type: 'call',
                name: selectedContact.name,
                value: '+916398685502',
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
                value: 'uniyalabhi39@gmail.com',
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

      {/* CONVERSATION MESSAGES AREA */}
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={activeMessages}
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
                  {/* A. IMAGE MESSAGE */}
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

                  {/* B. VIDEO MESSAGE */}
                  {item.type === 'video' && item.mediaUri && (
                    <View style={styles.mediaVideoContainer}>
                      <View style={styles.videoPlaceholder}>
                        <Ionicons name="play-circle" size={44} color="#FFFFFF" />
                        <Text style={styles.videoDurationText}>
                          {item.duration || 'Video'}
                        </Text>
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

                  {/* C. DOCUMENT MESSAGE */}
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
                          {item.fileName}
                        </Text>
                        <Text style={styles.docFileSizeText}>
                          {item.fileSize || 'Document'}
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* D. TEXT MESSAGE (OR CAPTION) */}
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

                  {/* FOOTER: TIME & STATUS CHECKS */}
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

        {/* LOADING INDICATOR DURING MEDIA SELECTION */}
        {isPickingMedia && (
          <View style={styles.pickingMediaBar}>
            <ActivityIndicator size="small" color="#0B3B82" />
            <Text style={styles.pickingMediaText}>Processing attachment...</Text>
          </View>
        )}

        {/* BOTTOM COMPOSER (Matching Screenshot 3) */}
        <View style={[styles.composerBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TouchableOpacity
            style={styles.attachmentBtn}
            onPress={() => setAttachModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="attach" size={24} color="#64748B" />
          </TouchableOpacity>

          <TextInput
            style={styles.inputField}
            placeholder="Type your message here..."
            placeholderTextColor="#94A3B8"
            value={inputMessage}
            onChangeText={setInputMessage}
            multiline
            maxLength={1000}
          />

          <TouchableOpacity
            style={[
              styles.sendBtn,
              !inputMessage.trim() && styles.sendBtnDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={!inputMessage.trim()}
            activeOpacity={0.8}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* ========================================================
          ATTACHMENT PICKER MODAL (Gallery, Video, Document, Camera)
          ======================================================== */}
      <Modal
        visible={attachModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAttachModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.attachBackdrop}
          activeOpacity={1}
          onPress={() => setAttachModalVisible(false)}
        >
          <View style={styles.attachSheetCard}>
            <View style={styles.sheetHandle} />
            <Text style={styles.attachSheetTitle}>Share Attachment</Text>

            <View style={styles.attachOptionsGrid}>
              {/* 1. Gallery Photos */}
              <TouchableOpacity
                style={styles.attachOptionItem}
                onPress={handlePickImage}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#DCFCE7' }]}>
                  <Ionicons name="images" size={24} color="#16A34A" />
                </View>
                <Text style={styles.attachOptionLabel}>Photo Gallery</Text>
              </TouchableOpacity>

              {/* 2. Gallery Videos */}
              <TouchableOpacity
                style={styles.attachOptionItem}
                onPress={handlePickVideo}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="videocam" size={24} color="#2563EB" />
                </View>
                <Text style={styles.attachOptionLabel}>Video</Text>
              </TouchableOpacity>

              {/* 3. Document / File Manager */}
              <TouchableOpacity
                style={styles.attachOptionItem}
                onPress={handlePickDocument}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="document-text" size={24} color="#D97706" />
                </View>
                <Text style={styles.attachOptionLabel}>Document</Text>
              </TouchableOpacity>

              {/* 4. Camera */}
              <TouchableOpacity
                style={styles.attachOptionItem}
                onPress={handleCaptureCamera}
                activeOpacity={0.7}
              >
                <View style={[styles.attachIconWrap, { backgroundColor: '#F3E8FF' }]}>
                  <Ionicons name="camera" size={24} color="#9333EA" />
                </View>
                <Text style={styles.attachOptionLabel}>Camera</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* FULLSCREEN IMAGE PREVIEW MODAL */}
      {imagePreviewUri && (
        <Modal
          visible={Boolean(imagePreviewUri)}
          transparent
          animationType="fade"
          onRequestClose={() => setImagePreviewUri(null)}
        >
          <View style={styles.previewBackdrop}>
            <TouchableOpacity
              style={styles.previewCloseBtn}
              onPress={() => setImagePreviewUri(null)}
            >
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </TouchableOpacity>
            <Image
              source={{ uri: imagePreviewUri }}
              style={styles.previewFullScreenImage}
              resizeMode="contain"
            />
          </View>
        </Modal>
      )}

      {/* CONTACTS LIST SHEET / MODAL (Matching Screenshot 3 Left Sidebar) */}
      <Modal
        visible={contactsModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setContactsModalVisible(false)}
      >
        <View style={[styles.contactsModalContainer, { paddingTop: topInset + 10 }]}>
          <View style={styles.contactsHeaderRow}>
            <View>
              <Text style={styles.contactsModalTitle}>Chat</Text>
              <Text style={styles.contactsModalSubtitle}>
                VCSG Alumni & Faculty Directory
              </Text>
            </View>
            <TouchableOpacity
              style={styles.modalCloseCircle}
              onPress={() => setContactsModalVisible(false)}
            >
              <Ionicons name="close" size={20} color="#0F172A" />
            </TouchableOpacity>
          </View>

          {/* Search People Input */}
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

          {/* Contacts List */}
          <FlatList
            data={filteredContacts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.contactsList}
            renderItem={({ item }) => {
              const isSelected = item.id === selectedContact.id;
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
                    <Image source={{ uri: item.avatar }} style={styles.contactAvatar} />
                    <View
                      style={[
                        styles.contactStatusDot,
                        {
                          backgroundColor:
                            item.status === 'Online' ? '#22C55E' : '#94A3B8',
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
                      {Boolean(item.lastTime) && (
                        <Text style={styles.contactItemTime}>{item.lastTime}</Text>
                      )}
                    </View>

                    <Text style={styles.contactItemRole} numberOfLines={1}>
                      {item.role} • {item.college}
                    </Text>

                    {Boolean(item.lastMessage) && (
                      <Text style={styles.contactLastMsg} numberOfLines={1}>
                        {item.lastMessage}
                      </Text>
                    )}
                  </View>

                  {item.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadBadgeText}>{item.unreadCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </Modal>

      {/* CALL / MAIL MODAL POPUP (Matching Screenshots 1 & 2) */}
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
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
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
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  encryptionNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2F6',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginBottom: 16,
    alignSelf: 'center',
    maxWidth: '90%',
  },
  encryptionNoticeText: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
  },
  emptyChatState: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 70,
  },
  emptyIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyChatTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E293B',
  },
  emptyChatSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 36,
    lineHeight: 18,
  },
  messageBubbleWrapper: {
    marginVertical: 5,
    flexDirection: 'row',
  },
  myBubbleWrapper: {
    justifyContent: 'flex-end',
  },
  theirBubbleWrapper: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '82%',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 16,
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
    fontSize: 14.5,
    lineHeight: 20,
    paddingHorizontal: 4,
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
    paddingHorizontal: 4,
  },
  messageTimeText: {
    fontSize: 10.5,
  },
  myTimeText: {
    color: '#BFDBFE',
  },
  theirTimeText: {
    color: '#94A3B8',
  },

  // MEDIA ATTACHMENT BUBBLE STYLES
  mediaImageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 4,
  },
  messageImage: {
    width: Math.min(SCREEN_WIDTH * 0.68, 260),
    height: 180,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
  },
  imageOverlayBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    padding: 5,
    borderRadius: 6,
  },
  mediaVideoContainer: {
    width: Math.min(SCREEN_WIDTH * 0.68, 260),
    borderRadius: 12,
    overflow: 'hidden',
  },
  videoPlaceholder: {
    height: 140,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  videoDurationText: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  videoInfoRow: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  mediaFileName: {
    fontSize: 13,
    fontWeight: '600',
  },
  mediaFileSize: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    maxWidth: 260,
  },
  myDocCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  theirDocCard: {
    backgroundColor: '#F1F5F9',
  },
  docIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  docDetailsCol: {
    flex: 1,
  },
  docFileName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  docFileSizeText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  myFileName: {
    color: '#FFFFFF',
  },
  theirFileName: {
    color: '#0F172A',
  },

  // COMPOSER BAR
  pickingMediaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#EFF6FF',
    gap: 8,
  },
  pickingMediaText: {
    fontSize: 12,
    color: '#0B3B82',
    fontWeight: '600',
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 8,
  },
  attachmentBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputField: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14.5,
    color: '#0F172A',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#0B3B82',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#94A3B8',
  },

  // ATTACHMENT SHEET
  attachBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  attachSheetCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 14,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  attachSheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 22,
    textAlign: 'center',
  },
  attachOptionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 8,
  },
  attachOptionItem: {
    alignItems: 'center',
    minWidth: 72,
  },
  attachIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  attachOptionLabel: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
    textAlign: 'center',
  },

  // FULLSCREEN IMAGE PREVIEW
  previewBackdrop: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCloseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  previewFullScreenImage: {
    width: '100%',
    height: '80%',
  },

  // CONTACTS MODAL
  contactsModalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contactsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  contactsModalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#071D3F',
  },
  contactsModalSubtitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  modalCloseCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    marginHorizontal: 20,
    marginVertical: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  contactsList: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  contactItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 6,
    backgroundColor: '#FFFFFF',
  },
  contactItemCardActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  contactAvatarWrap: {
    position: 'relative',
    marginRight: 12,
  },
  contactAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#E2E8F0',
  },
  contactStatusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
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
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  contactItemNameActive: {
    color: '#0B3B82',
  },
  contactItemTime: {
    fontSize: 11,
    color: '#94A3B8',
    marginLeft: 6,
  },
  contactItemRole: {
    fontSize: 12,
    color: '#0B3B82',
    fontWeight: '500',
    marginTop: 2,
  },
  contactLastMsg: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  unreadBadge: {
    backgroundColor: '#0B3B82',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
