import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MOCK_REPORTS, ReportItem, ReportCategory } from '../../data/mockReports';

type ReportsState = {
  items: ReportItem[];
  submitting: boolean;
};

const initialState: ReportsState = {
  items: MOCK_REPORTS,
  submitting: false,
};

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    submitReport(
      state,
      action: PayloadAction<{ category: ReportCategory; description: string; location: string }>,
    ) {
      const newReport: ReportItem = {
        id: `r${Date.now()}`,
        category: action.payload.category,
        description: action.payload.description,
        location: action.payload.location,
        time: 'Just now',
        status: 'pending',
        icon: 'alert-circle',
      };
      state.items.unshift(newReport);
    },
    setSubmitting(state, action: PayloadAction<boolean>) {
      state.submitting = action.payload;
    },
  },
});

export const { submitReport, setSubmitting } = reportsSlice.actions;
export default reportsSlice.reducer;
