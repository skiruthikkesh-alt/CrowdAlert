import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, BorderRadius, Spacing, Typography } from '../theme';
import type { ReportItem } from '../data/mockReports';

const STATUS_CONFIG = {
  pending: { color: Colors.warning, label: 'PENDING', icon: 'clock-outline' },
  in_review: { color: Colors.primary, label: 'IN REVIEW', icon: 'progress-clock' },
  resolved: { color: Colors.safe, label: 'RESOLVED', icon: 'check-circle' },
};

type ReportCardProps = {
  report: ReportItem;
};

const ReportCard: React.FC<ReportCardProps> = ({ report }) => {
  const statusCfg = STATUS_CONFIG[report.status];

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconBox, { backgroundColor: `${statusCfg.color}15` }]}>
          <Icon name={report.icon} size={20} color={statusCfg.color} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.category, { color: statusCfg.color }]}>
            {report.category.replace('_', ' ').toUpperCase()}
          </Text>
          <Text style={styles.time}>{report.time}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${statusCfg.color}15`, borderColor: `${statusCfg.color}40` }]}>
          <Icon name={statusCfg.icon} size={11} color={statusCfg.color} />
          <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
        </View>
      </View>
      <Text style={styles.description}>{report.description}</Text>
      <View style={styles.locationRow}>
        <Icon name="map-marker-outline" size={13} color={Colors.textMuted} />
        <Text style={styles.location}>{report.location}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(17, 28, 54, 0.5)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: 10 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerText: { flex: 1 },
  category: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  time: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.textMuted,
    marginTop: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  statusText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  description: {
    fontSize: 14,
    fontWeight: '400',
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  location: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
});

export default ReportCard;
