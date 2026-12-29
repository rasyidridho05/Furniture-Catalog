// Dibaca saat build oleh Vite dari env VITE_API_BASE_URL (bukan rahasia: tetap terlihat di bundle).
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
).replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'accessToken';
export const USER_STORAGE_KEY = 'authUser';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions extends RequestInit {
  withAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { withAuth = false, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(customHeaders as Record<string, string> | undefined),
  };

  if (withAuth) {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const pesan = Array.isArray(body?.message)
      ? body.message.join(', ')
      : (body?.message ??
        (res.status === 429
          ? 'Terlalu banyak percobaan. Silakan coba lagi nanti.'
          : 'Terjadi kesalahan pada server'));
    throw new ApiError(pesan, res.status);
  }

  return res.json();
}
