import { CursorRequest } from "./request";

export interface Role {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  permissions: { id: string; name: string }[];
}

export interface RoleFilterRequest extends CursorRequest {
  id?: string | null; // tương ứng Guid? Id từ backend
}