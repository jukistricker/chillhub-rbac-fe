'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { formatToLocalTime } from '@/lib/dateUtils';
import { Permission } from '@/types/permission'; // Giả sử bạn có file định nghĩa type

interface PermissionDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permission: Permission | null;
}

export default function PermissionDetailDialog({ open, onOpenChange, permission }: PermissionDetailDialogProps) {
  if (!permission) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Permission Details</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4 text-sm">
          <div className="grid gap-1">
            <Label className="text-muted-foreground">Name</Label>
            <p className="font-medium">{permission.name}</p>
          </div>
          <div className="grid gap-1">
            <Label className="text-muted-foreground">Code</Label>
            <p className="font-mono bg-secondary p-2 rounded">{permission.code}</p>
          </div>
          <div className="grid gap-1">
            <Label className="text-muted-foreground">Permission Group</Label>
            <p>{permission.permissionGroupName}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 border-t pt-4">
            <div className="grid gap-1">
              <Label className="text-muted-foreground">Created At</Label>
              <p>{formatToLocalTime(permission.createdAt)}</p>
            </div>
            <div className="grid gap-1">
              <Label className="text-muted-foreground">Updated At</Label>
              <p>{formatToLocalTime(permission.updatedAt)}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}