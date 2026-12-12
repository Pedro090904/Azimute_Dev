import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, BrandTheme, BrandConfig, Idioma, PreferenciasNotificacao, NotificacaoItem } from '../types';
import { BRANDS } from '../services/mockData';
import { TRANSLATIONS } from '../i18n/translations';
import { api } from '../services/api';

interface AppContextType {
  currentUser: User;
  setRole: (role: UserRole) => void;
  updatePreferences: (prefs: Partial<PreferenciasNotificacao>) => void;
  setLoginMethod: (method: 'proprio' | 'sso_institucional') => void;
  activeBrand: BrandTheme;
  brandConfig: BrandConfig;
  setBrand: (brand: BrandTheme) => void;
  idioma: Idioma;
  setIdioma: (lang: Idioma) => void;
  t: (key: string) => string;
  themeMode: 'light' | 'dark';
  toggleThemeMode: () => void;
  fontSizeAdjustment: 'normal' | 'large' | 'larger';
  setFontSizeAdjustment: (size: 'normal' | 'large' | 'larger') => void;
  notificacoes: NotificacaoItem[];
  naoLidasCount: number;
  recarregarNotificacoes: () => Promise<void>;
  marcarNotificacaoLida: (id: string) => Promise<void>;
  marcarTodasNotificacoesLidas: () => Promise<void>;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isDossierOpen: boolean;
  setIsDossierOpen: (open: boolean) => void;
  isWireframesOpen: boolean;
  setIsWireframesOpen: (open: boolean) => void;
  networkError: boolean;
  setNetworkError: (err: boolean) => void;
  isOffline: boolean;
  setIsOffline: (off: boolean) => void;
}

const DEFAULT_PREFS: PreferenciasNotificacao = {
  emailCertificados: true,
  emailAvaliacoes: true,
  sistemaLembretes: true,
  sistemaConteudoAtualizado: true,
  sistemaChamados: true
};

