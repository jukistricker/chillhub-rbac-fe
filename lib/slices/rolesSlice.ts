import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';
import { Role, RoleFilterRequest } from '@/types/role';

interface RolesState {
  items: Role[];
  nextCursor: string | null;
  pageSize: number;
  isDescending: boolean;
  search: string;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  selectedRole: Role | null;
}

const initialState: RolesState = {
  items: [],
  nextCursor: null,
  pageSize: 10,
  isDescending: true,
  search: '',
  hasMore: true,
  loading: false,
  error: null,
  selectedRole: null,
};

export const fetchRoles = createAsyncThunk(
  'roles/fetchRoles',
  async (filters: RoleFilterRequest, { rejectWithValue }) => {
    try {
      const response = await api.get('/rbac/roles', { params: filters });
      return response.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch roles');
    }
  }
);

export const createRole = createAsyncThunk(
  'roles/createRole',
  async (data: { name: string; description?: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/roles', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create role');
    }
  }
);

export const updateRole = createAsyncThunk(
  'roles/updateRole',
  async (data: { id: string; name?: string; description?: string; isActive?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/roles/${data.id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update role');
    }
  }
);

export const deleteRole = createAsyncThunk(
  'roles/deleteRole',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/roles/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete role');
    }
  }
);

export const assignPermissionGroupToRole = createAsyncThunk(
  'roles/assignPermissionGroupToRole',
  async (data: { roleId: string; permissionGroupId: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/roles/${data.roleId}/permission-groups/${data.permissionGroupId}`, {});
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign permission group');
    }
  }
);

export const removePermissionGroupFromRole = createAsyncThunk(
  'roles/removePermissionGroupFromRole',
  async (data: { roleId: string; permissionGroupId: string }, { rejectWithValue }) => {
    try {
      await api.delete(`/roles/${data.roleId}/permission-groups/${data.permissionGroupId}`);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove permission group');
    }
  }
);

const rolesSlice = createSlice({
  name: 'roles',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetPagination: (state) => {
      state.items = [];
      state.nextCursor = null;
      state.hasMore = true;
    },
    setSearchQuery: (state, action) => {
      state.search = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Roles (Cursor Pagination)
      .addCase(fetchRoles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.loading = false;
        const fetchedData = action.payload.data || [];
        const requestedPageSize = action.meta.arg.pageSize || state.pageSize;
        const isLoadMore = !!action.meta.arg.cursor;

        // Nếu số lượng item trả về ít hơn pageSize -> Đã hết dữ liệu để phân trang tiếp
        if (fetchedData.length < requestedPageSize) {
          state.hasMore = false;
          state.nextCursor = null;
        } else {
          state.hasMore = true;
          // Lấy ID của bản ghi cuối cùng làm con trỏ (Cursor) tiếp theo
          const lastItem = fetchedData[fetchedData.length - 1];
          state.nextCursor = lastItem ? lastItem.id : null;
        }

        // Đồng bộ params filter hiện tại vào state
        if (action.meta.arg.search !== undefined) state.search = action.meta.arg.search || '';
        if (action.meta.arg.pageSize !== undefined) state.pageSize = action.meta.arg.pageSize;
        if (action.meta.arg.isDescending !== undefined) state.isDescending = action.meta.arg.isDescending;

        // Nếu là gọi trang tiếp theo (Load More) -> Nối mảng. Nếu là load mới/search -> Thay thế mảng.
        if (isLoadMore) {
          state.items = [...state.items, ...fetchedData];
        } else {
          state.items = fetchedData;
        }
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create Role
      .addCase(createRole.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRole.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload.data);
      })
      .addCase(createRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Update Role
      .addCase(updateRole.fulfilled, (state, action) => {
        const index = state.items.findIndex((r) => r.id === action.payload.data.id);
        if (index !== -1) {
          state.items[index] = action.payload.data;
        }
        if (state.selectedRole?.id === action.payload.data.id) {
          state.selectedRole = action.payload.data;
        }
      })
      .addCase(updateRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Delete Role
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.items = state.items.filter((r) => r.id !== action.payload);
      })
      .addCase(deleteRole.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      // Assign Permission Group
      .addCase(assignPermissionGroupToRole.fulfilled, (state, action) => {
        const index = state.items.findIndex((r) => r.id === action.payload.data.id);
        if (index !== -1) {
          state.items[index] = action.payload.data;
        }
        if (state.selectedRole?.id === action.payload.data.id) {
          state.selectedRole = action.payload.data;
        }
      })
      .addCase(assignPermissionGroupToRole.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      // Remove Permission Group
      .addCase(removePermissionGroupFromRole.fulfilled, (state, action) => {
        const index = state.items.findIndex((r) => r.id === action.payload.roleId);
        if (index !== -1) {
          state.items[index].permissions = state.items[index].permissions.filter(
            (pg) => pg.id !== action.payload.permissionGroupId
          );
        }
        if (state.selectedRole?.id === action.payload.roleId) {
          state.selectedRole.permissions = state.selectedRole.permissions.filter(
            (pg) => pg.id !== action.payload.permissionGroupId
          );
        }
      })
      .addCase(removePermissionGroupFromRole.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, resetPagination, setSearchQuery } = rolesSlice.actions;
export default rolesSlice.reducer;