import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Skills } from "./components/Skills";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { AdminLogin } from "./components/admin/AdminLogin";
import { PortfolioProvider } from "./context/PortfolioContext";
import { getTargetSectionFromUrl, scrollToSection } from "./utils/navigation";

const AUTH_SESSION_KEY = "robel_portfolio_admin_auth";

function checkIsAdminRoute(): boolean {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  return path === "admin" || hash === "admin";
}

function PortfolioHome() {
  useEffect(() => {
    let timer1: ReturnType<typeof setTimeout> | undefined;
    let timer2: ReturnType<typeof setTimeout> | undefined;

    const targetSection = getTargetSectionFromUrl();
    if (targetSection && targetSection !== "home") {
      timer1 = setTimeout(() => scrollToSection(targetSection, false), 80);
      timer2 = setTimeout(() => scrollToSection(targetSection, false), 300);
    }

    const handlePopState = () => {
      const currentTarget = getTargetSectionFromUrl();
      if (currentTarget) {
        scrollToSection(currentTarget, false);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      if (timer1) clearTimeout(timer1);
      if (timer2) clearTimeout(timer2);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminRoute());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.sessionStorage.getItem(AUTH_SESSION_KEY) === "true";
  });

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(checkIsAdminRoute());
    };
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  const handleNavigateHome = () => {
    window.history.pushState({}, "", "/");
    setIsAdminRoute(false);
  };

  const handleLoginSuccess = () => {
    window.sessionStorage.setItem(AUTH_SESSION_KEY, "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    setIsAuthenticated(false);
  };

  if (isAdminRoute && !isAuthenticated) {
    return <AdminLogin onSuccess={handleLoginSuccess} onBackToSite={handleNavigateHome} />;
  }

  return (
    <PortfolioProvider
      isAdminMode={isAdminRoute && isAuthenticated}
      onAdminLogout={handleLogout}
      onExitAdmin={handleNavigateHome}
    >
      <PortfolioHome />
    </PortfolioProvider>
  );
}
