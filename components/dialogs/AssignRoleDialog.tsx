'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchRoles, assignPermissionGroupToRole } from '@/lib/slices/rolesSlice';
import { assignRoleToUser, removeRoleFromUser } from '@/lib/slices/usersSlice';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AssignRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: any;
}

export default function AssignRoleDialog({ open, onOpenChange, user }: AssignRoleDialogProps) {
  const dispatch = useAppDispatch();
  const { items: roles, loading: rolesLoading, error } = useAppSelector((state) => state.roles);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      dispatch(fetchRoles({ pageNumber: 1, pageSize: 100 }));
      if (user && user.roles) {
        setSelectedRoles(user.roles.map((r: any) => r.id));
      }
    }
  }, [open, dispatch, user]);

  const handleRoleChange = (roleId: string, checked: boolean) => {
    if (checked) {
      setSelectedRoles([...selectedRoles, roleId]);
    } else {
      setSelectedRoles(selectedRoles.filter((id) => id !== roleId));
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const currentRoleIds = user.roles.map((r: any) => r.id);
      
      // Remove roles that are no longer selected
      for (const roleId of currentRoleIds) {
        if (!selectedRoles.includes(roleId)) {
          await dispatch(removeRoleFromUser({ userId: user.id, roleId }));
        }
      }

      // Add newly selected roles
      for (const roleId of selectedRoles) {
        if (!currentRoleIds.includes(roleId)) {
          await dispatch(assignRoleToUser({ userId: user.id, roleId }));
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
          <DialogTitle>Assign Roles to {user?.username}</DialogTitle>
          <DialogDescription>Select roles for this user</DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <ScrollArea className="h-[300px] border rounded-md p-4">
          <div className="space-y-3">
            {rolesLoading ? (
              <p className="text-muted-foreground">Loading roles...</p>
            ) : roles.length === 0 ? (
              <p className="text-muted-foreground">No roles available</p>
            ) : (
              roles.map((role) => (
                <div key={role.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={role.id}
                    checked={selectedRoles.includes(role.id)}
                    onCheckedChange={(checked) => handleRoleChange(role.id, checked as boolean)}
                  />
                  <label htmlFor={role.id} className="text-sm cursor-pointer">
                    {role.name}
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
          <Button type="submit" onClick={handleSubmit} disabled={isLoading || rolesLoading}>
            {isLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
