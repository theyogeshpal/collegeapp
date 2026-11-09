import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function MyEventModal({ visible, onClose, onSelectAllEvents, onSelectMyEvents, onSelectMyTickets }) {
  const router = useRouter();
  const { isLoggedIn } = useAuth();

  if (!visible) return null;

  const handleProtectedPress = (callback) => {
    if (!isLoggedIn) {
      Alert.alert(
        'Login Required',
        'You must be signed in with your verified alumni credentials to access event publishing and personal tickets.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sign In to Portal',
            onPress: () => {
              onClose();
              router.push('/login');
            },
          },
        ]
      );
      return;
    }
    if (callback) callback();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.dialogCard}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconBox}>
                <Ionicons name="calendar" size={20} color="#0B3B82" />
              </View>
              <View style={styles.headerTitleCol}>
                <Text style={styles.dialogTitle}>My Event</Text>
                <Text style={styles.dialogSubtitle}>
                  Manage, create, and review university alumni events & tickets
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* 2x2 Options Grid */}
          <View style={styles.gridContainer}>
            {/* Card 1: Create Event */}
            <TouchableOpacity
              style={styles.optionCard}
              activeOpacity={0.8}
              onPress={() =>
                handleProtectedPress(() => {
                  onClose();
                  router.push('/create-event');
                })
              }
            >
              <View style={styles.optionIconBox}>
                <Ionicons name="calendar-outline" size={20} color="#0B3B82" />
                <View style={styles.plusBadge}>
                  <Ionicons name="add" size={10} color="#FFFFFF" />
                </View>
              </View>
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>Create Event</Text>
                <Text style={styles.optionDesc}>Publish a new alumni gathering</Text>
              </View>
              <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
            </TouchableOpacity>

            {/* Card 2: My Event */}
            <TouchableOpacity
              style={styles.optionCard}
              activeOpacity={0.8}
              onPress={() =>
                handleProtectedPress(() => {
                  onClose();
                  router.push('/my-events');
                })
              }
            >
              <View style={styles.optionIconBox}>
                <Ionicons name="checkbox-outline" size={20} color="#0B3B82" />
              </View>
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>My Event</Text>
                <Text style={styles.optionDesc}>View events organized by you</Text>
              </View>
              <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
            </TouchableOpacity>

            {/* Card 3: All Event */}
            <TouchableOpacity
              style={styles.optionCard}
              activeOpacity={0.8}
              onPress={() => {
                onClose();
                router.push('/all-events');
              }}
            >
              <View style={styles.optionIconBox}>
                <Ionicons name="grid-outline" size={20} color="#0B3B82" />
              </View>
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>All Event</Text>
                <Text style={styles.optionDesc}>Browse complete alumni events directory</Text>
              </View>
              <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
            </TouchableOpacity>

            {/* Card 4: My Ticket */}
            <TouchableOpacity
              style={styles.optionCard}
              activeOpacity={0.8}
              onPress={() =>
                handleProtectedPress(() => {
                  onClose();
                  router.push('/my-tickets');
                })
              }
            >
              <View style={styles.optionIconBox}>
                <Ionicons name="ticket-outline" size={20} color="#0B3B82" />
              </View>
              <View style={styles.optionTextCol}>
                <Text style={styles.optionTitle}>My Ticket</Text>
                <Text style={styles.optionDesc}>Manage tickets & QR passes</Text>
              </View>
              <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Footer Info */}
          <View style={styles.dialogFooter}>
            <Text style={styles.footerBrandText}>VCSG UUHF Alumni Event Command Center</Text>
            <TouchableOpacity onPress={onClose}>
              {/* <Text style={styles.footerCloseHint}>Tap outside or ✕ to close</Text> */}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.large,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10,
  },
  headerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleCol: {
    flex: 1,
  },
  dialogTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  dialogSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
  },
  gridContainer: {
    paddingVertical: 16,
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: RADIUS.lg,
    padding: 14,
    ...SHADOWS.small,
  },
  optionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  plusBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#0B3B82',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  optionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 2,
  },
  optionDesc: {
    fontSize: 11,
    color: '#64748B',
  },
  dialogFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  footerBrandText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
  },
  footerCloseHint: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#0B3B82',
  },
});
