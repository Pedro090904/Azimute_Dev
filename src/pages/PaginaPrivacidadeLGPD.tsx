import React from 'react';
import { ShieldCheck, Lock, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTenant } from '../core/tenant/TenantContext';

export const PaginaPrivacidadeLGPD: React.FC = () => {
  const { nome } = useTenant();

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Conformidade LGPD (Lei nº 13.709/2018)</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Termos de Uso & Política de Privacidade
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Instância ativa: {nome}
        </p>
      </div>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Lock className="w-4 h-4 text-brand-600" />
          1. Finalidade e Tratamento de Dados
        </h2>
        <p>
          Os dados cadastrais (nome, e-mail institucional, grupo/setor, progresso em trilhas, entregas de código e certificados emitidos) são tratados exclusivamente para fins de capacitação técnica, avaliação de desempenho e emissão de certificações verificáveis dentro do respectivo tenant.
        </p>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <FileText className="w-4 h-4 text-brand-600" />
          2. Isolamento Multi-Tenant e Auditoria
        </h2>
        <p>
          Todas as operações autenticadas são isoladas por organização no banco de dados via Row Level Security (RLS), criptografia em trânsito (TLS/SSL) e registro de auditoria para emissão e validação pública de certificados.
        </p>
      </section>

      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para o Painel
        </Link>
      </div>
    </div>
  );
};
