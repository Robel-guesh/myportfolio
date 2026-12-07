import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import heroDefault from "../../data/hero.json";
import aboutDefault from "../../data/about.json";
import skillsDefault from "../../data/skills.json";
import projectsDefault from "../../data/projects.json";
import experienceDefault from "../../data/experience.json";
import contactDefault from "../../data/contact.json";
import footerDefault from "../../data/footer.json";
import type { PortfolioDataMap, SectionKey } from "../types/portfolio";

const STORAGE_PREFIX = "robel_portfolio_";

export const DEFAULT_PORTFOLIO_DATA: PortfolioDataMap = {
  hero: heroDefault as PortfolioDataMap["hero"],
  about: aboutDefault as PortfolioDataMap["about"],
  skills: skillsDefault as PortfolioDataMap["skills"],
  projects: projectsDefault as PortfolioDataMap["projects"],
  experience: experienceDefault as PortfolioDataMap["experience"],
  contact: contactDefault as PortfolioDataMap["contact"],
  footer: footerDefault as PortfolioDataMap["footer"],
};

function loadSectionFromStorage<K extends SectionKey>(key: K): PortfolioDataMap[K] {
  if (typeof window === "undefined") return DEFAULT_PORTFOLIO_DATA[key];
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return DEFAULT_PORTFOLIO_DATA[key];
    return JSON.parse(raw) as PortfolioDataMap[K];
  } catch {
    return DEFAULT_PORTFOLIO_DATA[key];
  }
}

function loadAllData(): PortfolioDataMap {
  return {
    hero: loadSectionFromStorage("hero"),
    about: loadSectionFromStorage("about"),
    skills: loadSectionFromStorage("skills"),
    projects: loadSectionFromStorage("projects"),
    experience: loadSectionFromStorage("experience"),
    contact: loadSectionFromStorage("contact"),
    footer: loadSectionFromStorage("footer"),
  };
}

async function persistSectionToDisk(section: SectionKey, payload: unknown) {
  try {
    await fetch("/__admin/save-json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, data: payload }),
    });
  } catch {
    // Ignore when running outside Vite dev server
  }
}

interface PortfolioContextValue {
  data: PortfolioDataMap;
  updateSection: <K extends SectionKey>(key: K, value: PortfolioDataMap[K]) => void;
  resetSection: (key: SectionKey) => void;
  resetAll: () => void;
  isModified: (key: SectionKey) => boolean;
  isAdminMode: boolean;
  onAdminLogout?: () => void;
  onExitAdmin?: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({
  children,
  isAdminMode = false,
  onAdminLogout,
  onExitAdmin,
}: {
  children: React.ReactNode;
  isAdminMode?: boolean;
  onAdminLogout?: () => void;
  onExitAdmin?: () => void;
}) {
  const [data, setData] = useState<PortfolioDataMap>(() => loadAllData());

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key && e.key.startsWith(STORAGE_PREFIX)) {
        setData(loadAllData());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const updateSection = useCallback(<K extends SectionKey>(key: K, value: PortfolioDataMap[K]) => {
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch (err) {
      console.error("Failed to save to localStorage:", err);
    }
    setData((prev) => ({
      ...prev,
      [key]: value,
    }));
    void persistSectionToDisk(key, value);
  }, []);

  const resetSection = useCallback((key: SectionKey) => {
    try {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch (err) {
      console.error("Failed to remove from localStorage:", err);
    }
    setData((prev) => ({
      ...prev,
      [key]: DEFAULT_PORTFOLIO_DATA[key],
    }));
    void persistSectionToDisk(key, DEFAULT_PORTFOLIO_DATA[key]);
  }, []);

  const resetAll = useCallback(() => {
    (Object.keys(DEFAULT_PORTFOLIO_DATA) as SectionKey[]).forEach((key) => {
      try {
        window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      } catch {
        // ignore
      }
      void persistSectionToDisk(key, DEFAULT_PORTFOLIO_DATA[key]);
    });
    setData(DEFAULT_PORTFOLIO_DATA);
  }, []);

  const isModified = useCallback(
    (key: SectionKey) => {
      return JSON.stringify(data[key]) !== JSON.stringify(DEFAULT_PORTFOLIO_DATA[key]);
    },
    [data]
  );

  return (
    <PortfolioContext.Provider
      value={{ data, updateSection, resetSection, resetAll, isModified, isAdminMode, onAdminLogout, onExitAdmin }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolioData() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolioData must be used within a PortfolioProvider");
  }
  return ctx;
}
