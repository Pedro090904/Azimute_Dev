import { apiRequest, tokenStorage } from './apiClient';
import { GrupoUsuario, NivelPermissao } from '../auth/types';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  usuario: {
    id: string;
    nome: string;
    email: string;
    avatarUrl?: string;
    perfil: string;
  };
  tenant: {
    id: string;
    slug: string;
    nome: string;
    config: Record<string, unknown>;
  };
  grupos: GrupoUsuario[];
  rotasPermitidas: string[];
  permissoesServicos: Record<string, NivelPermissao>;
}

export const backendServices = {
  auth: {
    async login(email: string, senha: string, tenantSlug?: string): Promise<LoginResponse> {
      const res = await apiRequest<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, senha, tenantSlug }),
      });
      tokenStorage.setToken(res.accessToken);
      tokenStorage.setTenantId(res.tenant.id);
      return res;
    },
    me: () => apiRequest<Record<string, unknown>>('/auth/me'),
    logout: () => tokenStorage.clearToken(),
  },

  trilhas: {
    listar: () => apiRequest<Record<string, unknown>[]>('/trilhas'),
    detalhe: (id: string) => apiRequest<Record<string, unknown>>(`/trilhas/${id}`),
  },

  sqlSandbox: {
    obterCenario: (slug: string) => apiRequest<Record<string, unknown>>(`/sql-sandbox/${slug}`),
  },

  progresso: {
    registrarEvento: (idEtapa: string, tipoEvento: string, metadados?: Record<string, unknown>) =>
      apiRequest('/progresso/eventos', {
        method: 'POST',
        body: JSON.stringify({ idEtapa, tipoEvento, metadados }),
      }),
    minhaEvolucao: () => apiRequest('/progresso/minha-evolucao'),
  },

  entregas: {
    enviar: (idEtapa: string, urlRepositorio: string, observacaoAluno?: string, checklist?: string[]) =>
      apiRequest('/entregas', {
        method: 'POST',
        body: JSON.stringify({ idEtapa, urlRepositorio, observacaoAluno, checklist }),
      }),
    fila: () => apiRequest<Record<string, unknown>[]>('/entregas/fila'),
    revisar: (idEntrega: string, decisao: 'AJUSTES_SOLICITADOS' | 'APROVADO', comentario: string) =>
      apiRequest(`/entregas/${idEntrega}/revisar`, {
        method: 'POST',
        body: JSON.stringify({ decisao, comentario }),
      }),
  },

  certificados: {
    validarPublico: (codigo: string) => apiRequest<Record<string, unknown>>(`/certificados/validar/${codigo}`),
    fila: () => apiRequest<Record<string, unknown>[]>('/certificados/fila'),
    homologar: (idCertificado: string, processoSei?: string) =>
      apiRequest(`/certificados/${idCertificado}/homologar`, {
        method: 'POST',
        body: JSON.stringify({ processoSei }),
      }),
  },

  biblioteca: {
    artigos: (q?: string) => apiRequest<Record<string, unknown>[]>(`/biblioteca${q ? `?q=${encodeURIComponent(q)}` : ''}`),
    glossario: (q?: string) => apiRequest<Record<string, unknown>[]>(`/biblioteca/glossario${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  },

  suporte: {
    notificacoes: () => apiRequest<Record<string, unknown>[]>('/suporte/notificacoes'),
    criarChamado: (assunto: string, mensagem: string) =>
      apiRequest('/suporte/chamados', {
        method: 'POST',
        body: JSON.stringify({ assunto, mensagem }),
      }),
  },
};
