export interface User {
  id: string;
  username: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  provider?: string;
  externalId?: string;
  lang: number;
  roles: { id: string; name: string }[];
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  roleIds: { id: string; }[];
  permissions: string[];
}
