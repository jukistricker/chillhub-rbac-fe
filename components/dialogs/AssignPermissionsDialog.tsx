'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchPermissions } from '@/lib/slices/permissionsSlice';
import { assignPermissionToGroup, removePermissionFromGroup } from '@/lib/slices/permissionGroupsSlice';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AssignPermissionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: any;
}

export default function AssignPermissionsDialog({ open, onOpenChange, group }: AssignPermissionsDialogProps) {
  const dispatch = useAppDispatch();
  const { items: permissions, loading: permsLoading, error } = useAppSelector((state) => state.permissions);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      dispatch(fetchPermissions({ pageNumber: 1, pageSize: 100 }));
      if (group && group.permissions) {
        setSelectedPermissions(group.permissions.map((p: any) => p.id));
      }
    }
  }, [open, dispatch, group]);

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    if (checked) {
      setSelectedPermissions([...selectedPermissions, permissionId]);
    } else {
      setSelectedPermissions(selectedPermissions.filter((id) => id !== permissionId));
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const currentPermIds = group.permissions.map((p: any) => p.id);
      
      // Remove permissions that are no longer selected
      for (const permId of currentPermIds) {
        if (!selectedPermissions.includes(permId)) {
          await dispatch(removePermissionFromGroup({ groupId: group.id, permissionId: permId }));
        }
      }

      // Add newly selected permissions
      for (const permId of selectedPermissions) {
        if (!currentPermIds.includes(permId)) {
          await dispatch(assignPermissionToGroup({ groupId: group.id, permissionId: permId }));
        }
      }

      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign Permissions to {group?.name}</DialogTitle>
          <DialogDescription>Select permissions for this group</DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <ScrollArea className="h-[300px] border rounded-md p-4">
          <div className="space-y-3">
            {permsLoading ? (
              <p className="text-muted-foreground">Loading permissions...</p>
            ) : permissions.length === 0 ? (
              <p className="text-muted-foreground">No permissions available</p>
            ) : (
              permissions.map((permission) => (
                <div key={permission.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={permission.id}
                    checked={selectedPermissions.includes(permission.id)}
                    onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
                  />
                  <label htmlFor={permission.id} className="text-sm cursor-pointer">
                    {permission.name}
                  </label>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit} disabled={isLoading || permsLoading}>
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
