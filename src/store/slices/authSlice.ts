import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import storageService, { UserData } from '../../services/storageService';
import geolocationService from '../../services/geolocationService';

type AuthState = {
  isAuthenticated: boolean;
  user: UserData | null;
  hasOnboarded: boolean;
  loading: boolean;
  error: string | null;
};

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  hasOnboarded: false,
  loading: false,
  error: null,
};

export const loginAsync = createAsyncThunk(
  'auth/login',
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPassword = password.trim();

      // Get current stored user
      const registeredUser = await storageService.getUserData();

      // If a user exists and the email matches, check password
      if (registeredUser && registeredUser.email.toLowerCase() === normalizedEmail) {
        if (registeredUser.password !== normalizedPassword) {
          return rejectWithValue('Incorrect passcode. Please try again.');
        }
        return registeredUser;
      }

      // Otherwise, dynamically register this user on-the-fly
      // This ensures they can login with ANY email and passcode!
      let userLocation = { latitude: 13.0827, longitude: 80.2707 }; // Chennai/Default
      try {
        const location = await geolocationService.getCurrentLocation();
        userLocation = { latitude: location.latitude, longitude: location.longitude };
      } catch (e) {
        console.log('Using default location:', e);
      }

      const newUser: UserData = {
        id: `user_${Date.now()}`,
        email: normalizedEmail,
        name: normalizedEmail.split('@')[0].toUpperCase(),
        phone: '9999999999',
        avatar: normalizedEmail.slice(0, 2).toUpperCase(),
        reportCount: 0,
        verifiedReportCount: 0,
        safetyScore: 85,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        createdAt: Date.now(),
        password: normalizedPassword,
      };

      await storageService.setUserData(newUser);
      return newUser;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Login failed');
    }
  }
);

export const registerAsync = createAsyncThunk(
  'auth/register',
  async (
    {
      name,
      email,
      phone,
      password,
    }: { name: string; email: string; phone: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();

      let userLocation = { latitude: 34.0522, longitude: -118.2437 };
      try {
        const location = await geolocationService.getCurrentLocation();
        userLocation = { latitude: location.latitude, longitude: location.longitude };
      } catch (e) {
        console.log('Using default location:', e);
      }

      const userData: UserData = {
        id: `user_${Date.now()}`,
        email: normalizedEmail,
        name,
        phone,
        avatar: name
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2),
        reportCount: 0,
        verifiedReportCount: 0,
        safetyScore: 85,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        createdAt: Date.now(),
        password: password, // Store password
      };

      await storageService.setUserData(userData);
      return userData;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Registration failed');
    }
  }
);

export const restoreUserAsync = createAsyncThunk('auth/restoreUser', async () => {
  return await storageService.getUserData();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.hasOnboarded = false;
      storageService.clearAllData();
    },
    completeOnboarding(state) {
      state.hasOnboarded = true;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loginAsync.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload as string;
      })
      .addCase(registerAsync.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(registerAsync.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload as string;
      })
      .addCase(restoreUserAsync.fulfilled, (state, action) => {
        if (action.payload) {
          state.isAuthenticated = true;
          state.user = action.payload;
          state.hasOnboarded = true;
        }
      });
  },
});

export const { logout, completeOnboarding, clearError } = authSlice.actions;
export default authSlice.reducer;
