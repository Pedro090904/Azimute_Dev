import { UserRole } from '../../types';
import { ContextoPermissoes, GrupoUsuario, NivelPermissao, RegraAcessoTrilha } from './types';

export const ROTAS_PUBLICAS = ['/', '/login', '/convite', '/validar', '/suporte', '/privacidade', '/404'];

const MAPA_PERMISSOES_PADRAO: Record<UserRole, Omit<ContextoPermissoes, 'grupos'>> = {
  aluno: {
    rotasPermitidas: ['/', '/trilhas', '/competencias', '/biblioteca', '/certificados', '/notificacoes', '/perfil', '/suporte', '/validar'],
    permissoesServicos: {
      '/trilhas': 'LEITURA',
      '/entregas': 'ESCRITA',
      '/biblioteca': 'LEITURA',
      '/certificados': 'LEITURA',
      '/competencias': 'LEITURA',
      '/supervisor': 'NENHUM',
      '/admin': 'NENHUM',
    },
  },
  dev: {
    rotasPermitidas: ['/', '/trilhas', '/competencias', '/biblioteca', '/certificados', '/notificacoes', '/perfil', '/suporte', '/validar'],
    permissoesServicos: {
      '/trilhas': 'LEITURA',
      '/entregas': 'ESCRITA',
      '/biblioteca': 'LEITURA',
      '/certificados': 'LEITURA',
      '/competencias': 'LEITURA',
      '/supervisor': 'NENHUM',
      '/admin': 'NENHUM',
    },
  },
  servidor: {
    rotasPermitidas: ['/', '/trilhas', '/competencias', '/biblioteca', '/certificados', '/notificacoes', '/perfil', '/suporte', '/validar'],
    permissoesServicos: {
      '/trilhas': 'LEITURA',
      '/entregas': 'ESCRITA',
      '/biblioteca': 'LEITURA',
      '/certificados': 'LEITURA',
      '/competencias': 'LEITURA',
      '/supervisor': 'NENHUM',
      '/admin': 'NENHUM',
    },
  },
  supervisor: {
    rotasPermitidas: ['/', '/trilhas', '/competencias', '/biblioteca', '/certificados', '/supervisor', '/notificacoes', '/perfil', '/suporte', '/validar'],
    permissoesServicos: {
      '/trilhas': 'LEITURA',
      '/entregas': 'ESCRITA',
      '/biblioteca': 'LEITURA',
      '/certificados': 'ESCRITA',
      '/competencias': 'LEITURA',
      '/supervisor': 'ESCRITA',
      '/admin': 'NENHUM',
    },
  },
  admin: {
    rotasPermitidas: ['/', '/trilhas', '/competencias', '/biblioteca', '/certificados', '/supervisor', '/admin', '/notificacoes', '/perfil', '/suporte', '/validar'],
    permissoesServicos: {
      '/trilhas': 'ESCRITA',
      '/entregas': 'ESCRITA',
      '/biblioteca': 'ESCRITA',
      '/certificados': 'ESCRITA',
      '/competencias': 'ESCRITA',
      '/supervisor': 'ESCRITA',
      '/admin': 'ESCRITA',
    },
  },
};

export function resolverPermissoesPorPerfil(
  role: UserRole,
  grupos: GrupoUsuario[] = [{ id: 'grp-sutinf', slug: 'sutinf', nome: 'SUTINF', perfil: role === 'aluno' ? 'estagiario' : role }]
): ContextoPermissoes {
  const base = MAPA_PERMISSOES_PADRAO[role] || MAPA_PERMISSOES_PADRAO.aluno;
  return {
    ...base,
    grupos,
  };
}

/**
 * Checagem oficial de permissões de acesso (espelhada do BoilerPlate_Front_end).
 */
export function verificarAcesso(
  permissoes: ContextoPermissoes | null,
  endpoint: string,
  nivelRequerido: 'LEITURA' | 'ESCRITA' = 'LEITURA'
): boolean {
  const baseEndpoint = endpoint.split('?')[0];
  if (ROTAS_PUBLICAS.includes(baseEndpoint)) {
    return true;
  }

  if (!permissoes) return false;

  const nivelServico: NivelPermissao | undefined = permissoes.permissoesServicos[baseEndpoint];
  if (nivelServico === 'NENHUM') {
    return false;
  }

  const temRota =
    permissoes.rotasPermitidas.includes(baseEndpoint) ||
    permissoes.rotasPermitidas.some((r) => r !== '/' && (baseEndpoint.startsWith(r + '/') || r === baseEndpoint));

  if (!temRota && !nivelServico) {
    return false;
  }

  if (nivelRequerido === 'ESCRITA') {
    return nivelServico === 'ESCRITA';
  }

  return true;
}

/**
 * Valida se o usuário (combinando seus grupos + perfis) pode visualizar uma trilha/módulo específico.
 * Exemplo: usuário no grupo 'sutinf' com perfil 'estagiario' vê trilhas 'sutinf' liberadas para 'estagiario',
 * mas não vê trilhas 'sutinf' restritas a 'dev' ou 'servidor'.
 */
export function podeVisualizarTrilha(
  gruposUsuario: GrupoUsuario[],
  regras: RegraAcessoTrilha[] | undefined
): boolean {
  if (!regras || regras.length === 0) return true;

  return regras.some((regra) =>
    gruposUsuario.some((g) => {
      const grupoBate = !regra.grupoSlug || regra.grupoSlug === g.slug;
      const perfilBate =
        regra.perfisPermitidos.includes('TODOS') ||
        regra.perfisPermitidos.includes(g.perfil);
      return grupoBate && perfilBate;
    })
  );
}
