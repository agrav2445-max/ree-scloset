import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Index from "./pages/Index";
import Shop from "./pages/Shop";
import Favorites from "./pages/Favorites";
import Reservations from "./pages/Reservations";
import Contact from "./pages/Contact";
import Admin from "./pages/Admin";
import Employee from "./pages/Employee";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import NotFound from "./pages/NotFound";

import { useEffect } from "react";
import { useERPStore } from "./hooks/use-erp-store";
import { useAuthStore } from "./hooks/use-auth-store";
import { isTokenExpired } from "./lib/auth-token";

import { ProtectedRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => {
  const fetchERPState = useERPStore(state => state.fetchERPState);

  useEffect(() => {
    let cancelled = false;

    const sync = () => {
      if (cancelled) return;
      const customerToken = localStorage.getItem("chic-closet-token");
      if (isTokenExpired(customerToken)) {
        useAuthStore.getState().clearExpiredSession();
      }
      const staffToken = useERPStore.getState().token;
      if (staffToken && isTokenExpired(staffToken)) {
        useERPStore.getState().logout();
      }
      fetchERPState();
    };

    const unsubErp = useERPStore.persist.onFinishHydration(() => sync());
    const unsubAuth = useAuthStore.persist.onFinishHydration(() => {
      if (cancelled) return;
      useAuthStore.getState().clearExpiredSession();
    });
    if (useERPStore.persist.hasHydrated()) {
      sync();
    }
    if (useAuthStore.persist.hasHydrated()) {
      useAuthStore.getState().clearExpiredSession();
    }

    return () => {
      cancelled = true;
      unsubErp?.();
      unsubAuth?.();
    };
  }, [fetchERPState]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/contact" element={<Contact />} />

            {/* Staff & Admin Routes */}
            <Route path="/employee" element={<Employee />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin>
                  <Admin />
                </ProtectedRoute>
              }
            />

            {/* Customer Account Routes */}
            <Route path="/auth" element={<Auth />} />
            <Route path="/account" element={<Account />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
