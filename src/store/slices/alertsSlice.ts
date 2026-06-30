import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AlertItem } from '../../data/mockAlerts';
import { VenueItem, VENUE_LIST } from '../../data/mockVenues';
import { LiveSnapshot } from './venueSlice';

type AlertsState = {
  readAlertIds: string[];
};

const initialState: AlertsState = {
  readAlertIds: [],
};

const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    markRead(state, action: PayloadAction<string>) {
      if (!state.readAlertIds.includes(action.payload)) {
        state.readAlertIds.push(action.payload);
      }
    },
    markAllRead(state, action: PayloadAction<string[]>) {
      // action.payload lists all current alert IDs to mark as read
      action.payload.forEach(id => {
        if (!state.readAlertIds.includes(id)) {
          state.readAlertIds.push(id);
        }
      });
    },
    resetReadAlerts(state) {
      state.readAlertIds = [];
    },
  },
});

export const { markRead, markAllRead, resetReadAlerts } = alertsSlice.actions;
export default alertsSlice.reducer;

// Helper to generate dynamic alerts based on the venue's live zone densities
export const generateAlertsForVenue = (venue: VenueItem, live: LiveSnapshot): AlertItem[] => {
  const alerts: AlertItem[] = [];
  
  // Sort zones by density to place most congested ones first
  const sortedZones = [...live.zones].sort((a, b) => b.density - a.density);
  
  sortedZones.forEach((zone, idx) => {
    const alertId = `${venue.id}_alert_${zone.name.toLowerCase().replace(/\s+/g, '_')}`;
    
    if (zone.density >= 80) {
      alerts.push({
        id: `${alertId}_critical`,
        title: 'Critical Congestion Alert',
        message: `Crowd density has reached ${zone.density}% at ${zone.name}. Avoid area and reroute if possible.`,
        location: `${venue.label} – ${zone.name}`,
        time: 'Just now',
        severity: 'critical',
        icon: 'alert-octagon',
        read: false, // will be mapped by selector
      });
    } else if (zone.density >= 60) {
      alerts.push({
        id: `${alertId}_warning`,
        title: 'High Occupancy Notice',
        message: `${zone.name} is experiencing heavy footfall (${zone.density}%). Dwell times are elevated.`,
        location: `${venue.label} – ${zone.name}`,
        time: '3 min ago',
        severity: 'warning',
        icon: 'shield-alert',
        read: false, // will be mapped by selector
      });
    } else if (zone.density >= 40) {
      alerts.push({
        id: `${alertId}_info`,
        title: 'Moderate Flow Active',
        message: `Occupancy indices nominal at ${zone.name} (${zone.density}%). Normal exit routing in place.`,
        location: `${venue.label} – ${zone.name}`,
        time: '12 min ago',
        severity: 'info',
        icon: 'account-group',
        read: false, // will be mapped by selector
      });
    } else {
      alerts.push({
        id: `${alertId}_safe`,
        title: 'Zone Status: Safe',
        message: `Clear traffic paths recorded at ${zone.name} (${zone.density}%). Dwell times are nominal.`,
        location: `${venue.label} – ${zone.name}`,
        time: '24 min ago',
        severity: 'safe',
        icon: 'shield-check',
        read: false, // will be mapped by selector
      });
    }
  });
  
  return alerts;
};

// Selector to get dynamically mapped alerts for the currently selected venue
export const selectVenueAlerts = (state: {
  venue: { selectedId: string; venuesLive: { [key: string]: LiveSnapshot } };
  alerts: AlertsState;
}) => {
  if (!state.venue.selectedId) return [];
  const venue = VENUE_LIST.find(v => v.id === state.venue.selectedId);
  if (!venue) return [];
  const live = state.venue.venuesLive[venue.id];
  if (!live) return [];
  const rawAlerts = generateAlertsForVenue(venue, live);
  return rawAlerts.map(alert => ({
    ...alert,
    read: state.alerts.readAlertIds.includes(alert.id),
  }));
};

// Selector to get unread alerts count for the currently selected venue
export const selectUnreadAlertsCount = (state: {
  venue: { selectedId: string; venuesLive: { [key: string]: LiveSnapshot } };
  alerts: AlertsState;
}) => {
  const alerts = selectVenueAlerts(state);
  return alerts.filter(a => !a.read).length;
};
