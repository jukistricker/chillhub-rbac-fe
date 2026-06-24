import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';
import { User } from '@/types/user';



interface UsersState {
  items: User[];
  nextCursor: string | null;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  selectedUser: User | null;
}

const initialState: UsersState = {
  items: [],
  nextCursor: null,
  hasMore: false,
  loading: false,
  error: null,
  selectedUser: null,
};

// Chuyển đổi tham số truyền vào từ pageNumber sang cursor
export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (params: { cursor?: string | null; pageSize?: number; search?: string }, { rejectWithValue }) => {
    try {
      const response = await api.get('/auth', { params });
      return response.data.data; 
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const createUser = createAsyncThunk(
  'users/createUser',
  async (data: { username: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/users', data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create user');
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async (data: { id: string; username?: string; email?: string; isActive?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/users/${data.id}`, data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/users/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete user');
    }
  }
);

export const assignRoleToUser = createAsyncThunk(
  'users/assignRoleToUser',
  async (data: { userId: string; roleId: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/${data.userId}/roles/${data.roleId}`, {});
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign role');
    }
  }
);

export const removeRoleFromUser = createAsyncThunk(
  'users/removeRoleFromUser',
  async (data: { userId: string; roleId: string }, { rejectWithValue }) => {
    try {
      await api.delete(`/users/${data.userId}/roles/${data.roleId}`);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove role');
    }
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    resetUsersState: (state) => {
      state.items = [];
      state.nextCursor = null;
      state.hasMore = false;
      state.selectedUser = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Users
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        const { items, nextCursor, hasNextPage } = action.payload;
        const requestedCursor = action.meta.arg.cursor;

        if (!requestedCursor) {
          state.items = items || [];
        } else {
          state.items = [...state.items, ...items || []];
        }

        state.nextCursor = nextCursor || null;
        state.hasMore = hasNextPage || false;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Create User
      .addCase(createUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload.data);
      })
      .addCase(createUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Update User
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.items.findIndex((u) => u.id === action.payload.data.id);
        if (index !== -1) {
          state.items[index] = action.payload.data;
        }
        if (state.selectedUser?.id === action.payload.data.id) {
          state.selectedUser = action.payload.data;
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Delete User
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((u) => u.id !== action.payload);
        if (state.selectedUser?.id === action.payload) {
          state.selectedUser = null;
        }
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Assign Role
      .addCase(assignRoleToUser.fulfilled, (state, action) => {
        const index = state.items.findIndex((u) => u.id === action.payload.data.id);
        if (index !== -1) {
          state.items[index] = action.payload.data;
        }
        if (state.selectedUser?.id === action.payload.data.id) {
          state.selectedUser = action.payload.data;
        }
      })
      .addCase(assignRoleToUser.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Remove Role
      .addCase(removeRoleFromUser.fulfilled, (state, action) => {
        const index = state.items.findIndex((u) => u.id === action.payload.userId);
        if (index !== -1) {
          state.items[index].roles = state.items[index].roles.filter(
            (r) => r.id !== action.payload.roleId
          );
        }
        if (state.selectedUser?.id === action.payload.userId) {
          state.selectedUser.roles = state.selectedUser.roles.filter(
            (r) => r.id !== action.payload.roleId
          );
        }
      })
      .addCase(removeRoleFromUser.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setSelectedUser, resetUsersState } = usersSlice.actions;
export default usersSlice.reducer;