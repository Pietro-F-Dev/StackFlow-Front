import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/AppLayout";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { ConfirmProvider } from "@/components/ConfirmDialog";
import { useTheme } from "@/components/ThemeProvider";
import { AccentProvider } from "@/components/AccentProvider";
import { AchievementsProvider } from "@/hooks/useAchievements";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import ProductsPage from "@/pages/ProductsPage";
import SalesPage from "@/pages/SalesPage";
import NewSalePage from "@/pages/NewSalePage";
import StockMovementsPage from "@/pages/StockMovementsPage";
import SettingsPage from "@/pages/SettingsPage";
import UsersPage from "@/pages/UsersPage";
import NotFoundPage from "@/pages/NotFoundPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster richColors position="top-right" theme={resolvedTheme} closeButton />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AccentProvider>
      <BrowserRouter>
        <AuthProvider>
          <ConfirmProvider>
            <CommandPaletteProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                  element={
                    <ProtectedRoute>
                      <AchievementsProvider>
                        <AppLayout />
                      </AchievementsProvider>
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardPage />} />
                  <Route path="/produtos" element={<ProductsPage />} />
                  <Route path="/vendas" element={<SalesPage />} />
                  <Route path="/vendas/nova" element={<NewSalePage />} />
                  <Route
                    path="/movimentacoes"
                    element={
                      <ProtectedRoute adminOnly>
                        <StockMovementsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/usuarios"
                    element={
                      <ProtectedRoute adminOnly>
                        <UsersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/configuracoes" element={<SettingsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </CommandPaletteProvider>
          </ConfirmProvider>
        </AuthProvider>
      </BrowserRouter>
      </AccentProvider>
      <ThemedToaster />
    </QueryClientProvider>
  );
}
