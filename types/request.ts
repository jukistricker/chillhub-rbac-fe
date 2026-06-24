// types/request.ts
export interface CursorRequest {
  cursor?: string | null;
  isDescending?: boolean;
  pageSize?: number;
  search?: string | null;
}

