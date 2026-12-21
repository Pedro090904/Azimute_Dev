import React, { createContext, useContext, useEffect, useState } from 'react';
import { ENV } from '../config/env';
import { apiRequest, tokenStorage } from '../http/apiClient';

export interface TenantPublicConfig {
  logoUrl: string | null;
  corPrimaria: string;
  exigeProcessoSei: boolean;
  habilitaSqlSandbox: boolean;
  habilitaBibliotecaPublica: boolean;
}

export interface TenantState {
  id: string | null;
  slug: string;
  nome: string;
  config: TenantPublicConfig;
  loading: boolean;
}

const DEFAULT_CONFIG: TenantPublicConfig = {
  logoUrl: null,
  corPrimaria: '#0ea5e9',
  exigeProcessoSei: true,
  habilitaSqlSandbox: true,
  habilitaBibliotecaPublica: false,
};

interface TenantContextType extends TenantState {
  setTenantSlug: (slug: string) => void;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [slug, setSlug] = useState<string>(ENV.DEFAULT_TENANT_SLUG);
  const [state, setState] = useState<TenantState>({
    id: null,
    slug: ENV.DEFAULT_TENANT_SLUG,
    nome: 'SEMOB-DF • SUTINF',
    config: DEFAULT_CONFIG,
    loading: false,
  });

  useEffect(() => {
    let cancelled = false;
    async function loadTenant() {
      if (ENV.DEMO_MODE && !tokenStorage.getToken()) {
        setState({
          id: null,
          slug,
          nome: slug === 'semob' ? 'SEMOB-DF • SUTINF' : 'Azimute Dev Demo',
          config: {
            ...DEFAULT_CONFIG,
            exigeProcessoSei: slug === 'semob',
            habilitaBibliotecaPublica: slug !== 'semob',
          },
          loading: false,
        });
        return;
      }

      setState((prev) => ({ ...prev, loading: true }));
      try {
        const res = await apiRequest<{
          id: string;
          slug: string;
          nome: string;
          config: TenantPublicConfig;
        }>(`/tenants/${slug}/public-config`);

        if (!cancelled) {
          tokenStorage.setTenantId(res.id);
          setState({
            id: res.id,
            slug: res.slug,
            nome: res.nome,
            config: { ...DEFAULT_CONFIG, ...res.config },
            loading: false,
          });
        }
      } catch {
        if (!cancelled) {
          setState((prev) => ({ ...prev, loading: false }));
        }
      }
    }

    loadTenant();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <TenantContext.Provider value={{ ...state, setTenantSlug: setSlug }}>
      {children}
    </TenantContext.Provider>
  );
};

export function useTenant(): TenantContextType {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error('useTenant deve ser usado dentro de TenantProvider');
  }
  return ctx;
}
