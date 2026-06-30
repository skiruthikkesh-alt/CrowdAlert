import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import storageService, { Incident } from '../../services/storageService';

type IncidentsState = {
  all: Incident[];
  nearby: Incident[];
  userReports: Incident[];
  selectedIncident: Incident | null;
  loading: boolean;
  error: string | null;
};

const initialState: IncidentsState = {
  all: [],
  nearby: [],
  userReports: [],
  selectedIncident: null,
  loading: false,
  error: null,
};

export const fetchAllIncidents = createAsyncThunk('incidents/fetchAll', async () => {
  return await storageService.getAllIncidents();
});

export const fetchNearbyIncidents = createAsyncThunk(
  'incidents/fetchNearby',
  async ({ latitude, longitude, radius }: { latitude: number; longitude: number; radius: number }) => {
    return await storageService.getIncidentsNearby(latitude, longitude, radius);
  }
);

export const fetchIncidentsByCategory = createAsyncThunk(
  'incidents/fetchByCategory',
  async (category: 'crime' | 'accident' | 'hazard' | 'emergency' | 'other') => {
    return await storageService.getIncidentsByCategory(category);
  }
);

export const createIncidentAsync = createAsyncThunk(
  'incidents/create',
  async (incident: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'upvotes' | 'downvotes'>) => {
    return await storageService.createIncident(incident);
  }
);

export const updateIncidentAsync = createAsyncThunk(
  'incidents/update',
  async ({ id, updates }: { id: string; updates: Partial<Incident> }) => {
    return await storageService.updateIncident(id, updates);
  }
);

export const deleteIncidentAsync = createAsyncThunk('incidents/delete', async (id: string) => {
  await storageService.deleteIncident(id);
  return id;
});

export const upvoteIncidentAsync = createAsyncThunk(
  'incidents/upvote',
  async (id: string) => {
    await storageService.upvoteIncident(id);
    return await storageService.getIncidentById(id);
  }
);

const incidentsSlice = createSlice({
  name: 'incidents',
  initialState,
  reducers: {
    selectIncident(state, action) {
      state.selectedIncident = action.payload;
    },
    clearSelectedIncident(state) {
      state.selectedIncident = null;
    },
  },
  extraReducers: builder => {
    // Fetch All
    builder.addCase(fetchAllIncidents.pending, state => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAllIncidents.fulfilled, (state, action) => {
      state.loading = false;
      state.all = action.payload;
    });
    builder.addCase(fetchAllIncidents.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to fetch incidents';
    });

    // Fetch Nearby
    builder.addCase(fetchNearbyIncidents.pending, state => {
      state.loading = true;
    });
    builder.addCase(fetchNearbyIncidents.fulfilled, (state, action) => {
      state.loading = false;
      state.nearby = action.payload;
    });

    // Create
    builder.addCase(createIncidentAsync.pending, state => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createIncidentAsync.fulfilled, (state, action) => {
      state.loading = false;
      state.all.push(action.payload);
    });
    builder.addCase(createIncidentAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || 'Failed to create incident';
    });

    // Update
    builder.addCase(updateIncidentAsync.fulfilled, (state, action) => {
      if (action.payload) {
        const index = state.all.findIndex(i => i.id === action.payload!.id);
        if (index !== -1) {
          state.all[index] = action.payload;
        }
        if (state.selectedIncident?.id === action.payload.id) {
          state.selectedIncident = action.payload;
        }
      }
    });

    // Delete
    builder.addCase(deleteIncidentAsync.fulfilled, (state, action) => {
      state.all = state.all.filter(i => i.id !== action.payload);
      if (state.selectedIncident?.id === action.payload) {
        state.selectedIncident = null;
      }
    });

    // Upvote
    builder.addCase(upvoteIncidentAsync.fulfilled, (state, action) => {
      if (action.payload) {
        const index = state.all.findIndex(i => i.id === action.payload!.id);
        if (index !== -1) {
          state.all[index] = action.payload;
        }
        if (state.selectedIncident?.id === action.payload.id) {
          state.selectedIncident = action.payload;
        }
      }
    });
  },
});

export const { selectIncident, clearSelectedIncident } = incidentsSlice.actions;
export default incidentsSlice.reducer;
