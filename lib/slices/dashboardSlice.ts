import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';
import { DashboardItem } from '@/types/dashboard';

interface DashboardState {
  items: DashboardItem[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchDashboard = createAsyncThunk(
  'dashboard/fetchDashboard',
  async (params: { pageSize: number }, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard', { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard data');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data?.items || [];
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default dashboardSlice.reducer;