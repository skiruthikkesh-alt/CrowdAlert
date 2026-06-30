import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../navigation/MainTabNavigator';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AlertCard from '../components/AlertCard';
import AppHeader from '../components/AppHeader';
import { useAppSelector, useAppDispatch } from '../store';
import { markRead, markAllRead, selectVenueAlerts, selectUnreadAlertsCount } from '../store/slices/alertsSlice';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';
import type { AlertItem } from '../data/mockAlerts';

type FilterTab = 'all' | 'unread' | 'critical';

type Props = BottomTabScreenProps<MainTabParamList, 'Alerts'>;

const FILTER_TABS: { id: FilterTab; label: string; icon: string }[] = [
  { id: 'all', label: 'ALL SIGNALS', icon: 'radar' },
  { id: 'unread', label: 'ACTIVE LOGS', icon: 'bell-badge-outline' },
  { id: 'critical', label: 'CRITICAL', icon: 'alert-decagram-outline' },
];

const AlertsScreen: React.FC<Props> = () => {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector(selectVenueAlerts);
  const unreadCount = useAppSelector(selectUnreadAlertsCount);
  const [filter, setFilter] = useState<FilterTab>('all');

  const filtered = alerts.filter((a: AlertItem) => {
    if (filter === 'unread') return !a.read;
    if (filter === 'critical') return a.severity === 'critical';
    return true;
  });

  const handlePress = (alert: AlertItem) => {
    dispatch(markRead(alert.id));
  };

  const renderEmpty = () => (
    <View style={styles.empty}>
      <View style={styles.emptyIconBox}>
        <Icon name="radar" size={48} color={Colors.textMuted} />
      </View>
      <Text style={styles.emptyTitle}>NO THREATS RECORDED</Text>
      <Text style={styles.emptyText}>
        {filter === 'unread'
          ? 'Telemetry database indicates all unread safety logs cleared.'
          : filter === 'critical'
          ? 'No critical crowd threat vectors reported in this sector.'
          : 'Security signal channels currently report zero active anomalies.'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title="SAFETY BROADCST"
        subtitle={`${unreadCount} UNREAD HAZARD CHANNELS`}
        rightIcon="email-open-outline"
        onRightPress={() => dispatch(markAllRead(alerts.map(a => a.id)))}
      />

      {/* Filter Tabs HUD */}
      <View style={styles.filterRow}>
        {FILTER_TABS.map(tab => {
          const active = filter === tab.id;
          let activeColor = Colors.primaryLight;
          if (tab.id === 'critical') activeColor = Colors.danger;
          else if (tab.id === 'unread') activeColor = Colors.warning;

          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.filterTab,
                active && { backgroundColor: `${activeColor}15`, borderColor: activeColor },
              ]}
              onPress={() => setFilter(tab.id)}
              activeOpacity={0.8}>
              <Icon
                name={tab.icon}
                size={14}
                color={active ? activeColor : Colors.textMuted}
              />
              <Text style={[styles.filterLabel, active && { color: activeColor, fontWeight: '900' }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <AlertCard alert={item} onPress={handlePress} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  filterRow: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  filterTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  list: { paddingHorizontal: Spacing.md, paddingBottom: 100 },
  empty: { alignItems: 'center', paddingTop: 90, gap: 14, paddingHorizontal: Spacing.xl },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(28, 46, 84, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 2,
  },
  emptyText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    fontWeight: '500',
  },
});

export default AlertsScreen;
