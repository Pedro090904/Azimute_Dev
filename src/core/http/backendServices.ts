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
    atualizarPreferencias: (preferencias: Record<string, unknown>) =>
      apiRequest<Record<string, unknown>>('/auth/preferencias', {
        method: 'PATCH',
        body: JSON.stringify({ preferencias }),
      }),
    logout: () => tokenStorage.clearToken(),
  },

  trilhas: {
    listar: () => apiRequest<Record<string, unknown>[]>('/trilhas'),
    detalhe: (id: string) => apiRequest<Record<string, unknown>>(`/trilhas/${id}`),
    matricular: (id: string) =>
      apiRequest<Record<string, unknown>>(`/trilhas/${id}/matricular`, { method: 'POST' }),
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
    submeterQuiz: (
      etapaId: string,
      notaPercentual: number,
      aprovado: boolean,
      respostas: Record<string, string>,
    ) =>
      apiRequest(`/progresso/quizzes/${etapaId}/submeter`, {
        method: 'POST',
        body: JSON.stringify({ notaPercentual, aprovado, respostas }),
      }),
    obterAnotacao: (moduloId: string) =>
      apiRequest<Record<string, unknown> | null>(`/progresso/anotacoes/${moduloId}`),
    salvarAnotacao: (moduloId: string, conteudo: string) =>
      apiRequest(`/progresso/anotacoes/${moduloId}`, {
        method: 'PUT',
        body: JSON.stringify({ conteudo }),
      }),
    competencias: () => apiRequest<Record<string, unknown>[]>('/progresso/competencias'),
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
    meus: () => apiRequest<Record<string, unknown>[]>('/certificados/meus'),
    fila: () => apiRequest<Record<string, unknown>[]>('/certificados/fila'),
    homologar: (idCertificado: string, processoSei?: string) =>
      apiRequest(`/certificados/${idCertificado}/homologar`, {
        method: 'POST',
        body: JSON.stringify({ processoSei }),
      }),
    revogar: (idCertificado: string, motivo: string) =>
      apiRequest(`/certificados/${idCertificado}/revogar`, {
        method: 'POST',
        body: JSON.stringify({ motivo }),
      }),
  },

  biblioteca: {
    artigos: (q?: string) => apiRequest<Record<string, unknown>[]>(`/biblioteca${q ? `?q=${encodeURIComponent(q)}` : ''}`),
    glossario: (q?: string) => apiRequest<Record<string, unknown>[]>(`/biblioteca/glossario${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  },

  suporte: {
    notificacoes: () => apiRequest<Record<string, unknown>[]>('/suporte/notificacoes'),
    marcarLida: (id: string) =>
      apiRequest<Record<string, unknown>[]>(`/suporte/notificacoes/${id}/lida`, { method: 'PATCH' }),
    marcarTodasLidas: () =>
      apiRequest<Record<string, unknown>[]>('/suporte/notificacoes/ler-todas', { method: 'PATCH' }),
    listarChamados: () => apiRequest<Record<string, unknown>[]>('/suporte/chamados'),
    criarChamado: (assunto: string, mensagem: string) =>
      apiRequest('/suporte/chamados', {
        method: 'POST',
        body: JSON.stringify({ assunto, mensagem }),
      }),
  },

  supervisor: {
    alunos: () => apiRequest<Record<string, unknown>[]>('/supervisor/alunos'),
    indicadores: () => apiRequest<Record<string, unknown>>('/supervisor/indicadores'),
  },

  admin: {
    grupos: () => apiRequest<Record<string, unknown>[]>('/tenants/grupos'),
    usuarios: () => apiRequest<Record<string, unknown>[]>('/admin/usuarios'),
    permissoesTrilhas: () => apiRequest<Record<string, unknown>[]>('/admin/permissoes-trilhas'),
    atualizarPermissoesTrilha: (idTrilha: string, idGrupo: string, perfisPermitidos: string[]) =>
      apiRequest('/admin/permissoes-trilhas', {
        method: 'PUT',
        body: JSON.stringify({ idTrilha, idGrupo, perfisPermitidos }),
      }),
    atualizarTenantConfig: (config: Record<string, unknown>) =>
      apiRequest('/admin/tenant-config', {
        method: 'PATCH',
        body: JSON.stringify({ config }),
      }),
  },
};
