import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { VENUE_LIST, VenueItem } from '../../data/mockVenues';

export type LiveZone = { name: string; density: number };

export type LiveSnapshot = {
  zones: LiveZone[];
  safeIndex: number;
  crowdLevel: VenueItem['crowdLevel'];
};

type VenueState = {
  selectedId: string;
  venuesLive: { [key: string]: LiveSnapshot };
};

const buildSnapshot = (venue: VenueItem): LiveSnapshot => ({
  zones: venue.zones.map(z => ({ ...z })),
  safeIndex: venue.safeIndex,
  crowdLevel: venue.crowdLevel,
});

const initialVenuesLive: { [key: string]: LiveSnapshot } = {};
VENUE_LIST.forEach(v => {
  initialVenuesLive[v.id] = buildSnapshot(v);
});

const initialState: VenueState = {
  selectedId: '', // no venue pre-selected — user must choose
  venuesLive: initialVenuesLive,
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const nudgeDensity = (current: number): number => {
  const delta = (Math.random() - 0.48) * 14;
  return Math.round(clamp(current + delta, 5, 99));
};

const densityToLevel = (avg: number): VenueItem['crowdLevel'] => {
  if (avg >= 80) return 'critical';
  if (avg >= 60) return 'high';
  if (avg >= 40) return 'moderate';
  return 'low';
};

const venueSlice = createSlice({
  name: 'venue',
  initialState,
  reducers: {
    setSelectedVenueId(state, action: PayloadAction<string>) {
      state.selectedId = action.payload;
    },
    tickSimulation(state) {
      Object.keys(state.venuesLive).forEach(venueId => {
        const currentSnapshot = state.venuesLive[venueId];
        const newZones = currentSnapshot.zones.map(z => ({
          ...z,
          density: nudgeDensity(z.density),
        }));
        const avgDensity = Math.round(
          newZones.reduce((sum, z) => sum + z.density, 0) / newZones.length
        );
        const newLevel = densityToLevel(avgDensity);
        const newSafe = clamp(100 - avgDensity + Math.round((Math.random() - 0.5) * 6), 10, 99);
        state.venuesLive[venueId] = { zones: newZones, safeIndex: newSafe, crowdLevel: newLevel };
      });
    },
  },
});

export const { setSelectedVenueId, tickSimulation } = venueSlice.actions;
export default venueSlice.reducer;
export const selectSelectedVenue = (state: { venue: VenueState }) => {
  if (!state.venue.selectedId) return null;
  return VENUE_LIST.find(v => v.id === state.venue.selectedId) || null;
};
