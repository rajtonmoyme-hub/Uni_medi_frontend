const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export const ACCESS_TOKEN_STORAGE_KEY = 'ump_auth_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'ump_refresh_token';
export const SESSION_EXPIRED_EVENT = 'ump:session-expired';

export function setAuthTokens(
  accessToken: string,
  refreshToken?: string | null
): void {
  localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  }
}

export function clearAuthTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
}

let inFlightRefreshPromise: Promise<string | null> | null = null;

async function attemptTokenRefresh(): Promise<string | null> {
  if (inFlightRefreshPromise) {
    return inFlightRefreshPromise;
  }

  const refreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
  if (!refreshToken) {
    return null;
  }

  inFlightRefreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        clearAuthTokens();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
        }
        return null;
      }

      const data = await response.json().catch(() => ({}));
      const nextAccess = data.accessToken || data.token;
      if (!nextAccess) {
        clearAuthTokens();
        return null;
      }

      setAuthTokens(nextAccess, data.refreshToken || refreshToken);
      return nextAccess as string;
    } catch {
      return null;
    } finally {
      inFlightRefreshPromise = null;
    }
  })();

  return inFlightRefreshPromise;
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: any;
  actingPatientId?: string | null;
  headers?: Record<string, string>;
  skipAuthRefresh?: boolean;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const normalizedEndpoint = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`;

  const executeFetch = async (overrideToken?: string | null) => {
    const token =
      overrideToken !== undefined
        ? overrideToken
        : localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    const actingPatientId =
      options.actingPatientId !== undefined
        ? options.actingPatientId
        : localStorage.getItem('ump_acting_patient_id');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (actingPatientId) {
      headers['x-acting-patient-id'] = actingPatientId;
    }

    return fetch(`${API_BASE_URL}${normalizedEndpoint}`, {
      method: options.method || 'GET',
      headers,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  };

  let response = await executeFetch();

  const isAuthEndpoint =
    normalizedEndpoint.startsWith('/auth/login') ||
    normalizedEndpoint.startsWith('/auth/refresh') ||
    normalizedEndpoint.startsWith('/auth/register') ||
    normalizedEndpoint.startsWith('/auth/verify-otp');

  if (
    response.status === 401 &&
    !options.skipAuthRefresh &&
    !isAuthEndpoint &&
    localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)
  ) {
    const peek = await response
      .clone()
      .json()
      .catch(() => ({}));
    if (peek?.code !== 'INVALID_CURRENT_PASSWORD') {
      const refreshedAccessToken = await attemptTokenRefresh();
      if (refreshedAccessToken) {
        response = await executeFetch(refreshedAccessToken);
      }
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err: any = new Error(
      data.error || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data as T;
}
