
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { authService } from "@/services/authService";
import { ThemeProvider } from "./contexts/ThemeContext";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Usuario from "./pages/Usuario";
import Dashboard from "./pages/Dashboard";
import Pessoas from "./pages/Pessoas";
import Veiculos from "./pages/Veiculos";
import Deslocamentos from "./pages/Deslocamentos";
import Abastecimentos from "./pages/Abastecimentos";
import Relatorios from "./pages/Relatorios";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Componente para proteger rotas que necessitam de privilégios administrativos
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = authService.isAuthenticated();
  const isAdmin = authService.isAdmin();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/usuario" replace />;
  }

  return <>{children}</>;
};

// Componente para proteger rotas de usuário autenticado
const UserRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = authService.isAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const App = () => (
  <ThemeProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {/* ❌ Removido o BrowserRouter daqui */}
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/usuario" element={
            <UserRoute>
              <Usuario />
            </UserRoute>
          } />
          <Route path="/home" element={
            <AdminRoute>
              <Home />
            </AdminRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="pessoas" element={<Pessoas />} />
            <Route path="veiculos" element={<Veiculos />} />
            <Route path="deslocamentos" element={<Deslocamentos />} />
            <Route path="relatorios" element={<Relatorios />} />
            <Route path="abastecimentos" element={<Abastecimentos />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>

);

export default App;