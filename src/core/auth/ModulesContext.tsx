import React, { createContext, useContext, useMemo } from 'react';
import { modulos_sistema as fullRegistry } from '../config/modules';
import { ModuloConfig } from './types';
import { useApp } from '../../context/AppContext';
import { resolverPermissoesPorPerfil, verificarAcesso } from './permissions';

interface ModulesContextType {
  modulos: ModuloConfig[];
  loading: boolean;
}

const ModulesContext = createContext<ModulesContextType | undefined>(undefined);

export const ModulesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, permissoes } = useApp();

  const modulos = useMemo(() => {
    const permsAtivas = permissoes || resolverPermissoesPorPerfil(currentUser.role);
    return fullRegistry.filter((mod) => {
      if (!mod.ativo) return false;
      if (mod.publico) return true;
      const temPrincipal = verificarAcesso(permsAtivas, mod.rota, 'LEITURA');
      const temSubmenu = mod.subMenus?.some((sub) => verificarAcesso(permsAtivas, sub.rota, 'LEITURA'));
      return Boolean(temPrincipal || temSubmenu);
    });
  }, [currentUser.role, permissoes]);

  return (
    <ModulesContext.Provider value={{ modulos, loading: false }}>
      {children}
    </ModulesContext.Provider>
  );
};

export function useModules(): ModulesContextType {
  const ctx = useContext(ModulesContext);
  if (!ctx) {
    return { modulos: [], loading: false };
  }
  return ctx;
}
