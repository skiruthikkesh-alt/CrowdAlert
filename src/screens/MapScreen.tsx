import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  Dimensions,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../navigation/MainTabNavigator';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import SafetyMap from '../components/SafetyMap';
import CrowdIndicator from '../components/CrowdIndicator';
import AppHeader from '../components/AppHeader';
import { useAppSelector } from '../store';
import { selectSelectedVenue } from '../store/slices/venueSlice';
import { VenueItem } from '../data/mockVenues';
import type { CrowdZone } from '../data/mockAlerts';
import type { CrowdLevel } from '../data/types';
import { Colors, Spacing, BorderRadius, Shadows } from '../theme';
import { getCrowdLevelColor } from '../utils/helpers';
import geolocationService from '../services/geolocationService';

type Props = BottomTabScreenProps<MainTabParamList, 'Map'>;

const { width } = Dimensions.get('window');

// Generate deterministic coordinates for mapping mock venue zones on tactical sonar rings
const mapVenueZonesToCrowdZones = (venue: VenueItem | null): CrowdZone[] => {
  if (!venue) return [];
  const positions = [
    { x: 0.30, y: 0.32, radius: 46 }, // Top Left Zone
    { x: 0.72, y: 0.34, radius: 52 }, // Top Right Zone
    { x: 0.50, y: 0.70, radius: 48 }, // Bottom Center Zone
    { x: 0.22, y: 0.72, radius: 42 }, // Backup coordinate
  ];

  return venue.zones.map((zone, index) => {
    const pos = positions[index % positions.length];
    
    // Safety levels as per user rules:
    // Red   = 80-100%
    // Orange = 60-79%
    // Green  = below 60%
    let level: CrowdLevel = 'low';
    if (zone.density >= 80) level = 'critical';
    else if (zone.density >= 60) level = 'high';
    else if (zone.density >= 40) level = 'moderate';

    return {
      id: `${venue.id}_zone_${index}`,
      name: zone.name,
      level,
      density: zone.density,
      x: pos.x,
      y: pos.y,
      radius: pos.radius,
    };
  });
};

