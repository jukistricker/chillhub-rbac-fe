'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchPermissionGroups } from '@/lib/slices/permissionGroupsSlice';
import { assignPermissionGroupToRole, removePermissionGroupFromRole } from '@/lib/slices/rolesSlice';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AssignPermissionGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: any;
}

export default function AssignPermissionGroupDialog({ open, onOpenChange, role }: AssignPermissionGroupDialogProps) {
  const dispatch = useAppDispatch();
  const { items: groups, loading: groupsLoading, error } = useAppSelector((state) => state.permissionGroups);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      dispatch(fetchPermissionGroups({ pageNumber: 1, pageSize: 100 }));
      if (role && role.permissionGroups) {
        setSelectedGroups(role.permissionGroups.map((pg: any) => pg.id));
      }
    }
  }, [open, dispatch, role]);

  const handleGroupChange = (groupId: string, checked: boolean) => {
    if (checked) {
      setSelectedGroups([...selectedGroups, groupId]);
    } else {
      setSelectedGroups(selectedGroups.filter((id) => id !== groupId));
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const currentGroupIds = role.permissionGroups.map((pg: any) => pg.id);
      
      // Remove groups that are no longer selected
      for (const groupId of currentGroupIds) {
        if (!selectedGroups.includes(groupId)) {
          await dispatch(removePermissionGroupFromRole({ roleId: role.id, permissionGroupId: groupId }));
        }
      }

      // Add newly selected groups
      for (const groupId of selectedGroups) {
        if (!currentGroupIds.includes(groupId)) {
          await dispatch(assignPermissionGroupToRole({ roleId: role.id, permissionGroupId: groupId }));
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
          <DialogTitle>Assign Permission Groups to {role?.name}</DialogTitle>
          <DialogDescription>Select permission groups for this role</DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <ScrollArea className="h-[300px] border rounded-md p-4">
          <div className="space-y-3">
            {groupsLoading ? (
              <p className="text-muted-foreground">Loading permission groups...</p>
            ) : groups.length === 0 ? (
              <p className="text-muted-foreground">No permission groups available</p>
            ) : (
              groups.map((group) => (
                <div key={group.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={group.id}
                    checked={selectedGroups.includes(group.id)}
                    onCheckedChange={(checked) => handleGroupChange(group.id, checked as boolean)}
                  />
                  <label htmlFor={group.id} className="text-sm cursor-pointer">
                    {group.name}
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
          <Button type="submit" onClick={handleSubmit} disabled={isLoading || groupsLoading}>
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
