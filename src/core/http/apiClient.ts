import { ENV } from '../config/env';

const TOKEN_KEY = 'azimute_access_token';
const TENANT_ID_KEY = 'azimute_tenant_id';

export const tokenStorage = {
  getToken: (): string | null => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => sessionStorage.setItem(TOKEN_KEY, token),
  clearToken: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  },
  getTenantId: (): string | null => sessionStorage.getItem(TENANT_ID_KEY),
  setTenantId: (id: string) => sessionStorage.setItem(TENANT_ID_KEY, id),
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStorage.getToken();
  const tenantId = tokenStorage.getTenantId();

  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (tenantId) {
    headers.set('x-tenant-id', tenantId);
  }

  const response = await fetch(`${ENV.API_URL}${path}`, {
    ...init,
    headers,
  });

  if (response.status === 403) {
    const body = await response.json().catch(() => ({}));
    const mensagem = body?.message || 'Você não possui permissão para acessar este recurso.';
    window.dispatchEvent(new CustomEvent('azimute:sem-acesso', { detail: { mensagem } }));
    throw new ApiError(403, mensagem);
  }

  if (response.status === 401) {
    tokenStorage.clearToken();
    throw new ApiError(401, 'Sessão expirada. Faça login novamente.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body?.message || `Erro HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
