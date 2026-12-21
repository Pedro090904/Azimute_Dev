import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { GrupoUsuario } from '../../../core/auth/types';

export function useTrilhasQuery(gruposUsuario?: GrupoUsuario[]) {
  return useQuery({
    queryKey: ['trilhas', gruposUsuario?.map((g) => `${g.slug}:${g.perfil}`).join(',') || 'all'],
    queryFn: () => api.trilhas.listar(gruposUsuario),
  });
}

export function useTrilhaDetalheQuery(trilhaId: string | undefined) {
  return useQuery({
    queryKey: ['trilha', trilhaId],
    queryFn: () => (trilhaId ? api.trilhas.obterPorId(trilhaId) : Promise.resolve(null)),
    enabled: Boolean(trilhaId),
  });
}

export function useEtapaQuery(trilhaId: string | undefined, etapaId: string | undefined) {
  return useQuery({
    queryKey: ['etapa', trilhaId, etapaId],
    queryFn: () => (trilhaId && etapaId ? api.etapas.obterPorId(trilhaId, etapaId) : Promise.resolve(null)),
    enabled: Boolean(trilhaId && etapaId),
  });
}

export function useMarcarEtapaLidaMutation(trilhaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (etapaId: string) => api.etapas.marcarComoLida(trilhaId, etapaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trilha', trilhaId] });
      queryClient.invalidateQueries({ queryKey: ['trilhas'] });
    },
  });
}
