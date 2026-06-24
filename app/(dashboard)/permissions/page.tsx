"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import {
  fetchPermissions,
  deletePermission,
} from "@/lib/slices/permissionsSlice";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Trash2, Edit, Loader2, Eye } from "lucide-react";
import { formatToLocalTime } from "@/lib/dateUtils";
// Import component Dialog hợp nhất mới tạo
import PermissionFormDialog from "@/components/dialogs/PermissionFormDialog";
import { Permission } from "@/types/permission";
import PermissionDetailDialog from "@/components/dialogs/PermissionDetailDialog";

export default function PermissionsPage() {
  const dispatch = useAppDispatch();
  const {
    items: permissions,
    loading,
    nextCursor,
    hasMore,
  } = useAppSelector((state) => state.permissions);

  const [search, setSearch] = useState("");

  // Dùng 1 state duy nhất cho Dialog
  const [showDialog, setShowDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedPermission, setSelectedPermission] =
    useState<Permission | null>(null);

  const handleViewClick = (permission: Permission) => {
    setSelectedPermission(permission);
    setShowDetailDialog(true);
  };

  useEffect(() => {
    dispatch(fetchPermissions({ cursor: null, pageSize: 10, search: "" }));
  }, [dispatch]);

  const handleSearch = (value: string) => {
    setSearch(value);
    dispatch(fetchPermissions({ cursor: null, pageSize: 10, search: value }));
  };

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      dispatch(fetchPermissions({ cursor: nextCursor, pageSize: 10, search }));
    }
  };

  const handleDelete = (permissionId: string) => {
    dispatch(deletePermission(permissionId));
  };

  // Mở Dialog để Edit
  const handleEditClick = (permission: any) => {
    setSelectedPermission(permission);
    setShowDialog(true);
  };

  // Mở Dialog để Create
  const handleCreateClick = () => {
    setSelectedPermission(null);
    setShowDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Permissions Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage individual permissions
          </p>
        </div>
        <Button onClick={handleCreateClick}>
          <Plus className="h-4 w-4 mr-2" />
          Add Permission
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by permission name or code..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        {/* Phần Table giữ nguyên hoàn toàn như code của bạn */}
        <CardHeader>
          <CardTitle>Permissions List</CardTitle>
          <CardDescription>
            {permissions.length > 0
              ? `Showing ${permissions.length} permissions`
              : "No permissions loaded"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Permission Group</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {permissions.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No permissions found
                    </TableCell>
                  </TableRow>
                ) : (
                  permissions.map((permission) => (
                    <TableRow key={permission.id}>
                      <TableCell className="font-medium">
                        {permission.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {permission.code}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <span className="px-2 py-1 rounded-md bg-purple-100 text-purple-800 text-xs dark:bg-purple-900 dark:text-purple-200">
                            {permission.permissionGroupName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatToLocalTime(permission.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewClick(permission)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(permission)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {loading && permissions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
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
                    "Load More"
                  )}
                </Button>
              ) : (
                permissions.length > 0 && (
                  <span className="text-sm text-muted-foreground italic">
                    All permissions loaded
                  </span>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <PermissionDetailDialog
        open={showDetailDialog}
        onOpenChange={setShowDetailDialog}
        permission={selectedPermission}
      />
      {/* Tích hợp Unified Dialog */}
      <PermissionFormDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        permission={selectedPermission}
      />
    </div>
  );
}
