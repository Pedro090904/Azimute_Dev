import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { resolverPermissoesPorPerfil, verificarAcesso } from './permissions';
import { ENV } from '../config/env';

interface ProtectedRouteProps {
  endpoint: string;
  rolesPermitidos?: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  endpoint,
  rolesPermitidos,
  children,
}) => {
  const { currentUser, permissoes, setRole } = useApp();
  const permsAtivas = permissoes || resolverPermissoesPorPerfil(currentUser.role);

  const acessoPorRota = verificarAcesso(permsAtivas, endpoint, 'LEITURA');
  const acessoPorRole = rolesPermitidos ? rolesPermitidos.includes(currentUser.role) : true;

  if (!acessoPorRota || !acessoPorRole) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-600 mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400">
            Acesso Restrito (403)
          </span>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Recurso Protegido ({endpoint})
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Seu perfil atual (<strong className="font-semibold text-slate-900 dark:text-slate-200">{currentUser.cargo}</strong>) não possui permissão de leitura para este módulo.
          </p>
        </div>

        {ENV.DEMO_MODE && rolesPermitidos && rolesPermitidos.length > 0 && (
          <div className="p-4 bg-slate-100 dark:bg-slate-800/80 rounded-xl max-w-md mx-auto space-y-3 border border-slate-200 dark:border-slate-700 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5">
              <UserCheck className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              Alternar perfil de teste para visualizar:
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {rolesPermitidos.map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className="px-3 py-1.5 rounded-lg bg-brand-600 text-white font-medium hover:bg-brand-700 shadow-xs transition-colors"
                >
                  Ativar perfil {r === 'supervisor' ? 'Supervisor Técnico' : r === 'admin' ? 'Administrador' : r}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar para o Início
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
