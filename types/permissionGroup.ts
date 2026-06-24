import { Permission } from "./permission";

export interface PermissionGroup {
  id: string;
  name: string;
  code: string;
  sortOrder: number;
  createdAt: string;
  createdBy: string | null;
  updatedAt: string;
  updatedBy: string | null;
  permissions: Permission[];
}
