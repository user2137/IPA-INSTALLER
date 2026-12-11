const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export interface UserProfile {
  id: string;
  email: string;
  name?: string | null;
  role: string;
}

export interface IPAFileItem {
  id: string;
  originalFilename: string;
  sizeBytes: string;
  sha256: string;
  status: string;
  appName?: string | null;
  bundleId?: string | null;
  version?: string | null;
  createdAt: string;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(Array.isArray(err.message) ? err.message[0] : err.message ?? 'Request failed');
  }

  return res.json() as Promise<T>;
}
