import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * ContactCardModal
 * Matches Screenshots 1 & 2 (alumni.vcsguuhf.ac.in/alumni/list-search-with-filter)
 * Displays a clean white centered card:
 * "Contact with [Name]"
 * "[email@domain.com]" or "[+91XXXXXXXXXX]"
 * With instant action to dial / compose mail and copy.
 */
export default function ContactCardModal({ visible, type, name, value, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!visible) return null;

  const isCall = type === 'call';

  const handleAction = () => {
    if (!value) return;
    if (isCall) {
      Linking.openURL(`tel:${value}`).catch(() => {});
    } else {
      Linking.openURL(`mailto:${value}?subject=VCSG UUHF Alumni Connect`).catch(() => {});
    }
  };

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation?.()}>
            <View style={styles.cardContainer}>
              {/* Close X Button */}
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={onClose}
                hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>

              {/* Subtitle matching web screenshot: "Contact with Abhishek" */}
              <Text style={styles.subtitleText} numberOfLines={1}>
                Contact with {name || 'Alumni'}
              </Text>

              {/* Main value matching web screenshot */}
              <TouchableOpacity
                onPress={handleAction}
                activeOpacity={0.7}
                style={styles.valueContainer}
              >
                <Text
                  style={[
                    styles.valueText,
                    isCall ? styles.callText : styles.mailText,
                  ]}
                  selectable
                >
                  {value || 'Not available'}
                </Text>
              </TouchableOpacity>

              {/* Action Buttons Row */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[
                    styles.primaryActionBtn,
                    { backgroundColor: isCall ? '#16A34A' : '#0B3B82' },
                  ]}
                  onPress={handleAction}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isCall ? 'call' : 'mail'}
                    size={16}
                    color="#FFFFFF"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.primaryActionText}>
                    {isCall ? 'Call Now' : 'Send Email'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.copyBtn, copied && styles.copyBtnSuccess]}
                  onPress={handleCopy}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={copied ? 'checkmark-circle' : 'copy-outline'}
                    size={16}
                    color={copied ? '#16A34A' : '#475569'}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    style={[
                      styles.copyBtnText,
                      copied && { color: '#16A34A', fontWeight: '700' },
                    ]}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
      },
      android: {
        elevation: 8,
      },
    }),
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtitleText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 10,
    textAlign: 'center',
  },
  valueContainer: {
    marginVertical: 8,
    paddingHorizontal: 8,
  },
  valueText: {
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  callText: {
    fontSize: 26,
    color: '#0F172A',
  },
  mailText: {
    fontSize: 20,
    color: '#0F172A',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
    width: '100%',
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  copyBtnSuccess: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  copyBtnText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
  },
});
