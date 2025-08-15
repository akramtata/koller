import { ApiResponse, PaginatedResponse } from './api';

// Utility type for making all properties optional
export type Partial<T> = {
  [P in keyof T]?: T[P];
};

// Utility type for making all properties required
export type Required<T> = {
  [P in keyof T]-?: T[P];
};

// Utility type for picking specific properties
export type Pick<T, K extends keyof T> = {
  [P in K]: T[P];
};

// Utility type for omitting specific properties
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

// Utility type for API response with pagination
export type PaginatedApiResponse<T> = ApiResponse<PaginatedResponse<T>>;

// Utility type for API response without pagination
export type SimpleApiResponse<T> = ApiResponse<T>;

// Utility type for form data
export type FormData = {
  [key: string]: string | Blob | File;
};

// Utility type for query parameters
export type QueryParams = {
  [key: string]: string | number | boolean | undefined;
};

// Utility type for API error response
export type ApiErrorResponse = {
  status: number;
  message: string;
  errors?: {
    [key: string]: string[];
  };
};

// Utility type for API success response
export type ApiSuccessResponse<T> = {
  status: number;
  message: string;
  data: T;
};

// Utility type for API response with metadata
export type ApiResponseWithMetadata<T, M> = {
  data: T;
  metadata: M;
};

// Utility type for API response with pagination metadata
export type PaginatedApiResponseWithMetadata<T, M> = {
  data: T[];
  metadata: M;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

// Utility type for API response with error handling
export type ApiResponseWithError<T> = {
  data: T | null;
  error: ApiErrorResponse | null;
  isLoading: boolean;
};

// Utility type for API response with loading state
export type ApiResponseWithLoading<T> = {
  data: T | null;
  isLoading: boolean;
};

// Utility type for API response with error and loading state
export type ApiResponseWithErrorAndLoading<T> = {
  data: T | null;
  error: ApiErrorResponse | null;
  isLoading: boolean;
};

// Utility type for API response with success and error state
export type ApiResponseWithSuccessAndError<T> = {
  data: T | null;
  error: ApiErrorResponse | null;
  isSuccess: boolean;
};

// Utility type for API response with all states
export type ApiResponseWithAllStates<T> = {
  data: T | null;
  error: ApiErrorResponse | null;
  isLoading: boolean;
  isSuccess: boolean;
}; 