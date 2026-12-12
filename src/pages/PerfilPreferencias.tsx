import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Idioma, BrandTheme } from '../types';
import { Link } from 'react-router-dom';
import {
  User,
  Globe,
  Bell,
  Shield,
  Download,
  Trash2,
  Sun,
  Moon,
  Check,
  KeyRound,
  AlertTriangle
} from 'lucide-react';

export const PerfilPreferencias: React.FC = () => {
  const {
    currentUser,
    updatePreferences,
    idioma,
    setIdioma,
    themeMode,
    toggleThemeMode,
    activeBrand,
    setBrand,
    brandConfig
  } = useApp();

  const [exportado, setExportado] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [exclusaoSolicitada, setExclusaoSolicitada] = useState(false);

  const handleExportarDadosLGPD = () => {
    const pacoteDados = {
      controlador: brandConfig.nomeCompleto,
      baseLegal: 'LGPD — Lei nº 13.709/2018 (Portabilidade e Acesso)',
      dataExportacao: new Date().toISOString(),
      usuario: {
        nome: currentUser.nome,
        email: currentUser.email,
        cargo: currentUser.cargo,
        area: currentUser.area,
        dataIngresso: currentUser.dataIngresso,
        metodoLogin: currentUser.metodoLogin,
        pontosConstancia: currentUser.pontos,
        diasSeguidos: currentUser.diasSeguidos
      },
      preferenciasNotificacao: currentUser.preferenciasNotificacao
    };

    const blob = new Blob([JSON.stringify(pacoteDados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meus-dados-lgpd-${brandConfig.sigla.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportado(true);
    setTimeout(() => setExportado(false), 3500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Conta e Privacidade</span>
            <span aria-hidden="true">·</span>
            <span>Idioma, Notificações e LGPD [FASE 2]</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Perfil e Preferências
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
            Gerencie seus dados cadastrais, preferências de idioma e alertas, tema visual e direitos de privacidade previstos na LGPD.
          </p>
        </div>

        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
        >
          <KeyRound className="w-4 h-4 text-brand-600" />
          <span>Ver Tela de Login SSO</span>
        </Link>
      </div>

      {/* Personal Info Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <User className="w-4 h-4 text-brand-600" />
          Dados da Conta
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-0.5">
            <span className="text-slate-500 block">Nome completo</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{currentUser.nome}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-0.5">
            <span className="text-slate-500 block">E-mail institucional</span>
            <span className="font-mono text-slate-900 dark:text-slate-100">{currentUser.email}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-0.5">
            <span className="text-slate-500 block">Área / Lotação</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{currentUser.area}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-0.5">
            <span className="text-slate-500 block">Método de autenticação ativo</span>
            <span className="font-semibold text-brand-700 dark:text-brand-400">
              {currentUser.metodoLogin === 'sso_institucional' ? 'Login Institucional SSO [FASE 2]' : 'Login Próprio (E-mail e Senha)'}
            </span>
          </div>
        </div>
      </section>

      {/* Appearance, Language & White-label Brand */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Globe className="w-4 h-4 text-brand-600" />
          Idioma, Aparência e Instância White-Label
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Language */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block">Idioma da Interface [FASE 2]</span>
            <div className="flex items-center gap-2">
              {([
                { id: 'pt-BR', label: 'Português (Brasil)' },
                { id: 'en-US', label: 'English (US)' }
              ] as { id: Idioma; label: string }[]).map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setIdioma(opt.id)}
                  className={`px-4 py-2.5 rounded-xl border font-semibold transition-colors ${
                    idioma === opt.id
                      ? 'border-brand-600 bg-brand-50 dark:bg-brand-950/50 text-brand-800 dark:text-brand-200'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div className="space-y-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block">Tema de Leitura</span>
            <button
              onClick={toggleThemeMode}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-slate-800 dark:text-slate-200 transition-colors"
            >
              {themeMode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span>{themeMode === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}</span>
            </button>
          </div>
        </div>

        {/* White-label Preview Switcher */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300 block">
            Marca White-Label Ativa (mesmo código, apenas tokens de marca):
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {([
              { id: 'azimute', label: 'Azimute Dev', desc: 'Verde Esmeralda', swatch: 'bg-emerald-600' },
              { id: 'semob', label: 'SEMOB', desc: 'Azul Institucional', swatch: 'bg-blue-700' },
              { id: 'novagov', label: 'NovaGov', desc: 'Índigo Tecnológico', swatch: 'bg-indigo-600' }
            ] as { id: BrandTheme; label: string; desc: string; swatch: string }[]).map(b => (
              <button
                key={b.id}
                onClick={() => setBrand(b.id)}
                className={`p-3 rounded-xl border text-left transition-colors flex items-center gap-3 ${
                  activeBrand === b.id
                    ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`w-4 h-4 rounded-full shrink-0 ${b.swatch}`} />
                <div>
                  <span className="font-bold text-slate-900 dark:text-slate-100 block">{b.label}</span>
                  <span className="text-[11px] text-slate-500">{b.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Notification Preferences [FASE 2] */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Bell className="w-4 h-4 text-brand-600" />
          Preferências de Notificações [FASE 2]
        </h2>
        <div className="space-y-3 text-xs">
          {[
            { key: 'emailCertificados', titulo: 'E-mail de certificação', desc: 'Avisar quando um certificado for homologado ou atualizado.' },
            { key: 'emailAvaliacoes', titulo: 'E-mail de revisão de entregas', desc: 'Notificar assim que o orientador comentar no seu repositório GitLab.' },
            { key: 'sistemaConteudoAtualizado', titulo: 'Alertas de conteúdo revisado', desc: 'Destacar no sistema quando uma aula já concluída receber nova versão.' },
            { key: 'sistemaChamados', titulo: 'Respostas em chamados de suporte', desc: 'Exibir aviso na central quando houver retorno técnico.' },
            { key: 'sistemaLembretes', titulo: 'Lembretes gentis de constância', desc: 'Lembrete opcional para manter sua sequência de dias de estudo.' }
          ].map(item => {
            const ativo = currentUser.preferenciasNotificacao[item.key as keyof typeof currentUser.preferenciasNotificacao];
            return (
              <label key={item.key} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 cursor-pointer">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 block">{item.titulo}</span>
                  <span className="text-slate-500">{item.desc}</span>
                </div>
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={(e) => updatePreferences({ [item.key]: e.target.checked })}
                  className="w-5 h-5 accent-brand-600 rounded shrink-0"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* LGPD Privacy & Data Controls [FASE 2] */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Shield className="w-4 h-4 text-brand-600" />
          Privacidade e Direitos LGPD [FASE 2]
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Finalidade dos dados: nome, e-mail, área e histórico de avaliações são utilizados exclusivamente para condução da trilha formativa e emissão de certificados institucionais auditáveis no SEI.
        </p>

        {exportado && (
          <div role="status" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Pacote JSON com seus dados pessoais gerado e baixado com sucesso.</span>
          </div>
        )}

        {exclusaoSolicitada && (
          <div role="status" className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Protocolo LGPD registrado. Dados pessoais serão anonimizados em até 15 dias úteis, preservando apenas registros legais de certificados já vinculados a processos SEI.</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={handleExportarDadosLGPD}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-brand-600" />
            <span>Exportar Meus Dados Pessoais (JSON)</span>
          </button>

          {!confirmandoExclusao ? (
            <button
              onClick={() => setConfirmandoExclusao(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-semibold transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Solicitar Exclusão de Dados (LGPD)</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => {
                  setConfirmandoExclusao(false);
                  setExclusaoSolicitada(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                Confirmar Solicitação
              </button>
              <button
                onClick={() => setConfirmandoExclusao(false)}
                className="px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
