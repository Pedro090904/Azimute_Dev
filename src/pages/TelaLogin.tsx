import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useTenant } from '../core/tenant/TenantContext';
import { backendServices } from '../core/http/backendServices';
import { ShieldCheck, KeyRound, Mail, ArrowRight, BookOpen, AlertTriangle } from 'lucide-react';

export const TelaLogin: React.FC = () => {
  const { brandConfig, autenticarComApi, setLoginMethod } = useApp();
  const { slug } = useTenant();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLoginProprio = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    try {
      const res = await backendServices.auth.login(email.trim(), senha, slug);
      autenticarComApi(res);
      navigate('/');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha ao autenticar. Verifique e-mail e senha.';
      setErro(msg);
    } finally {
      setCarregando(false);
    }
  };

  const handleLoginSSO = () => {
    setLoginMethod('sso_institucional');
    navigate('/');
  };

  return (
    <div className="max-w-md mx-auto py-6 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-bold text-xl flex items-center justify-center mx-auto shadow-xs">
          {brandConfig.sigla[0]}
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {brandConfig.sigla} Trilhas e Conteúdos
        </h1>
        <p className="text-xs text-slate-500">
          {brandConfig.subtitulo}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-5">
        <form onSubmit={handleLoginProprio} className="space-y-4 text-xs">
          {erro && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{erro}</span>
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="login-email" className="font-semibold text-slate-700 dark:text-slate-300 block">
              E-mail institucional
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                placeholder="nome@semob.df.gov.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="login-senha" className="font-semibold text-slate-700 dark:text-slate-300 block">
              Senha
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-senha"
                type="password"
                required
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold transition-colors"
          >
            <span>{carregando ? 'Autenticando...' : 'Entrar na Plataforma'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          <span className="shrink mx-3 text-[11px] text-slate-400">ou</span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        </div>

        <button
          type="button"
          onClick={handleLoginSSO}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
        >
          <ShieldCheck className="w-4 h-4 text-brand-600" />
          <span>{brandConfig.ssoLabel}</span>
        </button>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Link to="/convite" className="hover:text-brand-700 dark:hover:text-brand-400 font-medium">
            Recebeu um convite? Ativar conta
          </Link>
          <Link to="/privacidade" className="hover:text-brand-700 dark:hover:text-brand-400">
            Privacidade (LGPD)
          </Link>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-500 leading-relaxed space-y-2">
          <p>{brandConfig.termoUsoResumo}</p>
          <Link to="/biblioteca" className="inline-flex items-center gap-1 font-semibold text-brand-700 dark:text-brand-400 hover:underline">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Consultar Biblioteca Técnica</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
