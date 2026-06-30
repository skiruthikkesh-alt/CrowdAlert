import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../navigation/MainTabNavigator';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppHeader from '../components/AppHeader';
import { useAppSelector, useAppDispatch } from '../store';
import { logout } from '../store/slices/authSlice';
import {
  toggleDarkMode,
  toggleNotifications,
  toggleLocationSharing,
} from '../store/slices/settingsSlice';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme';

type Props = BottomTabScreenProps<MainTabParamList, 'Profile'>;

const ProfileScreen: React.FC<Props> = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const reports = useAppSelector(s => s.reports.items);
  const settings = useAppSelector(s => s.settings);

  const handleLogout = () => {
    Alert.alert('DISCONNECT SESSION', 'Confirm termination of security dispatcher console session?', [
      { text: 'ABORT', style: 'cancel' },
      { text: 'TERMINATE', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);
  };

  const STATS = [
    { label: 'REPORTS FILED', value: user?.reportCount ?? 0, icon: 'clipboard-pulse-outline', color: Colors.primaryLight },
    { label: 'SAFETY RATING', value: `${user?.safetyScore ?? 0}%`, icon: 'shield-check-outline', color: Colors.safe },
    { label: 'SIGNALS VERIFIED', value: 14, icon: 'radar', color: Colors.warning },
  ];

  const SETTINGS_ROWS: { icon: string; label: string; value: boolean; onToggle: (v: boolean) => void }[] = [
    {
      icon: 'brightness-4',
      label: 'Futuristic Dark Interface',
      value: settings.darkMode,
      onToggle: (_v: boolean) => { dispatch(toggleDarkMode()); },
    },
    {
      icon: 'radar',
      label: 'Telemetry Broadcasts',
      value: settings.notifications,
      onToggle: (_v: boolean) => { dispatch(toggleNotifications()); },
    },
    {
      icon: 'crosshairs-gps',
      label: 'Satellite Coordinate Tracking',
      value: settings.locationSharing,
      onToggle: (_v: boolean) => { dispatch(toggleLocationSharing()); },
    },
  ];

  return (
    <View style={styles.container}>
      <AppHeader title="SECURITY PROFILE" subtitle="Operator security credentials & logs" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Safety Officer Avatar Credential Card */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarOuter}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{user?.avatar ?? 'AJ'}</Text>
            </View>
          </View>
          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.userName}>{user?.name?.toUpperCase()}</Text>
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>OBSERVER RANK III</Text>
              </View>
            </View>
            <Text style={styles.userEmail}>{user?.email?.toLowerCase()}</Text>
            <View style={styles.memberBadge}>
              <Icon name="shield-lock-outline" size={13} color={Colors.primaryLight} />
              <Text style={styles.memberText}>Operational since {new Date(user?.createdAt || Date.now()).getFullYear()}</Text>
            </View>
          </View>
        </View>

        {/* Tactical statistics widgets */}
        <View style={styles.statsRow}>
          {STATS.map((stat, i) => (
            <View key={i} style={[styles.statCard, { borderColor: `${stat.color}30` }]}>
              <Icon name={stat.icon} size={22} color={stat.color} />
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Safety Accomplishments Meter */}
        <Text style={styles.sectionTitle}>GUARDIAN ACCOMPLISHMENTS</Text>
        <View style={styles.achievementPanel}>
          <View style={styles.achievementHeader}>
            <Icon name="star-circle-outline" size={22} color={Colors.safe} />
            <View style={{ flex: 1 }}>
              <Text style={styles.achievementTitle}>COMMUNITY SENTINEL STATUS</Text>
              <Text style={styles.achievementDesc}>Earned for submitting 10+ verified safety reports.</Text>
            </View>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: '85%', backgroundColor: Colors.safe }]} />
          </View>
          <View style={styles.progressLabelRow}>
            <Text style={styles.progressText}>XP: 8,500 / 10,000</Text>
            <Text style={styles.progressText}>LEVEL 4</Text>
          </View>
        </View>

        {/* Settings switches lists */}
        <Text style={styles.sectionTitle}>CONSOLE SETTINGS</Text>
        <View style={styles.settingsCard}>
          {SETTINGS_ROWS.map((row, i) => (
            <View key={i} style={[styles.settingRow, i < SETTINGS_ROWS.length - 1 && styles.settingBorder]}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIconBox}>
                  <Icon name={row.icon} size={18} color={Colors.primaryLight} />
                </View>
                <Text style={styles.settingLabel}>{row.label}</Text>
              </View>
              <Switch
                value={row.value}
                onValueChange={row.onToggle}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={row.value ? Colors.white : Colors.textMuted}
              />
            </View>
          ))}
        </View>

        {/* Security Logs information references */}
        <Text style={styles.sectionTitle}>DISPATCH DOCUMENTATION</Text>
        <View style={styles.settingsCard}>
          {[
            { icon: 'phone-outline', label: user?.phone ?? '', color: Colors.textSecondary },
            { icon: 'information-outline', label: 'OPERATIONAL PROTOCOLS MANUAL', color: Colors.primaryLight },
            { icon: 'help-circle-outline', label: 'SECURE DISPATCH SUPPORT', color: Colors.primaryLight },
            { icon: 'shield-lock-outline', label: 'PRIVACY CONTROL STANDARDS', color: Colors.primaryLight },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.settingRow, i < 3 && styles.settingBorder]}
              activeOpacity={0.75}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIconBox}>
                  <Icon name={item.icon} size={18} color={Colors.primaryLight} />
                </View>
                <Text style={[styles.settingLabel, { color: item.color }]}>{item.label}</Text>
              </View>
              <Icon name="chevron-right" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Session Disconnection */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Icon name="power" size={20} color={Colors.dangerLight} />
          <Text style={styles.logoutText}>TERMINATE OPERATIONS SESSION</Text>
        </TouchableOpacity>

        <Text style={styles.version}>SECURE CONSOLE v1.0.0 • SHIELD VERIFIED 🛡️</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 100 },

  // Avatar card
  avatarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadows.card,
    gap: Spacing.md,
  },
  avatarOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: '900', color: Colors.white, letterSpacing: 1 },
  userInfo: { flex: 1, gap: 2 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  userName: { fontSize: 16, fontWeight: '900', color: Colors.white, letterSpacing: 0.5 },
  rankBadge: {
    backgroundColor: 'rgba(0, 242, 254, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(0, 242, 254, 0.25)',
  },
  rankText: { fontSize: 8, fontWeight: '900', color: Colors.primaryLight, letterSpacing: 0.5 },
  userEmail: { fontSize: 11, fontWeight: '600', color: Colors.textMuted },
  memberBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  memberText: { fontSize: 10, fontWeight: '700', color: Colors.primaryLight, letterSpacing: 0.5 },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    marginTop: Spacing.xs,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
  },
  statValue: { fontSize: 20, fontWeight: '900', letterSpacing: 0.5 },
  statLabel: { fontSize: 9, fontWeight: '800', color: Colors.textMuted, textAlign: 'center', letterSpacing: 0.5, marginTop: 2 },

  // Accomplishments
  achievementPanel: {
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  achievementTitle: { fontSize: 12, fontWeight: '900', color: Colors.white, letterSpacing: 1 },
  achievementDesc: { fontSize: 11, color: Colors.textSecondary, lineHeight: 15, fontWeight: '500' },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(28, 46, 84, 0.3)',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: { fontSize: 9, fontWeight: '800', color: Colors.textMuted, letterSpacing: 0.5 },

  // Settings lists
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  settingsCard: {
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
  },
  settingBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(28, 46, 84, 0.4)' },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  settingIconBox: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(0, 242, 254, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  settingLabel: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, letterSpacing: 0.2 },

  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 0, 85, 0.25)',
    marginBottom: Spacing.md,
  },
  logoutText: { fontSize: 12, fontWeight: '900', color: Colors.dangerLight, letterSpacing: 1.5 },
  version: { fontSize: 9, fontWeight: '800', color: Colors.textMuted, textAlign: 'center', letterSpacing: 1 },
});

export default ProfileScreen;
