import { useState } from "react";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";

const AUTH_SESSION_KEY = "robel_portfolio_admin_auth";

export function AdminPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.sessionStorage.getItem(AUTH_SESSION_KEY) === "true";
  });

  const handleLoginSuccess = () => {
    window.sessionStorage.setItem(AUTH_SESSION_KEY, "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AdminLogin onSuccess={handleLoginSuccess} onBackToSite={onNavigateHome} />;
  }

  return <AdminDashboard onLogout={handleLogout} onBackToSite={onNavigateHome} />;
}