const DEFAULT_USER: User = {
  id: 'usr-lucas',
  nome: 'Lucas Mendes Ferreira',
  email: 'lucas.mendes@estagio.azimute.dev.br',
  cargo: 'Estagiário de Desenvolvimento',
  area: 'Engenharia de Software (SIT)',
  role: 'aluno',
  rolesDisponiveis: ['aluno', 'dev', 'supervisor', 'admin', 'servidor'],
  diasSeguidos: 6,
  pontos: 340,
  dataIngresso: '01/10/2026',
  metodoLogin: 'sso_institucional',
  preferenciasNotificacao: DEFAULT_PREFS
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const saved = localStorage.getItem('azimute_f2_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_USER, ...parsed, preferenciasNotificacao: { ...DEFAULT_PREFS, ...(parsed.preferenciasNotificacao || {}) } };
      }
    } catch {
      // ignore
    }
    return DEFAULT_USER;
  });

  // Default to Azimute Dev as requested by user!
  const [activeBrand, setActiveBrand] = useState<BrandTheme>(() => {
    const saved = localStorage.getItem('azimute_f2_brand');
    return (saved as BrandTheme) || 'azimute';
  });

  const [idioma, setIdiomaState] = useState<Idioma>(() => {
    const saved = localStorage.getItem('azimute_f2_lang');
    return (saved as Idioma) || 'pt-BR';
  });

  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [fontSizeAdjustment, setFontSizeAdjustment] = useState<'normal' | 'large' | 'larger'>('normal');
  const [notificacoes, setNotificacoes] = useState<NotificacaoItem[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isWireframesOpen, setIsWireframesOpen] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  const recarregarNotificacoes = useCallback(async () => {
    const lista = await api.notificacoes.listar();
    setNotificacoes(lista);
  }, []);

  useEffect(() => {
    recarregarNotificacoes();
  }, [recarregarNotificacoes]);

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [themeMode]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-azimute', 'theme-semob', 'theme-novagov');
    root.classList.add(`theme-${activeBrand}`);
    localStorage.setItem('azimute_f2_brand', activeBrand);
  }, [activeBrand]);

  const setIdioma = (lang: Idioma) => {
    setIdiomaState(lang);
    localStorage.setItem('azimute_f2_lang', lang);
  };

  const t = useCallback((key: string): string => {
    return TRANSLATIONS[idioma]?.[key] || TRANSLATIONS['pt-BR'][key] || key;
  }, [idioma]);

  const setRole = (role: UserRole) => {
    let updatedUser: User = { ...currentUser, role };
    if (role === 'supervisor') {
      updatedUser = {
        ...updatedUser,
        nome: 'Carlos Eduardo Silveira',
        cargo: 'Orientador de Estágio Técnico',
        area: 'Gerência de Engenharia de Software',
        email: 'carlos.silveira@azimute.dev.br'
      };
    } else if (role === 'admin') {
      updatedUser = {
        ...updatedUser,
        nome: 'Renata Abreu Santos',
        cargo: 'Administradora de Conteúdo e Trilhas',
        area: 'Diretoria de Tecnologia',
        email: 'renata.abreu@azimute.dev.br'
      };
    } else if (role === 'dev') {
      updatedUser = {
        ...updatedUser,
        nome: 'Mariana Costa Ribeiro',
        cargo: 'Desenvolvedora Plena',
        area: 'Engenharia de Software (SIT)',
        email: 'mariana.costa@azimute.dev.br'
      };
    } else if (role === 'servidor') {
      updatedUser = {
        ...updatedUser,
        nome: 'Fernanda Nogueira Castro',
        cargo: 'Analista Administrativa (Secretaria)',
        area: 'Protocolo e Processos SEI',
        email: 'fernanda.castro@semob.gov.br'
      };
    } else {
      updatedUser = {
        ...updatedUser,
        nome: 'Lucas Mendes Ferreira',
        cargo: 'Estagiário de Desenvolvimento',
        area: 'Engenharia de Software (SIT)',
        email: 'lucas.mendes@estagio.azimute.dev.br'
      };
    }
    setCurrentUser(updatedUser);
    localStorage.setItem('azimute_f2_user', JSON.stringify(updatedUser));
  };

  const updatePreferences = (prefs: Partial<PreferenciasNotificacao>) => {
    const updatedUser: User = {
      ...currentUser,
      preferenciasNotificacao: {
        ...currentUser.preferenciasNotificacao,
        ...prefs
      }
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('azimute_f2_user', JSON.stringify(updatedUser));
  };

  const setLoginMethod = (method: 'proprio' | 'sso_institucional') => {
    const updatedUser: User = { ...currentUser, metodoLogin: method };
    setCurrentUser(updatedUser);
    localStorage.setItem('azimute_f2_user', JSON.stringify(updatedUser));
  };

  const marcarNotificacaoLida = async (id: string) => {
    const lista = await api.notificacoes.marcarComoLida(id);
    setNotificacoes(lista);
  };

  const marcarTodasNotificacoesLidas = async () => {
    const lista = await api.notificacoes.marcarTodasComoLidas();
    setNotificacoes(lista);
  };

  const setBrand = (brand: BrandTheme) => {
    setActiveBrand(brand);
  };

  const toggleThemeMode = () => {
    setThemeMode(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const brandConfig = BRANDS[activeBrand] || BRANDS.azimute;
  const naoLidasCount = notificacoes.filter(n => !n.lida).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setRole,
        updatePreferences,
        setLoginMethod,
        activeBrand,
        brandConfig,
        setBrand,
        idioma,
        setIdioma,
        t,
        themeMode,
        toggleThemeMode,
        fontSizeAdjustment,
        setFontSizeAdjustment,
        notificacoes,
        naoLidasCount,
        recarregarNotificacoes,
        marcarNotificacaoLida,
        marcarTodasNotificacoesLidas,
        isSearchOpen,
        setIsSearchOpen,
        isDossierOpen,
        setIsDossierOpen,
        isWireframesOpen,
        setIsWireframesOpen,
        networkError,
        setNetworkError,
        isOffline,
        setIsOffline
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
