import React, { useEffect, useState } from 'react';
import { Shield, Users, Lock, CheckCircle2 } from 'lucide-react';
import { GrupoUsuario, PerfilGrupo } from '../../../core/auth/types';
import { tokenStorage } from '../../../core/http/apiClient';
import { backendServices } from '../../../core/http/backendServices';

interface TrilhaRegraRow {
  idTrilha?: string;
  idGrupo?: string;
  slug: string;
  titulo: string;
  grupoSlug: string;
  perfisPermitidos: PerfilGrupo[];
}

const GRUPOS_INICIAIS: GrupoUsuario[] = [
  { id: 'grp-sutinf', slug: 'sutinf', nome: 'SUTINF — Subsecretaria de TI', perfil: 'estagiario' },
  { id: 'grp-coinf', slug: 'coinf', nome: 'COINF — Coordenação de Infraestrutura', perfil: 'dev' },
];

const REGRAS_TRILHAS_INICIAIS: TrilhaRegraRow[] = [
  {
    slug: 'semob-onboarding-dev',
    titulo: 'Trilha Oficial de Integração Dev & Dados (SUTINF)',
    grupoSlug: 'sutinf',
    perfisPermitidos: ['estagiario', 'dev', 'servidor', 'supervisor', 'admin'],
  },
  {
    slug: 'semob-arquitetura-avancada',
    titulo: 'Arquitetura Corporativa, Segurança & Deploy (SUTINF)',
    grupoSlug: 'sutinf',
    perfisPermitidos: ['dev', 'servidor', 'supervisor', 'admin'],
  },
];

const TODOS_PERFIS: PerfilGrupo[] = ['estagiario', 'dev', 'servidor', 'supervisor', 'admin'];

export const GruposPermissoesTab: React.FC = () => {
  const [grupos, setGrupos] = useState<GrupoUsuario[]>(GRUPOS_INICIAIS);
  const [regras, setRegras] = useState<TrilhaRegraRow[]>(REGRAS_TRILHAS_INICIAIS);
  const [salvoMsg, setSalvoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenStorage.getToken()) return;

    Promise.all([backendServices.admin.grupos(), backendServices.admin.permissoesTrilhas()])
      .then(([gruposApi, regrasApi]) => {
        if (Array.isArray(gruposApi) && gruposApi.length > 0) {
          setGrupos(
            gruposApi.map((g) => ({
              id: String(g.id_grupo),
              slug: String(g.slug),
              nome: String(g.nome),
              perfil: 'estagiario',
            })),
          );
        }
        if (Array.isArray(regrasApi) && regrasApi.length > 0) {
          setRegras(
            regrasApi.map((r) => ({
              idTrilha: String(r.id_trilha),
              idGrupo: String(r.id_grupo),
              slug: String(r.slug),
              titulo: String(r.titulo),
              grupoSlug: String(r.grupo_slug),
              perfisPermitidos: Array.isArray(r.perfis_permitidos)
                ? (r.perfis_permitidos.map((p) => String(p).toLowerCase()) as PerfilGrupo[])
                : [],
            })),
          );
        }
      })
      .catch(() => {
        // Fallback local se offline
      });
  }, []);

  const togglePerfilNaTrilha = async (regraTarget: TrilhaRegraRow, perfil: PerfilGrupo) => {
    const jaTem = regraTarget.perfisPermitidos.includes(perfil);
    const novosPerfis = jaTem
      ? regraTarget.perfisPermitidos.filter((p) => p !== perfil)
      : [...regraTarget.perfisPermitidos, perfil];

    setRegras((prev) =>
      prev.map((r) =>
        r.slug === regraTarget.slug && r.grupoSlug === regraTarget.grupoSlug
          ? { ...r, perfisPermitidos: novosPerfis }
          : r,
      ),
    );

    if (tokenStorage.getToken() && regraTarget.idTrilha && regraTarget.idGrupo) {
      try {
        await backendServices.admin.atualizarPermissoesTrilha(
          regraTarget.idTrilha,
          regraTarget.idGrupo,
          novosPerfis.map((p) => p.toUpperCase()),
        );
        setSalvoMsg('Permissões salvas no PostgreSQL (tab_permissao_trilha).');
      } catch {
        setSalvoMsg('Erro ao persistir no servidor; alteração mantida apenas localmente.');
      }
    } else {
      setSalvoMsg('Matriz atualizada localmente.');
    }
    setTimeout(() => setSalvoMsg(null), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-brand-600" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Grupos Organizacionais do Tenant
          </h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {grupos.map((g) => (
            <div
              key={g.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">{g.nome}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  {g.slug}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Visibilidade de Trilhas por Grupo & Perfil (tab_permissao_trilha)
            </h3>
          </div>
          {salvoMsg && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {salvoMsg}
            </span>
          )}
        </div>

        <div className="space-y-3">
          {regras.map((regra) => (
            <div
              key={`${regra.slug}-${regra.grupoSlug}`}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{regra.titulo}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    grupo: {regra.grupoSlug} • slug: {regra.slug}
                  </p>
                </div>
                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              </div>

              <div className="flex flex-wrap gap-2">
                {TODOS_PERFIS.map((perfil) => {
                  const ativo = regra.perfisPermitidos.includes(perfil);
                  return (
                    <button
                      key={perfil}
                      type="button"
                      onClick={() => togglePerfilNaTrilha(regra, perfil)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors border ${
                        ativo
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                          : 'bg-slate-100 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {perfil}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
