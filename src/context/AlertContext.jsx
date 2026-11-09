import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Animated,
  Alert as RNAlert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const AlertContext = createContext({
  showAlert: () => {},
  hideAlert: () => {},
});

export function AlertProvider({ children }) {
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
    type: 'info', // 'info' | 'lock' | 'success' | 'warning' | 'error'
  });

  const [scaleAnim] = useState(new Animated.Value(0.9));
  const [opacityAnim] = useState(new Animated.Value(0));

  const showAlert = (title, message = '', buttons = [{ text: 'OK' }], options = {}) => {
    // Determine alert type based on keywords
    const lowerTitle = (title || '').toLowerCase();
    const lowerMsg = (message || '').toLowerCase();
    let detectedType = 'info';

    if (
      lowerTitle.includes('login') ||
      lowerTitle.includes('lock') ||
      lowerTitle.includes('auth') ||
      lowerMsg.includes('login')
    ) {
      detectedType = 'lock';
    } else if (
      lowerTitle.includes('welcome') ||
      lowerTitle.includes('success') ||
      lowerTitle.includes('submitted') ||
      lowerTitle.includes('complete')
    ) {
      detectedType = 'success';
    } else if (
      lowerTitle.includes('required') ||
      lowerTitle.includes('invalid') ||
      lowerTitle.includes('mismatch') ||
      lowerTitle.includes('error') ||
      lowerTitle.includes('captcha')
    ) {
      detectedType = 'error';
    } else if (
      lowerTitle.includes('sign out') ||
      lowerTitle.includes('logout') ||
      lowerTitle.includes('warning')
    ) {
      detectedType = 'warning';
    }

    setAlertConfig({
      visible: true,
      title: title || 'Notice',
      message: message || '',
      buttons: buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }],
      type: options.type || detectedType,
    });

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const hideAlert = () => {
    Animated.timing(opacityAnim, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      scaleAnim.setValue(0.9);
      setAlertConfig((prev) => ({ ...prev, visible: false }));
    });
  };

  // Intercept standard RNAlert.alert so EVERY existing alert becomes this beautiful dialog!
  useEffect(() => {
    const originalAlert = RNAlert.alert;
    RNAlert.alert = (title, message, buttons, options) => {
      showAlert(title, message, buttons, options);
    };

    return () => {
      RNAlert.alert = originalAlert;
    };
  }, []);

  // Theme styling for the alert types
  const getTheme = () => {
    switch (alertConfig.type) {
      case 'lock':
        return {
          icon: 'lock-closed',
          color: '#0B3B82',
          bg: '#EFF6FF',
          badge: 'AUTHENTICATION GATEWAY',
          badgeColor: '#0B3B82',
          badgeBg: '#DBEAFE',
        };
      case 'success':
        return {
          icon: 'checkmark-circle',
          color: '#059669',
          bg: '#ECFDF5',
          badge: 'VERIFIED SUCCESS',
          badgeColor: '#065F46',
          badgeBg: '#D1FAE5',
        };
      case 'warning':
        return {
          icon: 'alert-circle',
          color: '#D97706',
          bg: '#FFFBEB',
          badge: 'UNIVERSITY CONFIRMATION',
          badgeColor: '#92400E',
          badgeBg: '#FEF3C7',
        };
      case 'error':
        return {
          icon: 'alert-circle',
          color: '#DC2626',
          bg: '#FEF2F2',
          badge: 'ATTENTION REQUIRED',
          badgeColor: '#991B1B',
          badgeBg: '#FEE2E2',
        };
      default:
        return {
          icon: 'information-circle',
          color: '#0B3B82',
          bg: '#EFF6FF',
          badge: 'VCSG UUHF OFFICIAL',
          badgeColor: '#0B3B82',
          badgeBg: '#DBEAFE',
        };
    }
  };

  const theme = getTheme();

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}

      <Modal
        visible={alertConfig.visible}
        transparent
        animationType="none"
        onRequestClose={hideAlert}
      >
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.alertCard,
              {
                opacity: opacityAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            {/* Top University Brand Badge */}
            <View style={[styles.badgeWrap, { backgroundColor: theme.badgeBg }]}>
              <Ionicons name="school" size={10} color={theme.badgeColor} style={{ marginRight: 4 }} />
              <Text style={[styles.badgeText, { color: theme.badgeColor }]}>
                {theme.badge}
              </Text>
            </View>

            {/* Custom Icon Circle */}
            <View style={[styles.iconCircle, { backgroundColor: theme.bg }]}>
              <Ionicons name={theme.icon} size={32} color={theme.color} />
            </View>

            {/* Title */}
            <Text style={styles.alertTitle}>{alertConfig.title}</Text>

            {/* Message */}
            {alertConfig.message ? (
              <Text style={styles.alertMessage}>{alertConfig.message}</Text>
            ) : null}

            {/* Action Buttons */}
            <View
              style={[
                styles.buttonsRow,
                alertConfig.buttons.length > 2 && styles.buttonsCol,
              ]}
            >
              {alertConfig.buttons.map((btn, index) => {
                const isCancel = btn.style === 'cancel';
                const isDestructive = btn.style === 'destructive';

                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.btnBase,
                      isCancel
                        ? styles.btnCancel
                        : isDestructive
                        ? styles.btnDestructive
                        : styles.btnPrimary,
                      alertConfig.buttons.length > 2 && { width: '100%', marginBottom: 8 },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => {
                      hideAlert();
                      if (btn.onPress) {
                        btn.onPress();
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.btnTextBase,
                        isCancel
                          ? styles.btnCancelText
                          : isDestructive
                          ? styles.btnDestructiveText
                          : styles.btnPrimaryText,
                      ]}
                    >
                      {btn.text}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        </View>
      </Modal>
    </AlertContext.Provider>
  );
}

export function useAlert() {
  return useContext(AlertContext);
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 63, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  alertCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    ...SHADOWS.large,
  },
  badgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.full,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  iconCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  alertTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#071D3F',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  alertMessage: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 6,
  },
  buttonsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  buttonsCol: {
    flexDirection: 'column',
    width: '100%',
  },
  btnBase: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: {
    backgroundColor: '#0B3B82',
    ...SHADOWS.small,
  },
  btnPrimaryText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  btnCancel: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  btnCancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  btnDestructive: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  btnDestructiveText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },
});
