import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SemAcessoGuard: React.FC = () => {
  const navigate = useNavigate();
  const [apiPermissionError, setApiPermissionError] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ mensagem?: string }>).detail;
      setApiPermissionError(detail?.mensagem || 'Acesso restrito a este recurso.');
    };
    window.addEventListener('azimute:sem-acesso', handler);
    return () => window.removeEventListener('azimute:sem-acesso', handler);
  }, []);

  if (!apiPermissionError) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm"
      style={{ pointerEvents: 'all' }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full mx-6 overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="bg-red-600 p-6 text-center">
          <AlertTriangle className="w-10 h-10 text-white mx-auto mb-2" />
          <h2 className="text-white text-lg font-bold uppercase tracking-wider">Acesso Negado</h2>
        </div>
        <div className="p-6 text-center space-y-5">
          <p className="text-sm text-slate-700 dark:text-slate-300">{apiPermissionError}</p>
          <button
            onClick={() => {
              setApiPermissionError(null);
              navigate('/');
            }}
            className="w-full bg-slate-900 dark:bg-brand-600 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold text-xs uppercase tracking-wider transition-colors"
          >
            Voltar ao Painel
          </button>
        </div>
      </div>
    </div>
  );
};
