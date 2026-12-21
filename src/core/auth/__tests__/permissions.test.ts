import { describe, it, expect } from 'vitest';
import {
  resolverPermissoesPorPerfil,
  verificarAcesso,
  podeVisualizarTrilha,
} from '../permissions';
import { GrupoUsuario, RegraAcessoTrilha } from '../types';

describe('Controle de Acesso (Grupos, Perfis, Rotas e Trilhas)', () => {
  it('deve bloquear /admin e /supervisor para perfil aluno/estagiario', () => {
    const perms = resolverPermissoesPorPerfil('aluno');
    expect(verificarAcesso(perms, '/trilhas', 'LEITURA')).toBe(true);
    expect(verificarAcesso(perms, '/entregas', 'ESCRITA')).toBe(true);
    expect(verificarAcesso(perms, '/supervisor', 'LEITURA')).toBe(false);
    expect(verificarAcesso(perms, '/admin', 'LEITURA')).toBe(false);
  });

  it('deve liberar /supervisor com ESCRITA para supervisor, mas bloquear /admin', () => {
    const perms = resolverPermissoesPorPerfil('supervisor');
    expect(verificarAcesso(perms, '/supervisor', 'ESCRITA')).toBe(true);
    expect(verificarAcesso(perms, '/admin', 'LEITURA')).toBe(false);
  });

  it('deve permitir que estagiário SUTINF veja trilha SUTINF de estagiário, mas bloqueie trilha SUTINF de dev', () => {
    const gruposEstagiarioSutinf: GrupoUsuario[] = [
      { id: 'g1', slug: 'sutinf', nome: 'SUTINF', perfil: 'estagiario' },
    ];

    const regraTrilhaOnboarding: RegraAcessoTrilha[] = [
      { grupoSlug: 'sutinf', perfisPermitidos: ['estagiario', 'dev'] },
    ];

    const regraTrilhaArquiteturaAvancada: RegraAcessoTrilha[] = [
      { grupoSlug: 'sutinf', perfisPermitidos: ['dev', 'servidor'] },
    ];

    expect(podeVisualizarTrilha(gruposEstagiarioSutinf, regraTrilhaOnboarding)).toBe(true);
    expect(podeVisualizarTrilha(gruposEstagiarioSutinf, regraTrilhaArquiteturaAvancada)).toBe(false);
  });
});
