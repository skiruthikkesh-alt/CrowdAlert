import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  FlatList,
  Modal,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../navigation/MainTabNavigator';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppSelector, useAppDispatch } from '../store';
import { setSelectedVenueId, tickSimulation, selectSelectedVenue } from '../store/slices/venueSlice';
import { selectVenueAlerts, selectUnreadAlertsCount } from '../store/slices/alertsSlice';
import AlertCard from '../components/AlertCard';
import CrowdIndicator from '../components/CrowdIndicator';
import AppHeader from '../components/AppHeader';
import { VENUE_LIST, VenueItem } from '../data/mockVenues';
import { AlertItem } from '../data/mockAlerts';
import { Colors, Spacing, BorderRadius } from '../theme';

const { width } = Dimensions.get('window');

type Props = BottomTabScreenProps<MainTabParamList, 'Home'>;

type QuickAction = {
  icon: string;
  label: string;
  color: string;
  bg: string;
  tab?: keyof MainTabParamList;
};

const QUICK_ACTIONS: QuickAction[] = [
  { icon: 'map-marker-radius', label: 'RADAR MAP', color: '#A78BFA', bg: 'rgba(124, 58, 237, 0.10)', tab: 'Map' },
  { icon: 'alert-circle-outline', label: 'REPORT ISSUE', color: Colors.warningLight, bg: 'rgba(255, 109, 0, 0.08)', tab: 'Report' },
  { icon: 'phone-alert', label: 'EMERGENCY SOS', color: Colors.dangerLight, bg: 'rgba(255, 23, 68, 0.08)', tab: 'Emergency' },
  { icon: 'bell-outline', label: 'SAFETY FEED', color: Colors.safeLight, bg: 'rgba(0, 230, 118, 0.08)', tab: 'Alerts' },
];

// Accent violet palette for the home page theme
const VIOLET = '#7C3AED';
const VIOLET_LIGHT = '#A78BFA';
const VIOLET_DIM = 'rgba(124, 58, 237, 0.15)';

// Derive color DIRECTLY from the displayed crowd percentage
// so the colour always matches the number shown, with no mismatch.
const pctColor = (pct: number): string => {
  if (pct >= 80) return Colors.danger;   // 🔴 Red
  if (pct >= 60) return Colors.warning;  // 🟠 Orange
  return Colors.safe;                    // 🟢 Green
};

