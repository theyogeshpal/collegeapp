import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  Easing,
  Dimensions,
  Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { UNIVERSITY_INFO } from '../../constants/mockData';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * VCSG UUHF PREMIUM ORBITAL PRELOADER
 * Pixel-perfect mobile adaptation of the website's orbital preloader.
 * 5 independent counter-rotating concentric orbital rings with glowing nodes
 * and breathing academic university crest.
 */
export default function OrbitalPreloader({
  visible = true,
  fullscreen = true,
  statusText = 'LOADING . . .',
}) {
  // Rotations for 5 orbital rings
  const rotate1 = useRef(new Animated.Value(0)).current; // 7.5s Clockwise (Primary Blue)
  const rotate2 = useRef(new Animated.Value(0)).current; // 6.0s Counter-Clockwise (Cyan)
  const rotate3 = useRef(new Animated.Value(0)).current; // 9.0s Clockwise (Gold)
  const rotate4 = useRef(new Animated.Value(0)).current; // 7.5s Counter-Clockwise (Purple)
  const rotate5 = useRef(new Animated.Value(0)).current; // 5.0s Clockwise (Emerald)

  // Breathing pulse for center logo & halo
  const breatheAnim = useRef(new Animated.Value(1)).current;
  const haloAnim = useRef(new Animated.Value(1)).current;

  // Dots bounce
  const dot1Anim = useRef(new Animated.Value(0)).current;
  const dot2Anim = useRef(new Animated.Value(0)).current;
  const dot3Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Ring 1: Clockwise 7.5s
    const anim1 = Animated.loop(
      Animated.timing(rotate1, {
        toValue: 1,
        duration: 7500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // 2. Ring 2: Counter-Clockwise 6.0s
    const anim2 = Animated.loop(
      Animated.timing(rotate2, {
        toValue: -1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // 3. Ring 3: Clockwise 9.0s
    const anim3 = Animated.loop(
      Animated.timing(rotate3, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // 4. Ring 4: Counter-Clockwise 7.5s
    const anim4 = Animated.loop(
      Animated.timing(rotate4, {
        toValue: -1,
        duration: 7500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // 5. Ring 5: Clockwise 5.0s
    const anim5 = Animated.loop(
      Animated.timing(rotate5, {
        toValue: 1,
        duration: 5000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // Logo gentle breathing pulse (1 -> 1.035 -> 1)
    const logoBreathe = Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1.035,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    // Halo pulse (0.96 -> 1.06 -> 0.96)
    const haloPulse = Animated.loop(
      Animated.sequence([
        Animated.timing(haloAnim, {
          toValue: 1.06,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(haloAnim, {
          toValue: 0.96,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    anim1.start();
    anim2.start();
    anim3.start();
    anim4.start();
    anim5.start();
    logoBreathe.start();
    haloPulse.start();

    return () => {
      anim1.stop();
      anim2.stop();
      anim3.stop();
      anim4.stop();
      anim5.stop();
      logoBreathe.stop();
      haloPulse.stop();
    };
  }, []);

  if (!visible) return null;

  const spin1 = rotate1.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const spin2 = rotate2.interpolate({
    inputRange: [-1, 0],
    outputRange: ['-360deg', '0deg'],
  });
  const spin3 = rotate3.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const spin4 = rotate4.interpolate({
    inputRange: [-1, 0],
    outputRange: ['-360deg', '0deg'],
  });
  const spin5 = rotate5.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!visible) return null;

  const content = (
    <View style={[styles.root, fullscreen && styles.fullscreenRoot]}>
      <StatusBar style="dark" backgroundColor="transparent" translucent />
      {/* Background Soft Academic Gradient */}
      <LinearGradient
        colors={['#FFFFFF', '#F0F6FF', '#E6EFFF', '#F8FBFF']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Main Orbital Stage (300 x 300) */}
      <View style={styles.orbitalStage}>
        {/* Soft Ambient Radial Blur Glow */}
        <Animated.View
          style={[
            styles.ambientGlow,
            {
              transform: [{ scale: haloAnim }],
            },
          ]}
        />

        {/* --- RING 1: Outer Primary Academic Blue (#2F80ED) | 270px --- */}
        <Animated.View
          style={[
            styles.ringBase,
            styles.ring1,
            { transform: [{ rotate: spin1 }] },
          ]}
        >
          {/* Orbital Node Dot */}
          <View style={[styles.nodeDot, styles.node1]}>
            <View style={styles.nodeInnerWhite} />
          </View>
        </Animated.View>

        {/* --- RING 2: Vibrant Cyan (#06B6D4) | 234px --- */}
        <Animated.View
          style={[
            styles.ringBase,
            styles.ring2,
            { transform: [{ rotate: spin2 }] },
          ]}
        >
          <View style={[styles.nodeDot, styles.node2]}>
            <View style={styles.nodeInnerWhite} />
          </View>
        </Animated.View>

        {/* --- RING 3: Academic Gold (#C89933) | 196px --- */}
        <Animated.View
          style={[
            styles.ringBase,
            styles.ring3,
            { transform: [{ rotate: spin3 }] },
          ]}
        >
          <View style={[styles.nodeDot, styles.node3]}>
            <View style={styles.nodeInnerWhite} />
          </View>
        </Animated.View>

        {/* --- RING 4: Royal Purple (#8B5CF6) | 162px --- */}
        <Animated.View
          style={[
            styles.ringBase,
            styles.ring4,
            { transform: [{ rotate: spin4 }] },
          ]}
        >
          <View style={[styles.nodeDot, styles.node4]}>
            <View style={styles.nodeInnerWhite} />
          </View>
        </Animated.View>

        {/* --- RING 5: Emerald Green (#10B981) | 132px --- */}
        <Animated.View
          style={[
            styles.ringBase,
            styles.ring5,
            { transform: [{ rotate: spin5 }] },
          ]}
        >
          <View style={[styles.nodeDot, styles.node5]}>
            <View style={styles.nodeInnerWhite} />
          </View>
        </Animated.View>

        {/* Center Logo Stage & Halo */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [{ scale: breatheAnim }],
            },
          ]}
        >
          <View style={styles.logoHalo} />
          <View style={styles.logoCircle}>
            <Image
              source={UNIVERSITY_INFO.logoImage}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Status Text at Bottom */}
        <View style={styles.statusBox}>
          <Text style={styles.statusText}>{statusText}</Text>
        </View>
      </View>
    </View>
  );

  if (fullscreen) {
    return (
      <Modal
        visible={visible}
        transparent={false}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={() => {}}
      >
        {content}
      </Modal>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FBFF',
  },
  fullscreenRoot: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  orbitalStage: {
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ambientGlow: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(47, 128, 237, 0.12)',
  },
  ringBase: {
    position: 'absolute',
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  // Ring 1 (270px) - Primary Blue
  ring1: {
    width: 270,
    height: 270,
    borderWidth: 2,
    borderColor: 'transparent',
    borderTopColor: '#2F80ED',
    borderRightColor: '#2F80ED',
    borderBottomColor: 'rgba(47, 128, 237, 0.25)',
  },
  node1: {
    top: -5,
    backgroundColor: '#2F80ED',
    shadowColor: '#2F80ED',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 4,
  },
  // Ring 2 (234px) - Vibrant Cyan
  ring2: {
    width: 234,
    height: 234,
    borderWidth: 2,
    borderColor: 'transparent',
    borderTopColor: '#06B6D4',
    borderLeftColor: '#06B6D4',
    borderBottomColor: 'rgba(6, 182, 212, 0.3)',
  },
  node2: {
    top: -4.5,
    backgroundColor: '#06B6D4',
    shadowColor: '#06B6D4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
    elevation: 4,
  },
  // Ring 3 (196px) - Academic Gold
  ring3: {
    width: 196,
    height: 196,
    borderWidth: 2,
    borderColor: 'transparent',
    borderTopColor: '#C89933',
    borderRightColor: '#C89933',
    borderBottomColor: 'rgba(200, 153, 51, 0.3)',
  },
  node3: {
    top: -4,
    backgroundColor: '#C89933',
    shadowColor: '#C89933',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
    elevation: 4,
  },
  // Ring 4 (162px) - Royal Purple
  ring4: {
    width: 162,
    height: 162,
    borderWidth: 1.8,
    borderColor: 'transparent',
    borderTopColor: '#8B5CF6',
    borderLeftColor: '#8B5CF6',
    borderBottomColor: 'rgba(139, 92, 246, 0.3)',
  },
  node4: {
    top: -3.5,
    backgroundColor: '#8B5CF6',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  // Ring 5 (132px) - Emerald Green
  ring5: {
    width: 132,
    height: 132,
    borderWidth: 1.8,
    borderColor: 'transparent',
    borderTopColor: '#10B981',
    borderRightColor: '#10B981',
    borderBottomColor: 'rgba(16, 185, 129, 0.3)',
  },
  node5: {
    top: -3.5,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  // Orbital Node Dots
  nodeDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeInnerWhite: {
    width: 3.5,
    height: 3.5,
    borderRadius: 1.75,
    backgroundColor: '#FFFFFF',
  },
  // Center Logo Stage
  logoContainer: {
    position: 'absolute',
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  logoHalo: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 1.5,
    borderColor: 'rgba(47, 128, 237, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
    shadowColor: '#082552',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
  },
  // Status Text
  statusBox: {
    position: 'absolute',
    bottom: -32,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});