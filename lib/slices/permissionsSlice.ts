import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';
import { Permission, PermissionRequest } from '@/types/permission';

interface PermissionsState {
  items: Permission[];
  nextCursor: string | null;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: PermissionsState = {
  items: [],
  nextCursor: null,
  hasMore: false,
  loading: false,
  error: null,
};

// Khởi tạo thunk lấy danh sách permissions
export const fetchPermissions = createAsyncThunk(
  'permissions/fetchPermissions',
  async (params: { cursor?: string | null; pageSize?: number; search?: string }, { rejectWithValue }) => {
    try {
      const response = await api.get('/rbac/permissions', { params });
      return response.data.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch permissions');
    }
  }
);

export const createPermission = createAsyncThunk(
  'permissions/createPermission',
  async (data: PermissionRequest[], { rejectWithValue }) => {
    try {
      const response = await api.post('/rbac/permission', data);
      return response.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create permission');
    }
  }
);

export const updatePermission = createAsyncThunk(
  'permissions/updatePermission',
  async (data: PermissionRequest[], { rejectWithValue }) => {
    try {
      const response = await api.put('/rbac/permission', data);
      return response.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update permission');
    }
  }
);

export const deletePermission = createAsyncThunk(
  'permissions/deletePermission',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/permissions/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete permission');
    }
  }
);

const permissionsSlice = createSlice({
  name: 'permissions',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetPermissionsState: (state) => {
      state.items = [];
      state.nextCursor = null;
      state.hasMore = false;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPermissions.fulfilled, (state, action) => {
        state.loading = false;
        
        const { items, nextCursor, hasNextPage } = action.payload;
        const requestedCursor = action.meta.arg.cursor;

        if (!requestedCursor) {
          state.items = items || [];
        } else {
          state.items = [...state.items, ...(items || [])];
        }

        state.nextCursor = nextCursor || null;
        state.hasMore = hasNextPage || false; 
      })
      .addCase(fetchPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create Permission
      .addCase(createPermission.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPermission.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload.data[0]);
      })
      .addCase(createPermission.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update Permission
      .addCase(updatePermission.fulfilled, (state, action) => {
        const index = state.items.findIndex((p) => p.id === action.payload.data[0].id);
        if (index !== -1) {
          state.items[index] = action.payload.data[0];
        }
      })
      .addCase(updatePermission.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete Permission
      .addCase(deletePermission.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      })
      .addCase(deletePermission.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, resetPermissionsState } = permissionsSlice.actions;
export default permissionsSlice.reducer;