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
  const { currentUser, permissoes } = useApp();
  const permsAtivas = permissoes || resolverPermissoesPorPerfil(currentUser.role);

  if (!verificarAcesso(permsAtivas, endpoint, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
