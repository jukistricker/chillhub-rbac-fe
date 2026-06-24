'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchPermissionGroups, deletePermissionGroup, setSelectedGroup as setSelectedGroupToStore } from '@/lib/slices/permissionGroupsSlice';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Trash2, Edit, Loader2 } from 'lucide-react';
import CreatePermissionGroupDialog from '@/components/dialogs/CreatePermissionGroupDialog';
import EditPermissionGroupDialog from '@/components/dialogs/EditPermissionGroupDialog';
import AssignPermissionsDialog from '@/components/dialogs/AssignPermissionsDialog';
import { formatToLocalTime } from '@/lib/dateUtils';

export default function PermissionGroupsPage() {
  const dispatch = useAppDispatch();
  
  // Lấy state mới theo cấu trúc Cursor Pagination từ Redux Store
  const { items: groups, loading, nextCursor, hasMore, selectedGroup: storeSelectedGroup } = useAppSelector((state) => state.permissionGroups);
  
  const [search, setSearch] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPermDialog, setShowPermDialog] = useState(false);

  // Gọi dữ liệu trang đầu tiên khi mount (cursor = null)
  useEffect(() => {
    dispatch(fetchPermissionGroups({ cursor: null, pageSize: 10, search: '' }));
  }, [dispatch]);

  // Xử lý tìm kiếm: Reset cursor về null để tìm kiếm tập bản ghi mới từ đầu
  const handleSearch = (value: string) => {
    setSearch(value);
    dispatch(fetchPermissionGroups({ cursor: null, pageSize: 10, search: value }));
  };

  // Xử lý tải thêm dữ liệu khi nhấn "Load More"
  const handleLoadMore = () => {
    if (hasMore && !loading) {
      dispatch(fetchPermissionGroups({ cursor: nextCursor, pageSize: 10, search }));
    }
  };

  const handleDelete = (groupId: string) => {
    dispatch(deletePermissionGroup(groupId));
  };

  const handleEditClick = (group: any) => {
    dispatch(setSelectedGroupToStore(group));
    setShowEditDialog(true);
  };

  const handlePermClick = (group: any) => {
    dispatch(setSelectedGroupToStore(group));
    setShowPermDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Permission Groups Management</h1>
          <p className="text-muted-foreground mt-1">Manage permission groups and assign permissions</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Permission Group
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Permission Groups</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by permission group name..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Permission Groups List</CardTitle>
          <CardDescription>
            {groups.length > 0 ? `Showing ${groups.length} permission groups` : 'No permission groups loaded'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Sort Order</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No permission groups found
                    </TableCell>
                  </TableRow>
                ) : (
                  groups.map((group) => (
                    <TableRow key={group.id}>
                      <TableCell className="font-medium">{group.name}</TableCell>
                      <TableCell className="text-muted-foreground">{group.code || '—'}</TableCell>
                      <TableCell>{group.sortOrder ?? '—'}</TableCell>
                      <TableCell>{formatToLocalTime(group.createdAt)}</TableCell>
                     
              
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePermClick(group)}
                          >
                            Assign Perm
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(group)}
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
                              <AlertDialogTitle>Delete Permission Group</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this permission group? This action cannot be undone.
                              </AlertDialogDescription>
                              <div className="flex gap-2 justify-end">
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(group.id)}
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

                {/* Hiển thị hiệu ứng loading hàng loạt khi gọi trang đầu */}
                {loading && groups.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Điều khiển phân trang dạng Load More */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-muted-foreground">
              Đang hiển thị {groups.length} bản ghi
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
                groups.length > 0 && (
                  <span className="text-sm text-muted-foreground italic">
                    All permission groups loaded
                  </span>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <CreatePermissionGroupDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
      {storeSelectedGroup && <EditPermissionGroupDialog open={showEditDialog} onOpenChange={setShowEditDialog} group={storeSelectedGroup} />}
      {storeSelectedGroup && <AssignPermissionsDialog open={showPermDialog} onOpenChange={setShowPermDialog} group={storeSelectedGroup} />}
    </div>
  );
}