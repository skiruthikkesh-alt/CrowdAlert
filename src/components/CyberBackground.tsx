import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { Colors } from '../theme';

const { width, height } = Dimensions.get('window');
const GRID_SIZE = 45;

const CyberBackground = () => {
  const pulseY = useSharedValue(0);

  useEffect(() => {
    pulseY.value = withRepeat(
      withTiming(height, { duration: 6000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const scanlineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pulseY.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Base Background */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0A0E17' }]} />

      {/* Grid Lines */}
      <View style={styles.gridContainer}>
        {Array.from({ length: Math.ceil(width / GRID_SIZE) + 1 }).map((_, i) => (
          <View key={`v-${i}`} style={[styles.vLine, { left: i * GRID_SIZE }]} />
        ))}
        {Array.from({ length: Math.ceil(height / GRID_SIZE) + 1 }).map((_, i) => (
          <View key={`h-${i}`} style={[styles.hLine, { top: i * GRID_SIZE }]} />
        ))}
      </View>

      {/* Ambient Glowing Orbs */}
      <View style={[styles.glowOrb, { top: -100, left: -50, backgroundColor: Colors.primaryLight }]} />
      <View style={[styles.glowOrb, { bottom: -50, right: -100, backgroundColor: Colors.accent }]} />
      <View style={[styles.glowOrb, { top: height / 2 - 150, left: -150, backgroundColor: Colors.safeLight }]} />

      {/* Moving Scanline Overlay */}
      <Animated.View style={[styles.scanline, scanlineStyle]} />
      
      {/* Dim Overlay to blend lines */}
      <View style={styles.overlay} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: '#0A0E17',
  },
  gridContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.12, // Subtle grid
  },
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: Colors.primaryLight,
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.primaryLight,
  },
  glowOrb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.08,
    transform: [{ scale: 1.8 }],
  },
  scanline: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.primaryLight,
    opacity: 0.4,
    shadowColor: Colors.primaryLight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 14, 23, 0.35)', // Fades the edges beautifully
  }
});

export default CyberBackground;
