import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppProvider, useApp } from './context/AppContext';
import { ENV } from './core/config/env';
import { TenantProvider } from './core/tenant/TenantContext';
import { ModulesProvider } from './core/auth/ModulesContext';
import { ProtectedRoute } from './core/auth/ProtectedRoute';
import { SemAcessoGuard } from './core/auth/SemAcessoGuard';
import { Layout } from './components/Layout';

// Pages
import { DashboardAluno } from './pages/DashboardAluno';
import { TrilhasLista } from './pages/TrilhasLista';
import { TrilhaDetalhe } from './pages/TrilhaDetalhe';
import { EtapaVisualizador } from './pages/EtapaVisualizador';
import { CompetenciasAluno } from './pages/CompetenciasAluno';
import { CentralNotificacoes } from './pages/CentralNotificacoes';
import { PerfilPreferencias } from './pages/PerfilPreferencias';
import { TelaLogin } from './pages/TelaLogin';
import { TelaAceiteConvite } from './pages/TelaAceiteConvite';
import { Biblioteca } from './pages/Biblioteca';
import { CertificadosLista } from './pages/CertificadosLista';
import { ValidacaoPublica } from './pages/ValidacaoPublica';
import { SupervisorPainel } from './pages/SupervisorPainel';
import { AdminPainel } from './pages/AdminPainel';
import { PaginaAjudaSuporte } from './pages/PaginaAjudaSuporte';
import { PaginaPrivacidadeLGPD } from './pages/PaginaPrivacidadeLGPD';
import { PaginaErro } from './pages/PaginaErro';
import { SemobSqlSandbox } from './features/sql/SemobSqlSandbox';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { estaAutenticado } = useApp();
  if (!ENV.DEMO_MODE && !estaAutenticado) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TenantProvider>
          <AppProvider>
            <ModulesProvider>
            <SemAcessoGuard />
            <Layout>
              <Routes>
            {/* Auth & Profile [FASE 2] */}
            <Route path="/login" element={<TelaLogin />} />
            <Route path="/convite" element={<TelaAceiteConvite />} />
            <Route path="/convite/:token" element={<TelaAceiteConvite />} />
            <Route path="/perfil" element={<RequireAuth><PerfilPreferencias /></RequireAuth>} />
            <Route path="/notificacoes" element={<RequireAuth><CentralNotificacoes /></RequireAuth>} />

            {/* Aluno & General Routes */}
            <Route path="/" element={<RequireAuth><DashboardAluno /></RequireAuth>} />
            <Route path="/trilhas" element={<RequireAuth><TrilhasLista /></RequireAuth>} />
            <Route path="/trilhas/:trilhaId" element={<RequireAuth><TrilhaDetalhe /></RequireAuth>} />
            <Route path="/trilhas/:trilhaId/etapas/:etapaId" element={<RequireAuth><EtapaVisualizador /></RequireAuth>} />
            <Route
              path="/sql-sandbox"
              element={
                <RequireAuth>
                  <ProtectedRoute endpoint="/trilhas">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
                      <SemobSqlSandbox />
                    </div>
                  </ProtectedRoute>
                </RequireAuth>
              }
            />
            <Route path="/competencias" element={<RequireAuth><CompetenciasAluno /></RequireAuth>} />

            {/* Biblioteca & Knowledge Base */}
            <Route path="/biblioteca" element={<Biblioteca />} />
            <Route path="/biblioteca/:conteudoId" element={<Biblioteca />} />

            {/* Certificados & Public Validation */}
            <Route path="/certificados" element={<RequireAuth><CertificadosLista /></RequireAuth>} />
            <Route path="/validar" element={<ValidacaoPublica />} />

            {/* Supervisor / Orientation Routes (Protected) */}
            <Route
              path="/supervisor"
              element={
                <RequireAuth>
                  <ProtectedRoute endpoint="/supervisor" rolesPermitidos={['supervisor', 'admin']}>
                    <SupervisorPainel />
                  </ProtectedRoute>
                </RequireAuth>
              }
            />

            {/* Administrator Routes (Protected) */}
            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <ProtectedRoute endpoint="/admin" rolesPermitidos={['admin']}>
                    <AdminPainel />
                  </ProtectedRoute>
                </RequireAuth>
              }
            />

            {/* Help & Support Tickets [FASE 2] */}
            <Route path="/suporte" element={<PaginaAjudaSuporte />} />
            <Route path="/privacidade" element={<PaginaPrivacidadeLGPD />} />

            {/* Error 404 */}
            <Route path="/404" element={<PaginaErro codigo={404} />} />
            <Route path="*" element={<PaginaErro codigo={404} />} />
          </Routes>
            </Layout>
          </ModulesProvider>
          </AppProvider>
        </TenantProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
