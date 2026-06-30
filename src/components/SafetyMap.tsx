import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors, BorderRadius, Typography, Spacing } from '../theme';
import { getCrowdLevelColor } from '../utils/helpers';
import type { CrowdZone } from '../data/mockAlerts';

const { width } = Dimensions.get('window');
const MAP_HEIGHT = 340;

type SafetyMapProps = {
  zones: CrowdZone[];
  userX?: number;
  userY?: number;
  venueName?: string;
};

const GRID_COLS = 6;
const GRID_ROWS = 5;

const SafetyMap: React.FC<SafetyMapProps> = ({
  zones,
  userX = 0.5,
  userY = 0.42,
  venueName,
}) => {
  const mapWidth = width - Spacing.md * 2;

  return (
    <View style={[styles.container, { width: mapWidth, height: MAP_HEIGHT }]}>
      {/* Grid Coordinates Lines & Index labels */}
      {Array.from({ length: GRID_ROWS }).map((_, rIdx) => (
        <View
          key={`row-line-${rIdx}`}
          style={[styles.gridLineH, { top: (MAP_HEIGHT / GRID_ROWS) * rIdx, width: mapWidth }]}
        />
      ))}
      {Array.from({ length: GRID_COLS }).map((_, cIdx) => (
        <View
          key={`col-line-${cIdx}`}
          style={[styles.gridLineV, { left: (mapWidth / GRID_COLS) * cIdx, height: MAP_HEIGHT }]}
        />
      ))}

      {/* Grid Coordinates Indices Labels (A1, B3 etc) */}
      {Array.from({ length: 3 }).map((_, r) =>
        Array.from({ length: 3 }).map((_, c) => {
          const rowLetter = String.fromCharCode(65 + r); // A, B, C
          const colNum = c + 1;
          const left = (mapWidth / 3) * c + 10;
          const top = (MAP_HEIGHT / 3) * r + 10;
          return (
            <Text key={`idx-${r}-${c}`} style={[styles.gridIndex, { left, top }]}>
              {rowLetter}{colNum}
            </Text>
          );
        })
      )}

      {/* Concentric Tactical Sonar Radar Rings */}
      <View style={[styles.radarRing, { width: 100, height: 100, borderRadius: 50, left: mapWidth / 2 - 50, top: MAP_HEIGHT / 2 - 50 }]} />
      <View style={[styles.radarRing, { width: 220, height: 220, borderRadius: 110, left: mapWidth / 2 - 110, top: MAP_HEIGHT / 2 - 110 }]} />
      <View style={[styles.radarRing, { width: 340, height: 340, borderRadius: 170, left: mapWidth / 2 - 170, top: MAP_HEIGHT / 2 - 170 }]} />

      {/* Compass Directions Overlay */}
      <Text style={[styles.compassText, { top: 6, left: mapWidth / 2 - 6 }]}>N</Text>
      <Text style={[styles.compassText, { bottom: 6, left: mapWidth / 2 - 6 }]}>S</Text>
      <Text style={[styles.compassText, { left: 6, top: MAP_HEIGHT / 2 - 8 }]}>W</Text>
      <Text style={[styles.compassText, { right: 6, top: MAP_HEIGHT / 2 - 8 }]}>E</Text>

      {/* Arena / Venue Outline */}
      <View
        style={[
          styles.venueOutline,
          {
            left: mapWidth * 0.28,
            top: MAP_HEIGHT * 0.26,
            width: mapWidth * 0.44,
            height: MAP_HEIGHT * 0.48,
          },
        ]}
      >
        <Text style={styles.venueText}>
          {venueName ? `${venueName.toUpperCase()} SECTOR` : 'STADIUM MAIN BOWL'}
        </Text>
      </View>

      {/* Crowd zones (Heatmaps) */}
      {zones.map(zone => {
        const color = getCrowdLevelColor(zone.level);
        const cx = zone.x * mapWidth;
        const cy = zone.y * MAP_HEIGHT;
        const r = zone.radius;

        return (
          <View key={zone.id}>
            {/* Sector Boundary outer lines */}
            <View
              style={[
                styles.zoneGlow,
                {
                  left: cx - r * 1.3,
                  top: cy - r * 1.3,
                  width: r * 2.6,
                  height: r * 2.6,
                  borderRadius: r * 1.3,
                  backgroundColor: `${color}06`,
                  borderWidth: 1,
                  borderColor: `${color}20`,
                  borderStyle: 'dashed',
                },
              ]}
            />
            {/* Core glowing region */}
            <View
              style={[
                styles.zoneCore,
                {
                  left: cx - r,
                  top: cy - r,
                  width: r * 2,
                  height: r * 2,
                  borderRadius: r,
                  backgroundColor: `${color}18`,
                  borderColor: color,
                },
              ]}
            />
            {/* Technical HUD Label */}
            <View
              style={[
                styles.zoneLabel,
                { left: cx - 40, top: cy - 10 },
              ]}>
              <Text style={[styles.zoneLabelName, { color }]}>{zone.name.toUpperCase()}</Text>
              <Text style={[styles.zoneLabelDensity, { color }]}>{zone.density}%</Text>
            </View>
          </View>
        );
      })}

      {/* Glowing Radar Sweep Line */}
      <View style={[styles.radarSweep, { width: mapWidth / 2, left: mapWidth / 2 }]} />

      {/* User Location indicator */}
      <View
        style={[
          styles.userOuter,
          {
            left: userX * mapWidth - 16,
            top: userY * MAP_HEIGHT - 16,
          },
        ]}>
        <View style={styles.userInner} />
      </View>

      {/* Tech Status HUD overlay (Top-Left) */}
      <View style={styles.techHUDLeft}>
        <Text style={styles.hudText}>RADAR: ACTIVE</Text>
        <Text style={styles.hudText}>FREQ: 5.8 GHZ</Text>
      </View>

      {/* Tech Status HUD overlay (Top-Right) */}
      <View style={styles.techHUDRight}>
        <Text style={styles.hudText}>RESOL: HIGH</Text>
        <Text style={[styles.hudText, { color: Colors.primaryLight }]}>GPS: CONNECTED</Text>
      </View>

      {/* Legend Overlay */}
      <View style={styles.legend}>
        {[
          { color: Colors.safe, label: 'SAFE' },
          { color: Colors.warning, label: 'WARN' },
          { color: Colors.danger, label: 'CRIT' },
        ].map(item => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={[styles.legendText, { color: item.color }]}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#030712', // Pure obsidian back to maximize contrast
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.border,
    position: 'relative',
  },
  gridLineH: { position: 'absolute', height: 1, backgroundColor: 'rgba(28, 46, 84, 0.25)' },
  gridLineV: { position: 'absolute', width: 1, backgroundColor: 'rgba(28, 46, 84, 0.25)' },
  gridIndex: {
    position: 'absolute',
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(169, 183, 206, 0.15)',
    fontFamily: 'monospace',
  },
  radarRing: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.08)',
  },
  compassText: {
    position: 'absolute',
    fontSize: 10,
    fontWeight: '900',
    color: 'rgba(0, 242, 254, 0.3)',
    fontFamily: 'monospace',
  },
  venueOutline: {
    position: 'absolute',
    borderRadius: 80,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(0, 242, 254, 0.15)',
    backgroundColor: 'rgba(11, 37, 69, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  venueText: {
    fontSize: 8,
    fontWeight: '900',
    color: 'rgba(0, 242, 254, 0.25)',
    letterSpacing: 2,
    textAlign: 'center',
  },
  zoneGlow: { position: 'absolute' },
  zoneCore: {
    position: 'absolute',
    borderWidth: 1.5,
  },
  zoneLabel: {
    position: 'absolute',
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(3, 7, 18, 0.8)',
    borderRadius: 4,
    paddingVertical: 2,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  zoneLabelName: { fontSize: 8, fontWeight: '900', textAlign: 'center', letterSpacing: 0.5 },
  zoneLabelDensity: { fontSize: 8, fontWeight: '900', textAlign: 'center', marginTop: 1 },
  radarSweep: {
    position: 'absolute',
    height: 1.5,
    top: MAP_HEIGHT / 2,
    backgroundColor: 'rgba(0, 242, 254, 0.3)',
    transform: [{ rotate: '45deg' }],
    opacity: 0.5,
  },
  userOuter: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 242, 254, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primaryLight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 5,
  },
  userInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primaryLight,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  techHUDLeft: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    alignItems: 'flex-end',
    gap: 1,
  },
  techHUDRight: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    gap: 1,
  },
  hudText: {
    fontSize: 8,
    fontWeight: '800',
    color: Colors.textMuted,
    fontFamily: 'monospace',
    letterSpacing: 0.8,
  },
  legend: {
    position: 'absolute',
    bottom: Spacing.sm,
    left: Spacing.sm,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: 'rgba(6, 11, 22, 0.85)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
  legendText: { fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
});

export default SafetyMap;
