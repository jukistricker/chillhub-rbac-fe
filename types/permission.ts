export interface Permission {
  id: string;
  name: string;
  code: string;
  permissionGroupId: string;
  permissionGroupName: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface PermissionRequest {
  id?: string;
  name: string;
  code: string;
  permissionGroupId: string | null;
  roleId: string[];
}
