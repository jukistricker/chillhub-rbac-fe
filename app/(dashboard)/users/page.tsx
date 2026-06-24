'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchUsers, deleteUser, setSelectedUser as setSelectedUserToStore } from '@/lib/slices/usersSlice';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Trash2, Edit, Loader2 } from 'lucide-react';
import CreateUserDialog from '@/components/dialogs/CreateUserDialog';
import EditUserDialog from '@/components/dialogs/EditUserDialog';
import AssignRoleDialog from '@/components/dialogs/AssignRoleDialog';

export default function UsersPage() {
  const dispatch = useAppDispatch();
  
  // Đổi sang lấy state quản lý theo Cursor từ Redux Store
  const { items: users, loading, nextCursor, hasMore, selectedUser: storeSelectedUser } = useAppSelector((state) => state.users);
  const [search, setSearch] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showRoleDialog, setShowRoleDialog] = useState(false);

  // Gọi dữ liệu trang đầu tiên khi mount (cursor ban đầu truyền vào bằng null)
  useEffect(() => {
    dispatch(fetchUsers({ cursor: null, pageSize: 10, search: '' }));
  }, [dispatch]);

  // Tìm kiếm: Reset cursor về null để tìm kiếm tập dữ liệu mới từ đầu
  const handleSearch = (value: string) => {
    setSearch(value);
    dispatch(fetchUsers({ cursor: null, pageSize: 10, search: value }));
  };

  // Kích hoạt tải thêm bản ghi tiếp theo nối vào mảng hiện tại
  const handleLoadMore = () => {
    if (hasMore && !loading) {
      dispatch(fetchUsers({ cursor: nextCursor, pageSize: 10, search }));
    }
  };

  const handleDelete = (userId: string) => {
    dispatch(deleteUser(userId));
  };

  const handleEditClick = (user: any) => {
    dispatch(setSelectedUserToStore(user));
    setShowEditDialog(true);
  };

  const handleRoleClick = (user: any) => {
    dispatch(setSelectedUserToStore(user));
    setShowRoleDialog(true);
  };

  console.log(users)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Users Management</h1>
          <p className="text-muted-foreground mt-1">Manage users and assign roles</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by username or full name..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users List</CardTitle>
          <CardDescription>
            {users.length > 0 ? `Showing ${users.length} users` : 'No users loaded'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Full name</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.username}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        {user.fullName}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-[300px]">
                          {user.roles && user.roles.length > 0 ? (
                            user.roles.map((role: any) => (
                              
                              <span key={role.id} className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-xs dark:bg-blue-900 dark:text-blue-200">
                                {role.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-muted-foreground text-sm">No roles</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRoleClick(user)}
                          >
                            Assign Role
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(user)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogTitle>Delete User</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this user? This action cannot be undone.
                              </AlertDialogDescription>
                              <div className="flex gap-2 justify-end">
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(user.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </div>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}

                {/* Loading skeleton/indicator cho trang đầu tiên */}
                {loading && users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Phân trang dạng Infinite Load More */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-muted-foreground">
              Đang hiển thị {users.length} người dùng
            </span>
            <div className="flex items-center gap-2">
              {hasMore ? (
                <Button
                  variant="outline"
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="min-w-[100px]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </Button>
              ) : (
                users.length > 0 && (
                  <span className="text-sm text-muted-foreground italic">
                    All users loaded
                  </span>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <CreateUserDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
      {storeSelectedUser && <EditUserDialog open={showEditDialog} onOpenChange={setShowEditDialog} user={storeSelectedUser} />}
      {storeSelectedUser && <AssignRoleDialog open={showRoleDialog} onOpenChange={setShowRoleDialog} user={storeSelectedUser} />}
    </div>
  );
}