// ── Component ────────────────────────────────────────
const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const alerts = useAppSelector(selectVenueAlerts);
  const unread = useAppSelector(selectUnreadAlertsCount);
  const recentAlerts = alerts.slice(0, 3);

  const selectedVenue = useAppSelector(selectSelectedVenue); // null until user picks
  const venuesLive = useAppSelector(s => s.venue.venuesLive);
  const [venuePickerVisible, setVenuePickerVisible] = useState(false);

  const selectVenue = (v: VenueItem) => {
    dispatch(setSelectedVenueId(v.id));
  };

  const [secondsAgo, setSecondsAgo] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Simulation engine: fires every 8 seconds for ALL venues ──
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (secondsRef.current) clearInterval(secondsRef.current);

    // Seconds-since-update counter
    secondsRef.current = setInterval(() => {
      setSecondsAgo(s => s + 1);
    }, 1000);

    // Main crowd update cycle
    intervalRef.current = setInterval(() => {
      setIsUpdating(true);
      setTimeout(() => {
        dispatch(tickSimulation());
        setSecondsAgo(0);
        setIsUpdating(false);
      }, 400);
    }, 8000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (secondsRef.current) clearInterval(secondsRef.current);
    };
  }, [dispatch]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'MORNING';
    if (h < 17) return 'AFTERNOON';
    return 'EVENING';
  };

  const live = selectedVenue ? (venuesLive[selectedVenue.id] || {
    zones: selectedVenue.zones.map(z => ({ ...z })),
    safeIndex: selectedVenue.safeIndex,
    crowdLevel: selectedVenue.crowdLevel,
  }) : null;
  const liveCrowdPct = live ? 100 - live.safeIndex : 0;
  const levelColor = live ? pctColor(liveCrowdPct) : VIOLET;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <AppHeader
        title="CONTROL CENTER"
        subtitle={`GOOD ${greeting()} • ${user?.name?.split(' ')[0].toUpperCase() ?? 'OPERATOR'}`}
        rightIcon="bell-ring-outline"
        onRightPress={() => navigation.navigate('Alerts')}
        rightBadge={unread}
      />

      {/* ── Scrolling Marquee Ticker ── */}
      <View style={styles.tickerContainer}>
        <Icon name="broadcast" size={14} color={VIOLET_LIGHT} style={{ marginRight: 6 }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tickerContent}>
          <Text style={[styles.tickerText, { color: VIOLET_LIGHT }]}>
            {selectedVenue
              ? `⚡ SHIELD CORE V1.0 ACTIVE  •  RADAR: OPERATIONAL  •  ${selectedVenue.label.toUpperCase()} FEED LIVE  •  STAY AWARE. STAY SAFE.  •`
              : '🔮 URBANEX CROWD INTELLIGENCE  •  SELECT A VENUE TO BEGIN MONITORING  •  ALL SECTORS ON STANDBY  •'}
          </Text>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ════════════════════════════════
            VENUE CATEGORY SELECTOR
        ════════════════════════════════ */}
        <View style={styles.venueSection}>
          <View style={styles.venueTitleRow}>
            <Text style={styles.sectionTitle}>📍 SELECT VENUE CATEGORY</Text>
            <TouchableOpacity
              style={styles.allVenuesBtn}
              onPress={() => setVenuePickerVisible(true)}>
              <Text style={styles.allVenuesBtnText}>ALL VENUES ▾</Text>
            </TouchableOpacity>
          </View>

          {/* Horizontal scrollable venue pills */}
          <FlatList
            data={VENUE_LIST}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.venuePillList}
            renderItem={({ item }) => {
              const isActive = selectedVenue?.id === item.id;
              const itemLive = venuesLive[item.id] || { zones: item.zones.map(z => ({ ...z })), safeIndex: item.safeIndex, crowdLevel: item.crowdLevel };
              const itemCrowdPercentage = 100 - itemLive.safeIndex;
              const itemColor = pctColor(itemCrowdPercentage);

              return (
                <TouchableOpacity
                  onPress={() => selectVenue(item)}
                  activeOpacity={0.8}
                  style={[
                    styles.venuePill,
                    isActive && {
                      backgroundColor: `${item.color}18`,
                      borderColor: item.color,
                    },
                  ]}>
                  <Text style={styles.venuePillEmoji}>{item.emoji}</Text>
                  <Text
                    style={[
                      styles.venuePillLabel,
                      isActive && { color: item.color, fontWeight: '900' },
                    ]}>
                    {item.label}
                  </Text>
                  {isActive && (
                    <View style={[styles.pillBadge, { backgroundColor: `${itemColor}20` }]}>
                      <Text style={[styles.pillBadgeText, { color: itemColor }]}>
                        {itemCrowdPercentage}%
                      </Text>
                    </View>
                  )}
                  {isActive && (
                    <View style={[styles.pillActiveDot, { backgroundColor: item.color }]} />
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* ════════════════════════════════
            SELECTED VENUE STATUS CARD  (LIVE)
            — only shown once user picks a venue
        ════════════════════════════════ */}
        {selectedVenue && live ? (
          <View style={[styles.venueStatusCard, { borderColor: `${levelColor}40` }]}>
            {/* Top accent glow */}
            <View style={[styles.venueCardGlow, { backgroundColor: levelColor }]} />

            <View style={styles.venueCardHeader}>
              <View style={styles.venueEmojiBox}>
                <Text style={styles.venueCardEmoji}>{selectedVenue.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.venueCardName, { color: selectedVenue.color }]}>
                  {selectedVenue.label.toUpperCase()}
                </Text>
                <Text style={styles.venueCardDesc}>{selectedVenue.description}</Text>
              </View>
              {/* Safe Index Dial — live */}
              <View style={[styles.safeIndexDial, { borderColor: levelColor }]}>
                <Text style={[styles.safeIndexValue, { color: levelColor }]}>
                  {live.safeIndex}%
                </Text>
                <Text style={styles.safeIndexLabel}>SAFE</Text>
              </View>
            </View>

            {/* Status row: crowd badge + live badge + update timer */}
            <View style={styles.venueBadgeRow}>
              <View style={[styles.crowdBadge, { backgroundColor: `${levelColor}15`, borderColor: `${levelColor}30` }]}>
                <View style={[styles.crowdBadgeDot, { backgroundColor: levelColor }]} />
                <Text style={[styles.crowdBadgeText, { color: levelColor }]}>
                  {live.crowdLevel.toUpperCase()} CROWD
                </Text>
              </View>
              <View style={styles.liveBadge}>
                <View style={[styles.liveDot, isUpdating && { backgroundColor: Colors.warningLight }]} />
                <Text style={styles.liveText}>{isUpdating ? 'REFRESHING...' : 'LIVE MONITOR'}</Text>
              </View>
              <View style={styles.timerBadge}>
                <Icon name="clock-outline" size={10} color={Colors.textMuted} />
                <Text style={styles.timerText}>
                  {secondsAgo < 5 ? 'JUST NOW' : `${secondsAgo}s AGO`}
                </Text>
              </View>
            </View>

            {/* Zone Breakdown — live densities */}
            <Text style={styles.zoneSubheading}>LIVE ZONE DENSITY</Text>
            {live.zones.map((zone, i) => (
              <View key={i} style={styles.zoneRow}>
                <Text style={styles.zoneName}>{zone.name}</Text>
                <View style={styles.zoneDensityTrack}>
                  <View
                    style={[
                      styles.zoneDensityFill,
                      {
                        width: `${zone.density}%`,
                        backgroundColor:
                          zone.density >= 80
                            ? Colors.danger
                            : zone.density >= 60
                            ? Colors.warning
                            : Colors.safe,
                      },
                    ]}
                  />
                </View>
                <Text style={[
                  styles.zoneDensityPct,
                  { color: zone.density >= 80 ? Colors.danger : zone.density >= 60 ? Colors.warning : Colors.safe },
                ]}>
                  {zone.density}%
                </Text>
              </View>
            ))}
          </View>
        ) : (
          /* ── No venue selected: landing card ── */
          <View style={styles.noVenueCard}>
            <View style={styles.noVenueGlow} />
            <View style={styles.noVenueIconWrap}>
              <Text style={{ fontSize: 42 }}>🗺️</Text>
            </View>
            <Text style={styles.noVenueTitle}>CHOOSE YOUR VENUE</Text>
            <Text style={styles.noVenueDesc}>
              Select a location above to activate live crowd telemetry, zone density feeds, and real-time safety alerts for that venue.
            </Text>
            <TouchableOpacity
              style={styles.noVenueBtn}
              onPress={() => setVenuePickerVisible(true)}
              activeOpacity={0.8}>
              <Icon name="map-search-outline" size={16} color={Colors.white} />
              <Text style={styles.noVenueBtnText}>BROWSE ALL VENUES</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ════════════════════════════════
            CROWD INDICATOR — gated behind selection
        ════════════════════════════════ */}
        {selectedVenue && live && (
          <>
            <Text style={styles.sectionTitle}>LIVE CROWD FEED</Text>
            <View style={styles.liveIndicatorCard}>
              <View style={styles.liveIndicatorHeader}>
                <View>
                  <Text style={styles.currentLocationLabel}>ACTIVE VENUE MONITORING</Text>
                  <Text style={styles.locationName}>{selectedVenue.label}</Text>
                </View>
                <View style={styles.livePulseBadge}>
                  <View style={[styles.liveDot, isUpdating && { backgroundColor: Colors.warningLight }]} />
                  <Text style={styles.liveText}>{isUpdating ? 'UPDATING...' : 'LIVE'}</Text>
                </View>
              </View>
              <CrowdIndicator
                level={live.crowdLevel}
                density={100 - live.safeIndex}
              />
            </View>
          </>
        )}

        {/* ════════════════════════════════
            QUICK ACTION GRID
        ════════════════════════════════ */}
        <Text style={styles.sectionTitle}>RADAR INTERACTIVE CONSOLE</Text>
        <View style={styles.actionsGrid}>
          {QUICK_ACTIONS.map((action, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.actionCard, { borderColor: `${action.color}35` }]}
              activeOpacity={0.8}
              onPress={() => action.tab && navigation.navigate(action.tab as any)}>
              <View style={[styles.actionIconBox, { backgroundColor: action.bg }]}>
                <Icon name={action.icon} size={26} color={action.color} />
              </View>
              <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ════════════════════════════════
            RECENT ALERTS
        ════════════════════════════════ */}
        <View style={styles.alertsSection}>
          <View style={styles.alertsHeader}>
            <Text style={styles.sectionTitle}>ACTIVE ALERTS BROADCAST</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Alerts')}>
              <Text style={styles.seeAll}>SEE ALL ➔</Text>
            </TouchableOpacity>
          </View>
          {recentAlerts.map((alert: AlertItem) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </View>
      </ScrollView>

      {/* ════════════════════════════════
          FULL VENUE PICKER MODAL
      ════════════════════════════════ */}
      <Modal
        visible={venuePickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setVenuePickerVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {/* Handle */}
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>SELECT VENUE CATEGORY</Text>
              <TouchableOpacity onPress={() => setVenuePickerVisible(false)}>
                <Icon name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>
              Choose a venue type to monitor crowd data and safety alerts.
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {VENUE_LIST.map((item, idx) => {
                const isActive = selectedVenue?.id === item.id;
                const itemLive = venuesLive[item.id] || { zones: item.zones.map(z => ({ ...z })), safeIndex: item.safeIndex, crowdLevel: item.crowdLevel };
                const itemCrowdPercentage = 100 - itemLive.safeIndex;
                const lc = pctColor(itemCrowdPercentage);
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => {
                      selectVenue(item);
                      setVenuePickerVisible(false);
                    }}
                    activeOpacity={0.8}
                    style={[
                      styles.modalVenueRow,
                      isActive && { backgroundColor: `${item.color}0D`, borderColor: item.color },
                      idx < VENUE_LIST.length - 1 && styles.modalVenueRowBorder,
                    ]}>
                    {/* Emoji */}
                    <View style={[styles.modalVenueEmoji, { backgroundColor: `${item.color}12` }]}>
                      <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
                    </View>

                    {/* Info */}
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.modalVenueName, isActive && { color: item.color }]}>
                        {item.label}
                      </Text>
                      <Text style={styles.modalVenueDesc} numberOfLines={1}>
                        {item.description}
                      </Text>
                    </View>

                    {/* Status */}
                    <View style={styles.modalVenueRight}>
                      {isActive ? (
                        <>
                          <Text style={[styles.modalVenueSafe, { color: lc }]}>
                            {itemCrowdPercentage}%
                          </Text>
                          <Text style={[styles.modalVenueLevel, { color: lc }]}>
                            {itemLive.crowdLevel.toUpperCase()}
                          </Text>
                        </>
                      ) : (
                        <Text style={{ fontSize: 10, color: Colors.textMuted, fontWeight: '800', letterSpacing: 0.5 }}>
                          SELECT TO VIEW
                        </Text>
                      )}
                    </View>

                    {isActive && (
                      <Icon name="check-circle" size={18} color={item.color} style={{ marginLeft: 8 }} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Ticker
  tickerContainer: {
    height: 32,
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  tickerContent: { alignItems: 'center' },
  tickerText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 1.5,
  },
  content: { padding: Spacing.md, paddingBottom: 100 },

  // Venue section
  venueSection: { marginBottom: Spacing.lg },
  venueTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  allVenuesBtn: {
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  allVenuesBtnText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 1.5,
  },
  venuePillList: {
    paddingBottom: 4,
    gap: Spacing.sm,
  },
  venuePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'rgba(17, 28, 54, 0.6)',
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    position: 'relative',
  },
  venuePillEmoji: { fontSize: 16 },
  venuePillLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  pillBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginLeft: 2,
  },
  pillBadgeText: {
    fontSize: 9,
    fontWeight: '900',
  },
  pillActiveDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.background,
  },

  // Venue status card
  venueStatusCard: {
    backgroundColor: 'rgba(12, 21, 38, 0.85)',
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 5,
  },
  venueCardGlow: {
    position: 'absolute',
    top: 0,
    left: '15%',
    right: '15%',
    height: 2,
    opacity: 0.5,
    borderRadius: 1,
  },
  venueCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  venueEmojiBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  venueCardEmoji: { fontSize: 26 },
  venueCardName: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  venueCardDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
    fontWeight: '500',
    paddingRight: 56,
  },
  safeIndexDial: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeIndexValue: {
    fontSize: 12,
    fontWeight: '900',
  },
  safeIndexLabel: {
    fontSize: 6,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  venueBadgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  crowdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  crowdBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  crowdBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.safe,
  },
  liveText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.safe,
    letterSpacing: 1,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  timerText: {
    fontSize: 8,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  zoneSubheading: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: Spacing.sm,
  },
  zoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 8,
  },
  zoneName: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    width: 110,
  },
  zoneDensityTrack: {
    flex: 1,
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  zoneDensityFill: {
    height: 5,
    borderRadius: 3,
  },
  zoneDensityPct: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.textSecondary,
    width: 32,
    textAlign: 'right',
  },

  // Live indicator
  liveIndicatorCard: {
    backgroundColor: 'rgba(17, 28, 54, 0.55)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  liveIndicatorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  currentLocationLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.textMuted,
    letterSpacing: 2,
    marginBottom: 2,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.white,
  },
  livePulseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: `${Colors.safe}35`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: Colors.safeBg,
  },

  // Quick Actions
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  actionCard: {
    width: (width - Spacing.md * 2 - Spacing.sm) / 2,
    backgroundColor: 'rgba(17, 28, 54, 0.55)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    gap: 8,
  },
  actionIconBox: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },

  // Alerts
  alertsSection: { marginBottom: Spacing.lg },
  alertsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  seeAll: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 1,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 6, 15, 0.88)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1.5,
    borderColor: Colors.borderBright,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 48,
    maxHeight: '85%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 2,
  },
  modalSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    fontWeight: '500',
  },
  modalVenueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: Spacing.sm,
    marginBottom: 4,
  },
  modalVenueRowBorder: {
    // subtle spacing only
  },
  modalVenueEmoji: {
    width: 46,
    height: 46,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalVenueName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  modalVenueDesc: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  modalVenueRight: {
    alignItems: 'flex-end',
  },
  modalVenueSafe: {
    fontSize: 14,
    fontWeight: '900',
  },
  modalVenueLevel: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 2,
  },

  // ── No-venue landing card ──────────────────────────
  noVenueCard: {
    backgroundColor: 'rgba(124, 58, 237, 0.07)',
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(124, 58, 237, 0.25)',
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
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
});

export default HomeScreen;