const MapScreen: React.FC<Props> = ({ navigation }) => {
  const selectedVenue = useAppSelector(selectSelectedVenue);
  const user = useAppSelector(state => state.auth.user);
  const crowdZones = mapVenueZonesToCrowdZones(selectedVenue);
  const [selectedZone, setSelectedZone] = useState<CrowdZone | null>(null);
  const [activeTab, setActiveTab] = useState<'radar' | 'geo'>('radar');

  // Keep selected zone updated when selected venue changes
  useEffect(() => {
    if (crowdZones.length > 0) {
      setSelectedZone(crowdZones[0]);
    } else {
      setSelectedZone(null);
    }
  }, [selectedVenue]);

  // Navigate to external map app
  const openExternalMap = async () => {
    if (!selectedVenue) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${selectedVenue.latitude},${selectedVenue.longitude}`;
    try {
      await Linking.openURL(url);
    } catch (err) {
      Alert.alert('Navigation Error', 'Could not open maps link in browser or map app.');
    }
  };

  if (!selectedVenue) {
    return (
      <View style={styles.container}>
        <AppHeader 
          title="SECTOR RADAR" 
          subtitle="SYSTEM STANDBY MODE" 
        />
        <View style={styles.noVenueContainer}>
          <View style={styles.noVenueCard}>
            <View style={styles.noVenueGlow} />
            <View style={styles.noVenueIconWrap}>
              <Icon name="radar" size={38} color="#A78BFA" />
            </View>
            <Text style={styles.noVenueTitle}>CHOOSE A VENUE FIRST</Text>
            <Text style={styles.noVenueDesc}>
              Radar telemetry & tactical sonar coordinate mapping are offline. Select a venue from the control center to start monitoring live sectors.
            </Text>
            <TouchableOpacity
              style={styles.noVenueBtn}
              onPress={() => navigation.navigate('Home')}
              activeOpacity={0.8}>
              <Icon name="home-outline" size={16} color={Colors.white} />
              <Text style={styles.noVenueBtnText}>GO TO CONTROL CENTER</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // Calculate live user distance & ETA if mock GPS is active
  const userLat = user?.latitude ?? 34.0522;
  const userLng = user?.longitude ?? -118.2437;
  const distanceKm = geolocationService.calculateDistance(
    userLat,
    userLng,
    selectedVenue.latitude,
    selectedVenue.longitude
  );
  
  // ETA assuming ~40km/h urban speed
  const etaMins = Math.max(2, Math.round((distanceKm / 40) * 60));
  
  // Highlight color based on dynamic crowd level
  const statusColor = selectedVenue.crowdLevel === 'critical' 
    ? Colors.danger 
    : selectedVenue.crowdLevel === 'high' 
    ? Colors.warning 
    : Colors.safe;

  return (
    <View style={styles.container}>
      <AppHeader 
        title="SECTOR RADAR" 
        subtitle={`${selectedVenue.label.toUpperCase()} TELEMETRY DECK`} 
      />

      {/* Segmented Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'radar' && styles.activeTabButton]}
          onPress={() => setActiveTab('radar')}
          activeOpacity={0.8}>
          <Icon name="radar" size={16} color={activeTab === 'radar' ? Colors.white : Colors.textMuted} />
          <Text style={[styles.tabText, activeTab === 'radar' && styles.activeTabText]}>RADAR MAPPING</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'geo' && styles.activeTabButton]}
          onPress={() => setActiveTab('geo')}
          activeOpacity={0.8}>
          <Icon name="map-marker-radius" size={16} color={activeTab === 'geo' ? Colors.white : Colors.textMuted} />
          <Text style={[styles.tabText, activeTab === 'geo' && styles.activeTabText]}>GEO LIVE LOCATION</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'radar' ? (
          <>
            {/* Tactical Map */}
            <SafetyMap zones={crowdZones} venueName={selectedVenue.label} />
            
            {/* Selected zone detail HUD panel */}
            {selectedZone && (
              <View style={[styles.detailCard, { borderColor: getCrowdLevelColor(selectedZone.level) }]}>
                <Text style={styles.detailTitle}>📍 RADAR BEACON: {selectedZone.name.toUpperCase()}</Text>
                
                <CrowdIndicator
                  level={selectedZone.level}
                  density={selectedZone.density}
                  location={selectedZone.name}
                />
                
                <View style={styles.safetyTip}>
                  <Icon name="radar" size={20} color={Colors.primaryLight} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.safetyTipLabel}>SYSTEM INSTRUCTIONS:</Text>
                    <Text style={styles.safetyTipText}>
                      {selectedZone.level === 'critical' || selectedZone.level === 'high'
                        ? 'AVOID AREA. Crowd density exceeds safety threshold limits. Reroute via outer corridors.'
                        : selectedZone.level === 'moderate'
                        ? 'PROCEED WITH CAUTION. Elevating occupant levels. Maintain low dwell times.'
                        : 'ZONE STATUS NOMINAL. Normal traffic flows recorded. Safety index satisfies threshold criteria.'}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Zones Telemetry Feed */}
            <Text style={styles.sectionTitle}>SECTOR COORDINATES INDEX</Text>
            <View style={styles.zonesList}>
              {crowdZones.map(zone => {
                const color = getCrowdLevelColor(zone.level);
                const isSelected = selectedZone && selectedZone.id === zone.id;
                return (
                  <TouchableOpacity
                    key={zone.id}
                    style={[
                      styles.zoneCard,
                      isSelected && { borderColor: color, backgroundColor: 'rgba(17, 28, 54, 0.85)' },
                    ]}
                    onPress={() => setSelectedZone(zone)}
                    activeOpacity={0.8}>
                    <View style={[styles.zoneColorDot, { backgroundColor: color, shadowColor: color }]} />
                    <View style={styles.zoneInfo}>
                      <Text style={styles.zoneName}>{zone.name.toUpperCase()}</Text>
                      <Text style={styles.zoneDensity}>Occupancy: {zone.density}% • Live status</Text>
                    </View>
                    <CrowdIndicator level={zone.level} density={zone.density} compact />
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        ) : (
          <>
            {/* Geo Live Location mock map layout */}
            <View style={styles.geoMapFrame}>
              {/* Decorative grid pattern */}
              <View style={styles.geoGridPattern}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <View key={`h_${i}`} style={[styles.geoGridLineH, { top: `${(100 / 8) * i}%` }]} />
                ))}
                {Array.from({ length: 8 }).map((_, i) => (
                  <View key={`v_${i}`} style={[styles.geoGridLineV, { left: `${(100 / 8) * i}%` }]} />
                ))}
              </View>

              {/* Mock Road vectors */}
              <View style={[styles.geoRoad, { top: '35%', left: 0, right: 0, height: 26, transform: [{ rotate: '-8deg' }] }]} />
              <View style={[styles.geoRoad, { top: 0, bottom: 0, left: '60%', width: 22, transform: [{ rotate: '15deg' }] }]} />
              <View style={[styles.geoRoad, { top: '75%', left: 0, right: 0, height: 18, transform: [{ rotate: '4deg' }] }]} />

              {/* Road name labels */}
              <Text style={[styles.geoRoadLabel, { top: '37%', left: '10%', transform: [{ rotate: '-8deg' }] }]}>W Sunset Blvd</Text>
              <Text style={[styles.geoRoadLabel, { top: '45%', left: '65%', transform: [{ rotate: '105deg' }] }]}>N Figueroa St</Text>
              <Text style={[styles.geoRoadLabel, { top: '77%', left: '30%', transform: [{ rotate: '4deg' }] }]}>Wilshire Blvd</Text>

              {/* Dotted path route connector */}
              <View style={styles.routePathContainer}>
                <View style={[styles.routePathDot, { bottom: '22%', left: '26%' }]} />
                <View style={[styles.routePathDot, { bottom: '30%', left: '33%' }]} />
                <View style={[styles.routePathDot, { bottom: '38%', left: '40%' }]} />
                <View style={[styles.routePathDot, { bottom: '46%', left: '47%' }]} />
                <View style={[styles.routePathDot, { bottom: '54%', left: '54%' }]} />
                <View style={[styles.routePathDot, { bottom: '62%', left: '61%' }]} />
                <View style={[styles.routePathDot, { bottom: '70%', left: '68%' }]} />
              </View>

              {/* Pulse ripple circles under target */}
              <View style={[styles.targetPulseCircle, { borderColor: statusColor, top: '20%', left: '68%' }]} />
              <View style={[styles.targetPulseCircleInner, { borderColor: statusColor, top: '24%', left: '72%' }]} />

              {/* User Beacon Pin (Blue) */}
              <View style={[styles.beaconPin, { bottom: '15%', left: '20%' }]}>
                <View style={styles.userBeaconDot} />
                <View style={styles.userBeaconPulse} />
                <View style={styles.beaconLabelContainer}>
                  <Text style={styles.beaconLabel}>MY POSITION</Text>
                </View>
              </View>

              {/* Venue Destination Pin (Primary category color) */}
              <View style={[styles.beaconPin, { top: '20%', left: '72%' }]}>
                <View style={[styles.targetBeaconDot, { backgroundColor: statusColor }]} />
                <View style={styles.beaconLabelContainer}>
                  <Text style={[styles.beaconLabel, { color: statusColor, fontWeight: '900' }]}>
                    📍 {selectedVenue.label.toUpperCase()}
                  </Text>
                </View>
              </View>
            </View>

            {/* Geographical Telemetry Detail Card */}
            <View style={[styles.geoDetailCard, { borderColor: `${statusColor}40` }]}>
              <View style={styles.geoDetailRow}>
                <View style={[styles.geoIconBox, { backgroundColor: `${statusColor}18` }]}>
                  <Text style={{ fontSize: 26 }}>{selectedVenue.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.geoVenueLabel, { color: selectedVenue.color }]}>
                    {selectedVenue.label.toUpperCase()}
                  </Text>
                  <Text style={styles.geoAddressText}>{selectedVenue.address}</Text>
                </View>
              </View>

              <View style={styles.geoMetricsRow}>
                <View style={styles.geoMetricCol}>
                  <Text style={styles.geoMetricVal}>{distanceKm.toFixed(1)} km</Text>
                  <Text style={styles.geoMetricLabel}>TOTAL DISTANCE</Text>
                </View>
                <View style={styles.geoMetricDivider} />
                <View style={styles.geoMetricCol}>
                  <Text style={styles.geoMetricVal}>{etaMins} mins</Text>
                  <Text style={styles.geoMetricLabel}>ESTIMATED TIME</Text>
                </View>
                <View style={styles.geoMetricDivider} />
                <View style={styles.geoMetricCol}>
                  <Text style={[styles.geoMetricVal, { color: statusColor }]}>
                    {selectedVenue.crowdLevel.toUpperCase()}
                  </Text>
                  <Text style={styles.geoMetricLabel}>CROWD STATUS</Text>
                </View>
              </View>

              {/* Action Button: Opens actual Map client with coordinates */}
              <TouchableOpacity 
                style={[styles.geoNavButton, { backgroundColor: '#7C3AED' }]}
                onPress={openExternalMap}
                activeOpacity={0.8}>
                <Icon name="google-maps" size={18} color={Colors.white} />
                <Text style={styles.geoNavBtnText}>NAVIGATE VIA GOOGLE MAPS</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 100 },

  // Segmented control style
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.lg,
    padding: 4,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
  },
  activeTabButton: {
    backgroundColor: '#7C3AED',
  },
  tabText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 1.2,
  },
  activeTabText: {
    color: Colors.white,
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  zonesList: { gap: Spacing.sm, marginBottom: Spacing.lg },
  zoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  zoneColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 3,
  },
  zoneInfo: { flex: 1 },
  zoneName: { fontSize: 13, fontWeight: '800', color: Colors.white, letterSpacing: 0.5 },
  zoneDensity: { fontSize: 11, fontWeight: '500', color: Colors.textMuted, marginTop: 2 },
  
  detailCard: {
    backgroundColor: 'rgba(17, 28, 54, 0.55)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadows.card,
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  detailTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 1.5,
  },
  safetyTip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: 'rgba(0, 242, 254, 0.08)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.15)',
  },
  safetyTipLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 1,
    marginBottom: 2,
  },
  safetyTipText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    fontWeight: '500',
  },
  
  // Standby landing state styles
  noVenueContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  noVenueCard: {
    backgroundColor: 'rgba(124, 58, 237, 0.07)',
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(124, 58, 237, 0.25)',
    padding: Spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
  },
  noVenueGlow: {
    position: 'absolute',
    top: -30,
    left: '50%',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(124, 58, 237, 0.18)',
  },
  noVenueIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(124, 58, 237, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(124, 58, 237, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  noVenueTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#A78BFA',
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  noVenueDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
    marginBottom: Spacing.lg,
  },
  noVenueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  noVenueBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 1.5,
  },

  // Geo Location Mock Map styles
  geoMapFrame: {
    height: 260,
    backgroundColor: '#0A0F1E',
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.06)',
    position: 'relative',
    overflow: 'hidden',
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  geoGridPattern: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  geoGridLineH: {
    position: 'absolute',
    left: 0, right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  geoGridLineV: {
    position: 'absolute',
    top: 0, bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  geoRoad: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.sm,
  },
  geoRoadLabel: {
    position: 'absolute',
    color: 'rgba(255, 255, 255, 0.2)',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
  },
  routePathContainer: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  routePathDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#7C3AED',
    opacity: 0.6,
  },
  targetPulseCircle: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    opacity: 0.15,
  },
  targetPulseCircleInner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    opacity: 0.3,
  },
  beaconPin: {
    position: 'absolute',
    alignItems: 'center',
  },
  userBeaconDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00E5FF',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  userBeaconPulse: {
    position: 'absolute',
    top: -4, left: -4,
    width: 20, height: 20,
    borderRadius: 10,
    backgroundColor: '#00E5FF',
    opacity: 0.3,
  },
  targetBeaconDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  beaconLabelContainer: {
    backgroundColor: 'rgba(3, 6, 15, 0.85)',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginTop: 4,
  },
  beaconLabel: {
    fontSize: 7,
    fontWeight: '900',
    color: '#00E5FF',
    letterSpacing: 0.5,
  },

  // Geo Details Box
  geoDetailCard: {
    backgroundColor: 'rgba(17, 28, 54, 0.55)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadows.card,
    gap: Spacing.md,
  },
  geoDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  geoIconBox: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geoVenueLabel: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  geoAddressText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    fontWeight: '500',
  },
  geoMetricsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(3, 6, 15, 0.35)',
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  geoMetricCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geoMetricVal: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.white,
    marginBottom: 2,
  },
  geoMetricLabel: {
    fontSize: 7,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 1.2,
  },
  geoMetricDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignSelf: 'center',
  },
  geoNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: BorderRadius.full,
    paddingVertical: 12,
    marginTop: 4,
  },
  geoNavBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 1.5,
  },
});

export default MapScreen;
