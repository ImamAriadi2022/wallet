/**
 * Base data transfer object interface.
 */
export interface BaseDTO {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Standard paginated envelope.
 */
export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
