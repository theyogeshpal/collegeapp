import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import SectionHeader from '../common/SectionHeader';

const CAMPUS_INFO = {
  name: 'VCSG UUHF',
  title: 'VCSG UUHF',
  addressLine1: 'Bharsar, Pauri Garhwal',
  addressLine2: 'Uttarakhand, India',
  embedUrl:
    'https://maps.google.com/maps?q=VCSG+UUHF,+Bharsar,+Pauri+Garhwal,+Uttarakhand&t=&z=14&ie=UTF8&iwloc=&output=embed',
  mapUrl:
    'https://maps.google.com/maps?q=VCSG+UUHF,+Bharsar,+Pauri+Garhwal,+Uttarakhand',
};

export default function CampusLocation() {
  const router = useRouter();
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [isInteractive, setIsInteractive] = useState(false);

  const handleOpenMap = () => {
    Linking.openURL(CAMPUS_INFO.mapUrl).catch(() => {
      Alert.alert('Map Location', 'Unable to open Google Maps link.');
    });
  };

  const mapHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=yes">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          html, body {
            width: 100%;
            height: 100%;
            overflow: hidden;
            background-color: #E5E3DF;
          }
          iframe {
            width: 100%;
            height: 100%;
            border: 0;
            display: block;
          }
        </style>
      </head>
      <body>
        <iframe 
          src="${CAMPUS_INFO.embedUrl}" 
          loading="lazy" 
          allowfullscreen="" 
          referrerpolicy="no-referrer-when-downgrade">
        </iframe>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      {/* 1. Header with Scholar / Campus Location icon */}
      <SectionHeader
        badge="CAMPUS LOCATION"
        icon="location"
        title="Visit Our Campus"
      />

      {/* 2. Single Live Google Map Viewport Frame matching Screenshot */}
      <View style={styles.mapWrapper}>
        <View style={styles.mapViewport}>
          <WebView
            originWhitelist={['*']}
            source={{ html: mapHtml }}
            style={styles.webView}
            scrollEnabled={isInteractive}
            nestedScrollEnabled={isInteractive}
            onLoadStart={() => setIsMapLoading(true)}
            onLoadEnd={() => setIsMapLoading(false)}
            onError={() => setIsMapLoading(false)}
            javaScriptEnabled={true}
            domStorageEnabled={true}
          />

          {/* Loading Indicator */}
          {isMapLoading && (
            <View style={styles.loaderOverlay} pointerEvents="none">
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Loading Campus Map...</Text>
            </View>
          )}

          {/* Interaction Lock / Unlock Overlay */}
          {!isInteractive && (
            <TouchableOpacity
              style={styles.touchOverlay}
              activeOpacity={0.9}
              onPress={() => setIsInteractive(true)}
            >
              <View style={styles.tapToInteractBadge}>
                <Ionicons name="finger-print-outline" size={13} color="#FFFFFF" />
                <Text style={styles.tapToInteractText}>Tap to pan & zoom map</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Done Button when Interactive */}
          {isInteractive && (
            <TouchableOpacity
              style={styles.lockMapBtn}
              onPress={() => setIsInteractive(false)}
              activeOpacity={0.8}
            >
              <Ionicons name="lock-closed-outline" size={12} color="#082552" />
              <Text style={styles.lockMapText}>Done</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 3. Floating Location Information Card (Exact Web Match) */}
        <View style={styles.floatingLocationCard}>
          <View style={styles.cardRow}>
            {/* Blue Pin Icon */}
            <View style={styles.cardPin}>
              <Ionicons name="location" size={18} color="#1558B0" />
            </View>

            {/* Address Details */}
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{CAMPUS_INFO.title}</Text>
              <Text style={styles.cardAddressPrimary}>{CAMPUS_INFO.addressLine1}</Text>
              <Text style={styles.cardAddressSecondary}>{CAMPUS_INFO.addressLine2}</Text>

              {/* Map & Contact Links Row */}
              <View style={styles.linksRow}>
                <TouchableOpacity
                  style={styles.googleMapsLink}
                  onPress={handleOpenMap}
                  activeOpacity={0.75}
                >
                  <Text style={styles.googleMapsText}>Open in Google Maps</Text>
                  <Ionicons name="open-outline" size={12} color="#1558B0" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.contactUsLinkBtn}
                  onPress={() => router.push('/contact-us')}
                  activeOpacity={0.75}
                >
                  <Ionicons name="call-outline" size={12} color="#0B3B82" style={{ marginRight: 4 }} />
                  <Text style={styles.contactUsLinkText}>Contact Us</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xxxl,
  },
  mapWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.card,
  },
  mapViewport: {
    height: 280,
    width: '100%',
    position: 'relative',
    backgroundColor: '#E5E3DF',
  },
  webView: {
    flex: 1,
    backgroundColor: '#E5E3DF',
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 10,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#082552',
  },
  touchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  tapToInteractBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(8, 37, 82, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  tapToInteractText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  lockMapBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.small,
    zIndex: 20,
  },
  lockMapText: {
    color: '#082552',
    fontSize: 11,
    fontWeight: '800',
  },
  floatingLocationCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardPin: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  cardAddressPrimary: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  cardAddressSecondary: {
    fontSize: 11.5,
    color: '#64748B',
    marginBottom: 8,
  },
  googleMapsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  contactUsLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  contactUsLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  googleMapsText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1558B0',
  },
});
