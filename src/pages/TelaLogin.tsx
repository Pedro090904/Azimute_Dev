import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ShieldCheck, KeyRound, Mail, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';

export const TelaLogin: React.FC = () => {
  const { brandConfig, setLoginMethod } = useApp();
  const [modo, setModo] = useState<'login' | 'cadastro' | 'recuperar'>('login');
  const [email, setEmail] = useState('lucas.mendes@estagio.azimute.dev.br');
  const [senha, setSenha] = useState('••••••••••');
  const [avisoRecuperacao, setAvisoRecuperacao] = useState(false);
  const navigate = useNavigate();

  const handleLoginProprio = (e: React.FormEvent) => {
    e.preventDefault();
    if (modo === 'recuperar') {
      setAvisoRecuperacao(true);
      return;
    }
    setLoginMethod('proprio');
    navigate('/');
  };

  const handleLoginSSO = () => {
    setLoginMethod('sso_institucional');
    navigate('/');
  };

  return (
    <div className="max-w-md mx-auto py-6 space-y-6">
      {/* Brand Lockup */}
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

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-5">
        {/* Phase 2 Institutional SSO Primary Option */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleLoginSSO}
            className="w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs md:text-sm transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{brandConfig.ssoLabel}</span>
          </button>
          <p className="text-[11px] text-center text-slate-500">
            Recomendado para servidores, estagiários e equipe interna [FASE 2]
          </p>
        </div>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          <span className="shrink mx-3 text-[11px] text-slate-400">ou use acesso próprio</span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        </div>

        {avisoRecuperacao ? (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Instruções enviadas!</span>
            </div>
            <p>Se o e-mail {email} estiver cadastrado, você receberá um link seguro para redefinir sua senha.</p>
            <button onClick={() => { setAvisoRecuperacao(false); setModo('login'); }} className="underline font-semibold">
              Voltar ao login
            </button>
          </div>
        ) : (
          <form onSubmit={handleLoginProprio} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label htmlFor="login-email" className="font-semibold text-slate-700 dark:text-slate-300 block">
                E-mail institucional ou pessoal
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {modo !== 'recuperar' && (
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
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 font-semibold transition-colors"
            >
              <span>
                {modo === 'login' ? 'Entrar na Plataforma' : modo === 'cadastro' ? 'Criar Conta de Estagiário' : 'Enviar Link de Recuperação'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Mode links */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button onClick={() => setModo(modo === 'login' ? 'cadastro' : 'login')} className="hover:text-brand-700 dark:hover:text-brand-400">
            {modo === 'login' ? 'Primeiro acesso? Cadastrar' : 'Já tenho conta'}
          </button>
          <button onClick={() => setModo('recuperar')} className="hover:text-brand-700 dark:hover:text-brand-400">
            Esqueci a senha
          </button>
        </div>

        {/* LGPD & Open Library note */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-500 leading-relaxed space-y-2">
          <p>{brandConfig.termoUsoResumo} Seus dados são tratados em conformidade com a LGPD apenas para gestão de trilhas e certificação.</p>
          <Link to="/biblioteca" className="inline-flex items-center gap-1 font-semibold text-brand-700 dark:text-brand-400 hover:underline">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Consultar a Biblioteca Técnica sem login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
