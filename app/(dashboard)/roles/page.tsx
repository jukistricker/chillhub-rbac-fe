'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchRoles, deleteRole, resetPagination } from '@/lib/slices/rolesSlice';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Trash2, Edit, Loader2 } from 'lucide-react';
import CreateRoleDialog from '@/components/dialogs/CreateRoleDialog';
import EditRoleDialog from '@/components/dialogs/EditRoleDialog';
import AssignPermissionGroupDialog from '@/components/dialogs/AssignPermissionGroupDialog';

export default function RolesPage() {
  const dispatch = useAppDispatch();
  
  // Lấy các state mới theo cấu trúc Cursor Pagination từ Redux Store
  const { items: roles, loading, nextCursor, hasMore } = useAppSelector((state) => state.roles);
  
  const [search, setSearch] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPGDialog, setShowPGDialog] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>(null);

  // Load trang đầu tiên khi component được mount (cursor = null)
  useEffect(() => {
    dispatch(fetchRoles({ cursor: null, pageSize: 10, search: '' }));
  }, [dispatch]);

  // Xử lý tìm kiếm: Reset danh sách cũ và lấy dữ liệu trang đầu của từ khóa mới
  const handleSearch = (value: string) => {
    setSearch(value);
    dispatch(fetchRoles({ cursor: null, pageSize: 10, search: value }));
  };

  // Xử lý khi nhấn nút Tải thêm dữ liệu (Load More)
  const handleLoadMore = () => {
    if (hasMore && !loading) {
      dispatch(fetchRoles({ cursor: nextCursor, pageSize: 10, search }));
    }
  };

  const handleDelete = (roleId: string) => {
    dispatch(deleteRole(roleId));
  };

  const handleEditClick = (role: any) => {
    setSelectedRole(role);
    setShowEditDialog(true);
  };

  const handlePGClick = (role: any) => {
    setSelectedRole(role);
    setShowPGDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Roles Management</h1>
          <p className="text-muted-foreground mt-1">Manage roles and assign permission groups</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Role
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by role name..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Roles List</CardTitle>
          <CardDescription>
            {roles.length > 0 ? `Showing ${roles.length} roles` : 'No roles loaded'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No roles found
                    </TableCell>
                  </TableRow>
                ) : (
                  roles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium">{role.name}</TableCell>
                      <TableCell className="text-muted-foreground">{role.description || '—'}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                          role.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {role.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {role.permissions && role.permissions.length > 0 ? (
                            role.permissions.map((pg: any) => (
                              <span key={pg.id} className="px-2 py-1 rounded-md bg-purple-100 text-purple-800 text-xs dark:bg-purple-900 dark:text-purple-200">
                                {pg.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-muted-foreground text-sm">No groups</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePGClick(role)}
                          >
                            Assign PG
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(role)}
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
                              <AlertDialogTitle>Delete Role</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this role? This action cannot be undone.
                              </AlertDialogDescription>
                              <div className="flex gap-2 justify-end">
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(role.id)}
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
                
                {/* Hiển thị hàng Loading hàng loạt khi đang fetch dữ liệu trang đầu */}
                {loading && roles.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Khu vực điều hướng phân trang được viết lại theo kiến trúc Cursor */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-muted-foreground">
              Đang hiển thị {roles.length} bản ghi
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
                roles.length > 0 && (
                  <span className="text-sm text-muted-foreground italic">
                    All roles loaded
                  </span>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <CreateRoleDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
      {selectedRole && <EditRoleDialog open={showEditDialog} onOpenChange={setShowEditDialog} role={selectedRole} />}
      {selectedRole && <AssignPermissionGroupDialog open={showPGDialog} onOpenChange={setShowPGDialog} role={selectedRole} />}
    </div>
  );
}