type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: any;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ApiClientConfig {
  baseUrl: string;
  accessToken?: string;
  refreshToken?: string;
  onTokenRefresh?: (accessToken: string, refreshToken: string) => void;
  onAuthError?: () => void;
}

class ApiClient {
  private config: ApiClientConfig;
  private refreshPromise: Promise<boolean> | null = null;

  constructor(config: Partial<ApiClientConfig> = {}) {
    this.config = {
      baseUrl: config.baseUrl || (typeof window !== 'undefined' ? '' : 'http://localhost:3000'),
      ...config,
    };
  }

  setTokens(accessToken: string, refreshToken: string) {
    this.config.accessToken = accessToken;
    this.config.refreshToken = refreshToken;
  }

  clearTokens() {
    this.config.accessToken = undefined;
    this.config.refreshToken = undefined;
  }

  setTokenRefreshHandler(handler?: (accessToken: string, refreshToken: string) => void) {
    this.config.onTokenRefresh = handler;
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body?: any,
    options: { skipAuth?: boolean; skipRefresh?: boolean } = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.config.baseUrl}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (!options.skipAuth && this.config.accessToken) {
      headers['Authorization'] = `Bearer ${this.config.accessToken}`;
    }

    try {
      let res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      // Auto-refresh on 401
      if (res.status === 401 && !options.skipAuth && !options.skipRefresh && this.config.refreshToken) {
        const refreshed = await this.tryRefreshToken();
        if (refreshed) {
          headers['Authorization'] = `Bearer ${this.config.accessToken}`;
          res = await fetch(url, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
          });
        } else {
          this.config.onAuthError?.();
          return { success: false, error: 'Session expired. Please login again.' };
        }
      }

      const json = await res.json();

      if (!res.ok) {
        return {
          success: false,
          error: json.error || json.message || 'An error occurred',
          details: json.details,
        };
      }

      return json;
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Network error',
      };
    }
  }

  private async tryRefreshToken(): Promise<boolean> {
    // Deduplicate concurrent refresh attempts
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = this.executeRefresh();
    const result = await this.refreshPromise;
    this.refreshPromise = null;
    return result;
  }

  private async executeRefresh(): Promise<boolean> {
    try {
      const res = await fetch(`${this.config.baseUrl}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.config.refreshToken }),
      });

      if (!res.ok) return false;

      const json = await res.json();
      if (json.success && json.data) {
        this.config.accessToken = json.data.accessToken;
        this.config.refreshToken = json.data.refreshToken;
        this.config.onTokenRefresh?.(json.data.accessToken, json.data.refreshToken);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // Convenience methods
  async get<T>(path: string, options?: { skipAuth?: boolean }): Promise<ApiResponse<T>> {
    return this.request<T>('GET', path, undefined, options);
  }

  async post<T>(path: string, body?: any, options?: { skipAuth?: boolean }): Promise<ApiResponse<T>> {
    return this.request<T>('POST', path, body, options);
  }

  async put<T>(path: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', path, body);
  }

  async patch<T>(path: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', path, body);
  }

  async delete<T>(path: string): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', path);
  }

  // Pagination helper
  async getPaginated<T>(path: string, page = 1, limit = 20, params?: Record<string, string>): Promise<ApiResponse<PaginatedResponse<T>>> {
    const query = new URLSearchParams({ page: String(page), limit: String(limit), ...params });
    return this.get<PaginatedResponse<T>>(`${path}?${query}`);
  }
}

export const apiClient = new ApiClient();
export type { ApiResponse, PaginatedResponse };
export default ApiClient;
