// Standard paginated response structure from backend
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

// Standard query params for list endpoints
export interface PaginationParams {
  page?: number;
  page_size?: number;
  search?: string;
}
