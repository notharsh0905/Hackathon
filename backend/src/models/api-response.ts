export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ErrorDetail {
  field: string;
  issue: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details: ErrorDetail[];
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorBody;
}

export interface HealthStatus {
  status: 'ok';
  service: string;
  timestamp: string;
}
