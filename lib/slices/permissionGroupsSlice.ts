import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';
import { PermissionGroup } from '@/types/permissionGroup';


interface PermissionGroupsState {
  items: PermissionGroup[];
  nextCursor: string | null;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  selectedGroup: PermissionGroup | null;
}

const initialState: PermissionGroupsState = {
  items: [],
  nextCursor: null,
  hasMore: false,
  loading: false,
  error: null,
  selectedGroup: null,
};

// Đổi tham số phân trang từ pageNumber sang cursor
export const fetchPermissionGroups = createAsyncThunk(
  'permissionGroups/fetchPermissionGroups',
  async (params: { cursor?: string | null; pageSize?: number; search?: string }, { rejectWithValue }) => {
    try {
      const response = await api.get('/rbac/permission-groups', { params });
      return response.data.data; // Cấu trúc mong đợi: { data: [...], meta: { nextCursor: "...", hasMore: true } }
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch permission groups');
    }
  }
);

export const createPermissionGroup = createAsyncThunk(
  'permissionGroups/createPermissionGroup',
  async (data: { name: string; description?: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/rbac/permission-groups', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create permission group');
    }
  }
);

export const updatePermissionGroup = createAsyncThunk(
  'permissionGroups/updatePermissionGroup',
  async (data: { id: string; name?: string; description?: string; isActive?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/rbac/permission-groups/${data.id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update permission group');
    }
  }
);

export const deletePermissionGroup = createAsyncThunk(
  'permissionGroups/deletePermissionGroup',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/rbac/permission-groups/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete permission group');
    }
  }
);

export const assignPermissionToGroup = createAsyncThunk(
  'permissionGroups/assignPermissionToGroup',
  async (data: { groupId: string; permissionId: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/rbac/permission-groups/${data.groupId}/permissions/${data.permissionId}`, {});
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign permission');
    }
  }
);

export const removePermissionFromGroup = createAsyncThunk(
  'permissionGroups/removePermissionFromGroup',
  async (data: { groupId: string; permissionId: string }, { rejectWithValue }) => {
    try {
      await api.delete(`/permission-groups/${data.groupId}/permissions/${data.permissionId}`);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove permission');
    }
  }
);

const permissionGroupsSlice = createSlice({
  name: 'permissionGroups',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedGroup: (state, action) => {
      state.selectedGroup = action.payload;
    },
    resetPermissionGroupsState: (state) => {
      state.items = [];
      state.nextCursor = null;
      state.hasMore = false;
      state.selectedGroup = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Permission Groups
      .addCase(fetchPermissionGroups.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPermissionGroups.fulfilled, (state, action) => {
        state.loading = false;
        const { items, nextCursor, hasNextPage } = action.payload;
        const requestedCursor = action.meta.arg.cursor;

        // Nếu cursor truyền vào trống -> Load trang đầu hoặc gõ search mới -> Thay thế list cũ
        if (!requestedCursor) {
          state.items = items || [];
        } else {
          // Ngược lại nếu có cursor -> Bấm Load More -> Tiến hành gộp mảng nối tiếp dữ liệu
          state.items = [...state.items, ...items || []];
        }

        state.nextCursor = nextCursor || null;
        state.hasMore = hasNextPage || false;
      })
      .addCase(fetchPermissionGroups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create Permission Group
      .addCase(createPermissionGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPermissionGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload.data);
      })
      .addCase(createPermissionGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update Permission Group
      .addCase(updatePermissionGroup.fulfilled, (state, action) => {
        const index = state.items.findIndex((pg) => pg.id === action.payload.data.id);
        if (index !== -1) {
          state.items[index] = action.payload.data;
        }
        if (state.selectedGroup?.id === action.payload.data.id) {
          state.selectedGroup = action.payload.data;
        }
      })
      .addCase(updatePermissionGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete Permission Group
      .addCase(deletePermissionGroup.fulfilled, (state, action) => {
        state.items = state.items.filter((pg) => pg.id !== action.payload);
        if (state.selectedGroup?.id === action.payload) {
          state.selectedGroup = null;
        }
      })
      .addCase(deletePermissionGroup.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Assign Permission
      .addCase(assignPermissionToGroup.fulfilled, (state, action) => {
        const index = state.items.findIndex((pg) => pg.id === action.payload.data.id);
        if (index !== -1) {
          state.items[index] = action.payload.data;
        }
        if (state.selectedGroup?.id === action.payload.data.id) {
          state.selectedGroup = action.payload.data;
        }
      })
      .addCase(assignPermissionToGroup.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Remove Permission
      .addCase(removePermissionFromGroup.fulfilled, (state, action) => {
        const index = state.items.findIndex((pg) => pg.id === action.payload.groupId);
        if (index !== -1) {
          state.items[index].permissions = state.items[index].permissions.filter(
            (p) => p.id !== action.payload.permissionId
          );
        }
        if (state.selectedGroup?.id === action.payload.groupId) {
          state.selectedGroup.permissions = state.selectedGroup.permissions.filter(
            (p) => p.id !== action.payload.permissionId
          );
        }
      })
      .addCase(removePermissionFromGroup.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setSelectedGroup, resetPermissionGroupsState } = permissionGroupsSlice.actions;
export default permissionGroupsSlice.reducer;