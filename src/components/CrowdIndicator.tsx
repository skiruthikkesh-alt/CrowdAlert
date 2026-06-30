import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Typography } from '../theme';
import { getCrowdLevelColor, getCrowdLevelBg, getCrowdLevelLabel } from '../utils/helpers';
import type { CrowdLevel } from '../data/types';

type CrowdIndicatorProps = {
  level: CrowdLevel;
  density: number;
  location?: string;
  compact?: boolean;
};

const CrowdIndicator: React.FC<CrowdIndicatorProps> = ({
  level,
  density,
  location,
  compact = false,
}) => {
  const color = getCrowdLevelColor(level);
  const bg = getCrowdLevelBg(level);
  const label = getCrowdLevelLabel(level);

  if (compact) {
    return (
      <View style={[styles.badge, { backgroundColor: bg, borderColor: `${color}40` }]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={[styles.badgeText, { color }]}>{label}</Text>
      </View>
    );
  }

  // Segmented progress (10 slots)
  const activeSegments = Math.round(density / 10);

  return (
    <View style={[styles.container, { backgroundColor: 'rgba(17, 28, 54, 0.65)', borderColor: `${color}35` }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {location && <Text style={styles.location}>{location.toUpperCase()}</Text>}
          <Text style={[styles.levelLabel, { color }]}>{label} DENSITY</Text>
        </View>
        <View style={[styles.percentageBox, { borderColor: color, backgroundColor: `${color}15` }]}>
          <Text style={[styles.percentageText, { color }]}>{density}%</Text>
        </View>
      </View>

      {/* LED segments */}
      <View style={styles.ledBar}>
        {Array.from({ length: 10 }).map((_, idx) => {
          const isActive = idx < activeSegments;
          return (
            <View
              key={idx}
              style={[
                styles.ledSegment,
                {
                  backgroundColor: isActive ? color : 'rgba(28, 46, 84, 0.3)',
                  borderColor: isActive ? `${color}60` : 'transparent',
                  borderWidth: isActive ? 1 : 0,
                  shadowColor: color,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: isActive ? 0.6 : 0,
                  shadowRadius: isActive ? 4 : 0,
                },
              ]}
            />
          );
        })}
      </View>

      {/* Detailed metrics footer */}
      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Flow Velocity: {density > 80 ? '0.3 m/s (Congested)' : '1.2 m/s (Active)'}</Text>
        <Text style={[styles.footerText, { color: color }]}>● Live Telemetry</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    gap: 2,
  },
  location: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1.5,
  },
  levelLabel: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  percentageBox: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentageText: {
    fontSize: 18,
    fontWeight: '900',
  },
  ledBar: {
    flexDirection: 'row',
    gap: 4,
    height: 14,
    width: '100%',
  },
  ledSegment: {
    flex: 1,
    height: '100%',
    borderRadius: 3,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(28, 46, 84, 0.4)',
    paddingTop: Spacing.sm,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});

export default CrowdIndicator;
