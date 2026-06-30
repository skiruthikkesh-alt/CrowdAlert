import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
  Dimensions,
  Alert,
  StatusBar,
  ScrollView,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../navigation/MainTabNavigator';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppHeader from '../components/AppHeader';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../theme';

type Props = BottomTabScreenProps<MainTabParamList, 'Emergency'>;

const { width } = Dimensions.get('window');
const SOS_SIZE = width * 0.54;

const ACTION_BUTTONS = [
  {
    icon: 'phone-incoming-outline',
    label: 'DIAL DISPATCH STATIONS',
    sub: 'Initiate call to emergency responders',
    color: Colors.dangerLight,
    bg: Colors.dangerBg,
  },
  {
    icon: 'share-variant-outline',
    label: 'BROADCAST COORDINATES',
    sub: 'Share active GPS details to secure contacts',
    color: Colors.warningLight,
    bg: Colors.warningBg,
  },
  {
    icon: 'bullhorn-outline',
    label: 'ALERT NEIGHBORING SECTORS',
    sub: 'Trigger nearby alarm alerts to all observers',
    color: Colors.primaryLight,
    bg: 'rgba(0, 242, 254, 0.08)',
  },
];

const EmergencyScreen: React.FC<Props> = () => {
  const [sosActivated, setSosActivated] = useState(false);
  const [countdown, setCountdown] = useState(5);
  
  const pulse1 = useRef(new Animated.Value(1)).current;
  const pulse2 = useRef(new Animated.Value(1)).current;
  const pulse3 = useRef(new Animated.Value(1)).current;
  const pulse1Opacity = useRef(new Animated.Value(0.6)).current;
  const pulse2Opacity = useRef(new Animated.Value(0.4)).current;
  const pulse3Opacity = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    const makePulse = (
      scale: Animated.Value,
      opacity: Animated.Value,
      delay: number,
    ) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scale, {
              toValue: 1.8,
              duration: 1600,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 1600,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0.6, duration: 0, useNativeDriver: true }),
          ]),
        ]),
      );

    const p1 = makePulse(pulse1, pulse1Opacity, 0);
    const p2 = makePulse(pulse2, pulse2Opacity, 500);
    const p3 = makePulse(pulse3, pulse3Opacity, 1000);

    p1.start();
    p2.start();
    p3.start();

    return () => {
      p1.stop();
      p2.stop();
      p3.stop();
    };
  }, [pulse1, pulse1Opacity, pulse2, pulse2Opacity, pulse3, pulse3Opacity]);

  const handleSOS = () => {
    if (sosActivated) {
      setSosActivated(false);
      setCountdown(5);
      return;
    }

    setSosActivated(true);
    // Simple mock countdown animation
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          Alert.alert(
            '🚨 EMERGENCY BROADCAST ACTIVATED',
            'Your SOS safety coordinates have been locked and sent to dispatch stations. Local responders are routing to your vector.',
            [{ text: 'DISMISS' }]
          );
          setSosActivated(false);
          return 5;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleAction = (label: string) => {
    Alert.alert(label, `${label} initiated. (Mock logs in safety console)`, [{ text: 'OK' }]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <AppHeader title="EMERGENCY SOS" subtitle="Critical priority distress broadcast panel" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Warning Indicator Header */}
        <View style={styles.criticalNoticeBox}>
          <Icon name="alert-decagram" size={20} color={Colors.danger} />
          <Text style={styles.criticalNoticeText}>WARNING: REPORT ONLY GENUINE DISTRESS SIGNALS</Text>
        </View>

        {/* Pulsing SOS Button Radar Circle */}
        <View style={styles.radarWrapper}>
          {[{ scale: pulse1, opacity: pulse1Opacity }, { scale: pulse2, opacity: pulse2Opacity }, { scale: pulse3, opacity: pulse3Opacity }].map((anim, i) => (
            <Animated.View
              key={i}
              style={[
                styles.pulseOuterRing,
                { transform: [{ scale: anim.scale }], opacity: anim.opacity },
              ]}
            />
          ))}

          <TouchableOpacity
            style={[styles.sosButton, sosActivated && styles.sosActiveBtn]}
            activeOpacity={0.85}
            onPress={handleSOS}>
            <Icon name="alert-octagon" size={48} color={Colors.white} />
            <Text style={styles.sosLabel}>
              {sosActivated ? `0${countdown}` : 'SOS'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.instructionsText}>
          {sosActivated ? 'SOS INITIALIZING... TAP TO CANCEL' : 'PRESS AND HOLD FOR 1.5S TO TRIGGER ALARMS'}
        </Text>

        {/* Secure Beacon Telemetry HUD */}
        <View style={styles.hudTerminal}>
          <Text style={styles.hudTitle}>SECURE BEACON METADATA</Text>
          <View style={styles.hudRow}>
            <Text style={styles.hudLabel}>GPS COORDINATES:</Text>
            <Text style={styles.hudValue}>34.0522° N, 118.2437° W</Text>
          </View>
          <View style={styles.hudRow}>
            <Text style={styles.hudLabel}>NETWORK STRENGTH:</Text>
            <Text style={[styles.hudValue, { color: Colors.safe }]}>SECURED (100%)</Text>
          </View>
          <View style={styles.hudRow}>
            <Text style={styles.hudLabel}>DISPATCH STATUS:</Text>
            <Text style={[styles.hudValue, { color: sosActivated ? Colors.danger : Colors.warning }]}>
              {sosActivated ? 'BROADCASTING BEACON...' : 'STANDBY (AWAITING INPUT)'}
            </Text>
          </View>
        </View>

        {/* Quick Action List */}
        <Text style={styles.quickLabel}>QUICK TELEMETRY TRIGGERS</Text>
        <View style={styles.actionsPanel}>
          {ACTION_BUTTONS.map((action, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.actionRowBtn, { backgroundColor: action.bg, borderColor: `${action.color}35` }]}
              activeOpacity={0.8}
              onPress={() => handleAction(action.label)}>
              <View style={[styles.actionIconBox, { backgroundColor: `${action.color}20` }]}>
                <Icon name={action.icon} size={24} color={action.color} />
              </View>
              <View style={styles.actionTextContainer}>
                <Text style={[styles.actionTextLabel, { color: action.color }]}>{action.label}</Text>
                <Text style={styles.actionTextSub}>{action.sub}</Text>
              </View>
              <Icon name="chevron-right" size={20} color={action.color} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.md, paddingBottom: 100 },
  criticalNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 0, 85, 0.25)',
  },
  criticalNoticeText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.dangerLight,
    letterSpacing: 1,
  },
  radarWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    height: SOS_SIZE * 1.8,
    marginVertical: Spacing.md,
  },
  pulseOuterRing: {
    position: 'absolute',
    width: SOS_SIZE,
    height: SOS_SIZE,
    borderRadius: SOS_SIZE / 2,
    borderWidth: 2.5,
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerBg,
  },
  sosButton: {
    width: SOS_SIZE,
    height: SOS_SIZE,
    borderRadius: SOS_SIZE / 2,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: '#060B16',
    ...Shadows.sos,
  },
  sosActiveBtn: {
    backgroundColor: '#FF0033',
    borderColor: Colors.white,
  },
  sosLabel: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 4,
    marginTop: 4,
  },
  instructionsText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  hudTerminal: {
    backgroundColor: 'rgba(9, 15, 33, 0.8)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  hudTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 2,
    marginBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(28, 46, 84, 0.4)',
    paddingBottom: 4,
  },
  hudRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  hudLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textMuted,
    fontFamily: 'monospace',
  },
  hudValue: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.textSecondary,
    fontFamily: 'monospace',
  },
  quickLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  actionsPanel: { gap: Spacing.sm },
  actionRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  actionTextContainer: { flex: 1 },
  actionTextLabel: { fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
  actionTextSub: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
});

export default EmergencyScreen;
