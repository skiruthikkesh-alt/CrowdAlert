export type VenueType =
  | 'stadium'
  | 'mall'
  | 'temple'
  | 'beach'
  | 'railway_station'
  | 'bus_stand'
  | 'concert'
  | 'park'
  | 'airport'
  | 'hospital';

export type VenueItem = {
  id: VenueType;
  label: string;
  emoji: string;
  icon: string;
  color: string;
  zones: { name: string; density: number }[];
  safeIndex: number;
  crowdLevel: 'low' | 'moderate' | 'high' | 'critical';
  description: string;
  address: string;
  latitude: number;
  longitude: number;
};

// Color rule: crowd% = 100 - safeIndex
// Red   = 80–100%  → safeIndex  0–20
// Orange = 60–79%  → safeIndex 21–40
// Green  = below 60% → safeIndex 41+

export const VENUE_LIST: VenueItem[] = [
  {
    id: 'stadium',
    label: 'Stadium',
    emoji: '🏟️',
    icon: 'stadium',
    color: '#00E5FF',
    zones: [
      { name: 'North Gate', density: 72 },
      { name: 'Main Stand', density: 88 },
      { name: 'Parking Lot A', density: 82 },
    ],
    safeIndex: 19,
    crowdLevel: 'critical',
    description: 'Large sports arena. Multiple gates and seating stands monitored.',
    address: 'L.A. Memorial Coliseum, 3911 S Figueroa St, Los Angeles, CA 90037',
    latitude: 34.0141,
    longitude: -118.2879,
  },
  {
    id: 'mall',
    label: 'Mall',
    emoji: '🛍️',
    icon: 'store',
    color: '#AA00FF',
    zones: [
      { name: 'Ground Floor', density: 65 },
      { name: 'Food Court', density: 75 },
      { name: 'Parking Basement', density: 62 },
    ],
    safeIndex: 33,
    crowdLevel: 'high',
    description: 'Shopping complex with multiple floors. Footfall tracked at all exits.',
    address: 'The Grove, 189 The Grove Dr, Los Angeles, CA 90036',
    latitude: 34.0722,
    longitude: -118.3581,
  },
  {
    id: 'temple',
    label: 'Temple',
    emoji: '🛕',
    icon: 'church',
    color: '#FF9100',
    zones: [
      { name: 'Main Entrance', density: 90 },
      { name: 'Inner Sanctum', density: 95 },
      { name: 'Prasad Queue', density: 85 },
    ],
    safeIndex: 10,
    crowdLevel: 'critical',
    description: 'Religious site with high footfall. Inner zones monitored closely.',
    address: 'Thien Hau Temple, 756 Yale St, Los Angeles, CA 90012',
    latitude: 34.0664,
    longitude: -118.2384,
  },
  {
    id: 'beach',
    label: 'Beach',
    emoji: '🏖️',
    icon: 'beach',
    color: '#00BCD4',
    zones: [
      { name: 'Main Shoreline', density: 45 },
      { name: 'Entry Parking', density: 38 },
      { name: 'Food Zone', density: 50 },
    ],
    safeIndex: 56,
    crowdLevel: 'low',
    description: 'Coastal area with open crowd zones. Life guard posts tracked.',
    address: 'Santa Monica State Beach, Santa Monica, CA 90401',
    latitude: 34.0118,
    longitude: -118.4988,
  },
  {
    id: 'railway_station',
    label: 'Railway Station',
    emoji: '🚉',
    icon: 'train',
    color: '#1DE9B6',
    zones: [
      { name: 'Platform 1', density: 85 },
      { name: 'Platform 2', density: 78 },
      { name: 'Ticket Counter', density: 80 },
    ],
    safeIndex: 19,
    crowdLevel: 'critical',
    description: 'Major rail hub with heavy passenger flow. Platforms monitored live.',
    address: 'LA Union Station, 800 N Alameda St, Los Angeles, CA 90012',
    latitude: 34.0562,
    longitude: -118.2365,
  },
  {
    id: 'bus_stand',
    label: 'Bus Stand',
    emoji: '🚌',
    icon: 'bus',
    color: '#76FF03',
    zones: [
      { name: 'Bay 1-10', density: 78 },
      { name: 'Waiting Hall', density: 65 },
      { name: 'Inquiry Desk', density: 62 },
    ],
    safeIndex: 32,
    crowdLevel: 'high',
    description: 'Inter-city bus terminal. Passenger boarding zones tracked in real time.',
    address: 'LA Greyhound Station, 1716 E 7th St, Los Angeles, CA 90021',
    latitude: 34.0345,
    longitude: -118.2398,
  },
  {
    id: 'concert',
    label: 'Concert Hall',
    emoji: '🎸',
    icon: 'music-circle',
    color: '#E040FB',
    zones: [
      { name: 'Main Stage', density: 97 },
      { name: 'Entry Gate', density: 90 },
      { name: 'Exit Corridor', density: 82 },
    ],
    safeIndex: 10,
    crowdLevel: 'critical',
    description: 'Live music event venue. Critical density monitoring at stage front.',
    address: 'Hollywood Bowl, 2301 N Highland Ave, Los Angeles, CA 90068',
    latitude: 34.1350,
    longitude: -118.3390,
  },
  {
    id: 'park',
    label: 'Public Park',
    emoji: '🌳',
    icon: 'tree',
    color: '#00E676',
    zones: [
      { name: 'Main Garden', density: 25 },
      { name: 'Children Play Area', density: 35 },
      { name: 'Jogging Track', density: 20 },
    ],
    safeIndex: 73,
    crowdLevel: 'low',
    description: 'Open public green space. Crowd levels are generally low and safe.',
    address: 'Griffith Park, 4730 Crystal Springs Dr, Los Angeles, CA 90027',
    latitude: 34.1366,
    longitude: -118.3003,
  },
  {
    id: 'airport',
    label: 'Airport',
    emoji: '✈️',
    icon: 'airplane',
    color: '#40C4FF',
    zones: [
      { name: 'Departures Terminal', density: 68 },
      { name: 'Arrivals Hall', density: 63 },
      { name: 'Security Check', density: 72 },
    ],
    safeIndex: 32,
    crowdLevel: 'high',
    description: 'International/domestic aviation terminal. All concourses monitored.',
    address: 'Los Angeles International Airport (LAX), 1 World Way, Los Angeles, CA 90045',
    latitude: 33.9416,
    longitude: -118.4085,
  },
  {
    id: 'hospital',
    label: 'Hospital',
    emoji: '🏥',
    icon: 'hospital-box',
    color: '#FF5252',
    zones: [
      { name: 'Emergency Ward', density: 82 },
      { name: 'OPD Waiting', density: 78 },
      { name: 'Reception', density: 80 },
    ],
    safeIndex: 20,
    crowdLevel: 'critical',
    description: 'Medical facility with high-priority safety monitoring in emergency zones.',
    address: 'California Hospital Medical Center, 1401 S Grand Ave, Los Angeles, CA 90015',
    latitude: 34.0371,
    longitude: -118.2657,
  },
];
