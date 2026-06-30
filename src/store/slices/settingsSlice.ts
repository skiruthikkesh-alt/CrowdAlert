import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type SettingsState = {
  darkMode: boolean;
  notifications: boolean;
  locationSharing: boolean;
};

const initialState: SettingsState = {
  darkMode: true,
  notifications: true,
  locationSharing: true,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
    toggleNotifications(state) {
      state.notifications = !state.notifications;
    },
    toggleLocationSharing(state) {
      state.locationSharing = !state.locationSharing;
    },
    setSetting(state, action: PayloadAction<Partial<SettingsState>>) {
      return { ...state, ...action.payload };
    },
  },
});

export const { toggleDarkMode, toggleNotifications, toggleLocationSharing, setSetting } =
  settingsSlice.actions;
export default settingsSlice.reducer;
