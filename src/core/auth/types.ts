import { UserRole } from '../../types';

export type NivelPermissao = 'LEITURA' | 'ESCRITA' | 'NENHUM';

export type PerfilGrupo = UserRole | 'estagiario';

export interface GrupoUsuario {
  id: string;
  slug: string;
  nome: string;
  perfil: PerfilGrupo;
}

export interface RegraAcessoTrilha {
  grupoSlug?: string; // se omitido, aplica a qualquer grupo
  perfisPermitidos: (PerfilGrupo | 'TODOS')[];
}

export interface SubMenuConfig {
  id: string;
  titulo: string;
  icone: string;
  rota: string;
}

export interface ModuloConfig {
  id: string;
  sigla: string;
  nome: string;
  descricao: string;
  icone: string;
  rota: string;
  ativo: boolean;
  publico?: boolean;
  subMenus?: SubMenuConfig[];
}

export interface ContextoPermissoes {
  rotasPermitidas: string[];
  permissoesServicos: Record<string, NivelPermissao>;
  grupos: GrupoUsuario[];
}
