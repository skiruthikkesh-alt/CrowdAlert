import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Animated,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAppDispatch } from '../store';
import { completeOnboarding } from '../store/slices/authSlice';
import { Colors, BorderRadius, Spacing, Typography } from '../theme';

const { width, height } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const SLIDES = [
  {
    id: '1',
    emoji: '👁️',
    title: 'MONITOR CROWD DENSITY',
    subtitle: 'Real-time telemetry and crowd level monitoring across public zones, stadiums, events, and transit centers.',
    accentColor: Colors.primaryLight,
    bgColor: 'rgba(0, 242, 254, 0.08)',
  },
  {
    id: '2',
    emoji: '📢',
    title: 'REPORT HAZARDS INSTANTLY',
    subtitle: 'Crowdsource active security threats, fire risks, overcrowding, or medical emergency alerts directly to safety teams.',
    accentColor: Colors.warningLight,
    bgColor: 'rgba(255, 159, 0, 0.08)',
  },
  {
    id: '3',
    emoji: '🚨',
    title: 'SOS BROADCAST BEACON',
    subtitle: 'Instantly notify regional response networks and nearby citizens during critical safety emergencies.',
    accentColor: Colors.dangerLight,
    bgColor: 'rgba(255, 0, 85, 0.08)',
  },
];

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);
  const dispatch = useAppDispatch();

  const proceed = () => {
    dispatch(completeOnboarding());
    navigation.replace('Auth');
  };

  const goNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      proceed();
    }
  };

  const onScroll = (e: any) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentIndex(idx);
  };

  const slide = SLIDES[currentIndex];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Top Header Section */}
      <View style={styles.header}>
        <Text style={styles.systemBadge}>SECURE SHIELD LAYER ACTIVE</Text>
        <TouchableOpacity style={styles.skipBtn} onPress={proceed}>
          <Text style={styles.skipText}>SKIP</Text>
        </TouchableOpacity>
      </View>

      {/* Slide Carousels */}
      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            {/* Visual Capsule Illustration */}
            <View style={[styles.visualBox, { borderColor: `${item.accentColor}35` }]}>
              <View style={[styles.illustrationBg, { backgroundColor: item.bgColor }]}>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>
              {/* Outer Neon Glow Orbits */}
              <View style={[styles.orbitRing, { borderColor: `${item.accentColor}18` }]} />
              <View style={[styles.orbitRing2, { borderColor: `${item.accentColor}08` }]} />
            </View>

            <Text style={[styles.title, { color: item.accentColor }]}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      {/* Footer Navigation Area */}
      <View style={styles.footer}>
        {/* Progress indicators dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => {
            const isActive = i === currentIndex;
            return (
              <View
                key={i}
                style={[
                  styles.dot,
                  isActive && [styles.activeDot, { backgroundColor: slide.accentColor }],
                ]}
              />
            );
          })}
        </View>

        {/* Buttons Grid */}
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: slide.accentColor }]}
          onPress={goNext}>
          <Text style={[styles.nextBtnText, { color: currentIndex === 2 ? Colors.white : Colors.background }]}>
            {currentIndex === SLIDES.length - 1 ? 'LAUNCH APPLICATON ➔' : 'CONTINUE ➔'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 54,
    height: 100,
  },
  systemBadge: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 2,
    borderWidth: 1,
    borderColor: 'rgba(28, 46, 84, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(17, 28, 54, 0.4)',
  },
  skipBtn: {
    padding: Spacing.sm,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 1.5,
  },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: 20,
  },
  visualBox: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    position: 'relative',
  },
  illustrationBg: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  orbitRing: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  orbitRing2: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 1.5,
  },
  emoji: { fontSize: 76 },
  title: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: Spacing.md,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 54,
    gap: Spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(28, 46, 84, 0.6)',
  },
  activeDot: { width: 28 },
  nextBtn: {
    paddingVertical: 16,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default OnboardingScreen;
