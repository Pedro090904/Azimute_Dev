import React from 'react';
import { useApp } from '../../context/AppContext';
import { resolverPermissoesPorPerfil, verificarAcesso } from './permissions';

interface CanProps {
  endpoint: string;
  action?: 'LEITURA' | 'ESCRITA';
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const Can: React.FC<CanProps> = ({
  endpoint,
  action = 'ESCRITA',
  children,
  fallback = null,
}) => {
  const { currentUser } = useApp();
  const permissoes = resolverPermissoesPorPerfil(currentUser.role);

  if (!verificarAcesso(permissoes, endpoint, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
