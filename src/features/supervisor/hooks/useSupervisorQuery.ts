import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { EntregaStatus } from '../../../types';

export function useSupervisorDashboardQuery() {
  return useQuery({
    queryKey: ['supervisor-dashboard'],
    queryFn: async () => {
      const [alunos, entregas, certificados, erros, competencias] = await Promise.all([
        api.supervisor.listarAlunos(),
        api.supervisor.obterFilaEntregas(),
        api.supervisor.obterFilaCertificados(),
        api.competencias.listarPadroesErroTurma(),
        api.competencias.listarCompetenciasTurma(),
      ]);
      return { alunos, entregas, certificados, erros, competencias };
    },
  });
}

export function useRevisarEntregaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      itemId: string;
      decisao: EntregaStatus;
      comentario: string;
    }) => api.supervisor.revisarEntrega(params.itemId, params.decisao, params.comentario),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervisor-dashboard'] });
    },
  });
}
