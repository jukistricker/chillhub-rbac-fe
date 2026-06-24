'use client';

import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { fetchPermissionGroups } from '@/lib/slices/permissionGroupsSlice';
import { fetchRoles } from '@/lib/slices/rolesSlice';
import { createPermission, updatePermission } from '@/lib/slices/permissionsSlice'; 
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Loader2, Check } from 'lucide-react';

interface PermissionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permission?: any | null; 
}

export default function PermissionFormDialog({ open, onOpenChange, permission }: PermissionFormDialogProps) {
  const dispatch = useAppDispatch();
  const isEdit = !!permission;

  // Global State
  const { items: groups, loading: groupsLoading } = useAppSelector(state => state.permissionGroups);
  const { items: roles, loading: rolesLoading } = useAppSelector(state => state.roles);
  const isSubmitting = useAppSelector(state => state.permissions?.loading || false); 

  // Local Form State
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  
  // Selection State
  const [selectedGroup, setSelectedGroup] = useState<any | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<any[]>([]);

  // Search Input & Dropdown State
  const [groupSearch, setGroupSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  // 1. Khởi tạo dữ liệu khi mở Dialog
  useEffect(() => {
    if (open) {
      if (isEdit && permission) {
        setName(permission.name || '');
        setCode(permission.code || '');
        // Gán lại selectedGroup và selectedRoles từ permission hiện tại (nếu có)
      } else {
        setName('');
        setCode('');
        setSelectedGroup(null);
        setSelectedRoles([]);
      }
      setGroupSearch('');
      setRoleSearch('');
      setShowGroupDropdown(false);
      setShowRoleDropdown(false);
    }
  }, [open, permission, isEdit]);

  // 2. Debounce Search cho Permission Group (Chỉ gọi khi Dropdown đang mở / Input đang được focus)
  useEffect(() => {
    if (!open || !showGroupDropdown) return;
    const timer = setTimeout(() => {
      dispatch(fetchPermissionGroups({ cursor: null, pageSize: 10, search: groupSearch }));
    }, 500);
    return () => clearTimeout(timer);
  }, [groupSearch, open, showGroupDropdown, dispatch]);

  // 3. Debounce Search cho Roles (Chỉ gọi khi Dropdown đang mở / Input đang được focus)
  useEffect(() => {
    if (!open || !showRoleDropdown) return;
    const timer = setTimeout(() => {
      dispatch(fetchRoles({ cursor: null, pageSize: 10, search: roleSearch }));
    }, 500);
    return () => clearTimeout(timer);
  }, [roleSearch, open, showRoleDropdown, dispatch]);

  const handleToggleRole = (role: any) => {
    if (selectedRoles.some(r => r.id === role.id)) {
      setSelectedRoles(prev => prev.filter(r => r.id !== role.id));
    } else {
      setSelectedRoles(prev => [...prev, role]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = [{
      ...(isEdit ? { id: permission.id } : {}),
      name,
      code,
      permissionGroupId: selectedGroup?.id || null,
      roleId: selectedRoles.map(r => r.id)
    }];

    try {
      if (isEdit) {
        await dispatch(updatePermission(payload)).unwrap();
      } else {
        await dispatch(createPermission(payload)).unwrap();
      }
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save permission:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Permission' : 'Create New Permission'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Permission Name</Label>
              <Input id="name" value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. View Users" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="code">Code</Label>
              <Input id="code" value={code} onChange={e => setCode(e.target.value)} required placeholder="e.g. USERS.VIEW" />
            </div>

            {/* Permission Group Selection */}
            <div className="grid gap-2">
              <Label>Assign to Permission Group (Select 1)</Label>
              {selectedGroup && (
                <div className="flex items-center gap-2 mb-2 p-2 bg-secondary rounded-md text-sm">
                  <span className="flex-1 font-medium">{selectedGroup.name}</span>
                  <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setSelectedGroup(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              {!selectedGroup && (
                <div className="relative">
                  <Input 
                    placeholder="Search permission group..." 
                    value={groupSearch} 
                    onChange={e => setGroupSearch(e.target.value)}
                    onFocus={() => setShowGroupDropdown(true)}
                    onBlur={() => setShowGroupDropdown(false)}
                  />
                  {showGroupDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-md shadow-md max-h-40 overflow-y-auto">
                      {groupsLoading ? (
                        <div className="p-3 text-center text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin mx-auto" /></div>
                      ) : groups.length > 0 ? (
                        groups.map(group => (
                          <div 
                            key={group.id} 
                            className="px-3 py-2 text-sm hover:bg-secondary cursor-pointer"
                            onMouseDown={(e) => e.preventDefault()} // Ngăn mất focus của input khi click
                            onClick={() => { 
                              setSelectedGroup(group); 
                              setGroupSearch(''); 
                              setShowGroupDropdown(false);
                            }}
                          >
                            {group.name} <span className="text-muted-foreground text-xs">({group.code})</span>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-center text-sm text-muted-foreground">No groups found</div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Role Selection */}
            <div className="grid gap-2">
              <Label>Assign to Roles (Multiple)</Label>
              {selectedRoles.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {selectedRoles.map(role => (
                    <div key={role.id} className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                      {role.name}
                      <Button type="button" variant="ghost" size="sm" className="h-4 w-4 p-0 rounded-full hover:bg-primary/20" onClick={() => handleToggleRole(role)}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              <div className="relative">
                <Input 
                  placeholder="Search roles to add..." 
                  value={roleSearch} 
                  onChange={e => setRoleSearch(e.target.value)}
                  onFocus={() => setShowRoleDropdown(true)}
                  onBlur={() => setShowRoleDropdown(false)}
                />
                {showRoleDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-md shadow-md max-h-40 overflow-y-auto">
                    {rolesLoading ? (
                      <div className="p-3 text-center text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin mx-auto" /></div>
                    ) : roles.length > 0 ? (
                      roles.map(role => {
                        const isSelected = selectedRoles.some(r => r.id === role.id);
                        return (
                          <div 
                            key={role.id} 
                            className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-secondary ${isSelected ? 'bg-secondary/50' : ''}`}
                            onMouseDown={(e) => e.preventDefault()} // Ngăn mất focus của input khi click
                            onClick={() => {
                              handleToggleRole(role);
                              // Không gọi setShowRoleDropdown(false) ở đây để người dùng có thể chọn nhiều role liên tiếp
                            }}
                          >
                            <span>{role.name}</span>
                            {isSelected && <Check className="h-4 w-4 text-primary" />}
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-sm text-muted-foreground">No roles found</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isEdit ? 'Save Changes' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}