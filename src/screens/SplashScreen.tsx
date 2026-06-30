import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

const { width, height } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const taglineAnim = useRef(new Animated.Value(0)).current;
  
  // Rotating tactical scanner sweep line
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  // Pulsing rings
  const ring1Scale = useRef(new Animated.Value(0.9)).current;
  const ring1Opacity = useRef(new Animated.Value(0.7)).current;
  const ring2Scale = useRef(new Animated.Value(0.9)).current;
  const ring2Opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    StatusBar.setBarStyle('light-content');

    // Run radar scanner loop
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: true,
      })
    ).start();

    // Pulse Ring 1
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ring1Scale, { toValue: 1.6, duration: 1500, useNativeDriver: true }),
          Animated.timing(ring1Scale, { toValue: 0.9, duration: 0, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(ring1Opacity, { toValue: 0, duration: 1500, useNativeDriver: true }),
          Animated.timing(ring1Opacity, { toValue: 0.7, duration: 0, useNativeDriver: true }),
        ]),
      ])
    ).start();

    // Pulse Ring 2 (delayed)
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.delay(650),
          Animated.timing(ring2Scale, { toValue: 2.1, duration: 1500, useNativeDriver: true }),
          Animated.timing(ring2Scale, { toValue: 0.9, duration: 0, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.delay(650),
          Animated.timing(ring2Opacity, { toValue: 0, duration: 1500, useNativeDriver: true }),
          Animated.timing(ring2Opacity, { toValue: 0.5, duration: 0, useNativeDriver: true }),
        ]),
      ])
    ).start();

    // Main entrance animations
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 70, useNativeDriver: true }),
      ]),
      Animated.delay(300),
      Animated.timing(taglineAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]).start();

    // Navigate to Onboarding
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 3800);

    return () => clearTimeout(timer);
  }, [fadeAnim, navigation, ring1Scale, ring1Opacity, ring2Scale, ring2Opacity, scaleAnim, taglineAnim, rotateAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Grid Overlay Backdrop */}
      <View style={styles.gridOverlay}>
        {Array.from({ length: 12 }).map((_, i) => (
          <View key={`g-line-${i}`} style={[styles.gridRow, { top: (height / 12) * i }]} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`g-col-${i}`} style={[styles.gridCol, { left: (width / 8) * i }]} />
        ))}
      </View>

      {/* Center Radar Scanner Console */}
      <Animated.View
        style={[
          styles.logoWrapper,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}>
        
        {/* Animated concentric sweep rings */}
        <Animated.View
          style={[
            styles.pulseRing,
            { transform: [{ scale: ring1Scale }], opacity: ring1Opacity, borderColor: Colors.primaryLight },
          ]}
        />
        <Animated.View
          style={[
            styles.pulseRing,
            { transform: [{ scale: ring2Scale }], opacity: ring2Opacity, borderColor: Colors.accent },
          ]}
        />

        {/* Outer Tech Ring */}
        <View style={styles.outerTechRing} />

        {/* Rotating sweep line */}
        <Animated.View style={[styles.sweepLineContainer, { transform: [{ rotate: spin }] }]}>
          <View style={styles.sweepLine} />
        </Animated.View>

        {/* Core Shield Shield Icon */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
      </Animated.View>

      {/* Texts Panel */}
      <View style={styles.textContainer}>
        <Animated.Text style={[styles.appName, { opacity: fadeAnim }]}>
          CROWD<Text style={{ color: Colors.primaryLight }}>ALERT</Text>
        </Animated.Text>
        <Animated.Text style={[styles.tagline, { opacity: taglineAnim }]}>
          STAY SAFE. STAY AWARE.
        </Animated.Text>
      </View>

      {/* Tactical Status message panel */}
      <Animated.View style={[styles.statusPanel, { opacity: taglineAnim }]}>
        <Text style={styles.statusLabel}>TACTICAL CORRIDOR MONITORS ACTIVE</Text>
        <Text style={styles.statusSub}>SYSTEM PROTOCOLS INITIALIZED</Text>
      </Animated.View>

      <Text style={styles.footerTech}>TACTICAL TELEMETRY LAYER v1.0.0</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFill,
    opacity: 0.1,
  },
  gridRow: {
    position: 'absolute',
    height: 1,
    left: 0,
    right: 0,
    backgroundColor: Colors.primaryLight,
  },
  gridCol: {
    position: 'absolute',
    width: 1,
    top: 0,
    bottom: 0,
    backgroundColor: Colors.primaryLight,
  },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 200,
    height: 200,
    marginBottom: Spacing.xl,
  },
  pulseRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2.5,
  },
  outerTechRing: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 242, 254, 0.25)',
    borderStyle: 'dashed',
  },
  sweepLineContainer: {
    position: 'absolute',
    width: 176,
    height: 176,
    alignItems: 'center',
  },
  sweepLine: {
    width: 2.5,
    height: 88,
    backgroundColor: Colors.primaryLight,
    opacity: 0.85,
    shadowColor: Colors.primaryLight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  logoContainer: {
    width: 105,
    height: 105,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    shadowColor: '#FF6D00',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  logoImage: {
    width: 95,
    height: 95,
    borderRadius: 20,
  },
  textContainer: {
    alignItems: 'center',
    marginTop: Spacing.md,
    gap: 6,
  },
  appName: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 4,
    color: Colors.white,
  },
  tagline: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 2.5,
  },
  statusPanel: {
    marginTop: 48,
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(17, 28, 54, 0.5)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 1.5,
  },
  statusSub: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  footerTech: {
    position: 'absolute',
    bottom: 34,
    fontSize: 9,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1.5,
  },
});

export default SplashScreen;
