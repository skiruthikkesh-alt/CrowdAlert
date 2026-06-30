import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../theme';
import { getSeverityColor, getSeverityBg } from '../utils/helpers';
import type { AlertItem } from '../data/mockAlerts';

type AlertCardProps = {
  alert: AlertItem;
  onPress?: (alert: AlertItem) => void;
};

const AlertCard: React.FC<AlertCardProps> = ({ alert, onPress }) => {
  const color = getSeverityColor(alert.severity);
  const bg = getSeverityBg(alert.severity);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress?.(alert)}
      style={[
        styles.card,
        !alert.read && styles.unread,
        { borderColor: !alert.read ? `${color}40` : Colors.border },
      ]}>
      {/* Left Accent indicator bar with glowing touch */}
      <View style={[styles.accentBar, { backgroundColor: color }]} />

      {/* Icon with glowing backdrop */}
      <View style={[styles.iconContainer, { backgroundColor: bg }]}>
        <Icon name={alert.icon} size={22} color={color} />
      </View>

      {/* Details pane */}
      <View style={styles.details}>
        <View style={styles.topHeader}>
          <Text style={[styles.title, !alert.read && { color: Colors.white }]} numberOfLines={1}>
            {alert.title}
          </Text>
          {!alert.read && (
            <View style={[styles.glowingDot, { backgroundColor: color, shadowColor: color }]} />
          )}
        </View>
        <Text style={styles.message} numberOfLines={2}>
          {alert.message}
        </Text>
        <View style={styles.metadataRow}>
          <View style={styles.metaItem}>
            <Icon name="map-marker-outline" size={13} color={Colors.textMuted} />
            <Text style={styles.metaLabel}>{alert.location}</Text>
          </View>
          <Text style={styles.divider}>•</Text>
          <View style={styles.metaItem}>
            <Icon name="clock-outline" size={13} color={Colors.textMuted} />
            <Text style={styles.metaLabel}>{alert.time}</Text>
          </View>
        </View>
      </View>

      {/* Action Indicator */}
      <View style={styles.chevronBox}>
        <Icon name="chevron-right" size={18} color={Colors.textMuted} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17, 28, 54, 0.7)',
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    borderWidth: 1.5,
    ...Shadows.card,
  },
  unread: {
    backgroundColor: 'rgba(26, 47, 74, 0.45)',
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  details: {
    flex: 1,
    paddingVertical: Spacing.md,
    gap: 4,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: Spacing.sm,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.2,
  },
  glowingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 3,
  },
  message: {
    fontSize: 13,
    fontWeight: '400',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  divider: {
    color: Colors.textMuted,
    fontSize: 10,
  },
  chevronBox: {
    paddingHorizontal: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AlertCard;
