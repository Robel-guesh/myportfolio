import { useState, useEffect, useRef } from "react";
import {
  Save,
  RotateCcw,
  Download,
  Upload,
  LogOut,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  User,
  Wrench,
  FolderKanban,
  Briefcase,
  Mail,
  PanelBottom,
} from "lucide-react";
import { usePortfolioData, DEFAULT_PORTFOLIO_DATA } from "../../context/PortfolioContext";
import type { PortfolioDataMap, SectionKey } from "../../types/portfolio";
import {
  HeroEditor,
  AboutEditor,
  SkillsEditor,
  ProjectsEditor,
  ExperienceEditor,
  ContactEditor,
  FooterEditor,
} from "./SectionEditors";

const SECTIONS: { key: SectionKey; label: string; fileName: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { key: "hero", label: "Hero", fileName: "hero.json", icon: Sparkles },
  { key: "about", label: "About", fileName: "about.json", icon: User },
  { key: "skills", label: "Skills", fileName: "skills.json", icon: Wrench },
  { key: "projects", label: "Projects", fileName: "projects.json", icon: FolderKanban },
  { key: "experience", label: "Experience", fileName: "experience.json", icon: Briefcase },
  { key: "contact", label: "Contact", fileName: "contact.json", icon: Mail },
  { key: "footer", label: "Footer", fileName: "footer.json", icon: PanelBottom },
];

interface AdminDashboardProps {
  onLogout: () => void;
  onBackToSite: () => void;
}

export function AdminDashboard({ onLogout, onBackToSite }: AdminDashboardProps) {
  const { data, updateSection, resetSection, isModified } = usePortfolioData();
  const [activeTab, setActiveTab] = useState<SectionKey>("projects");
  const [drafts, setDrafts] = useState<PortfolioDataMap>(() => data);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDrafts((prev) => ({
      ...prev,
      [activeTab]: data[activeTab],
    }));
  }, [data, activeTab]);

  const currentDraft = drafts[activeTab];
  const hasUnsavedChanges = JSON.stringify(currentDraft) !== JSON.stringify(data[activeTab]);
  const currentMeta = SECTIONS.find((s) => s.key === activeTab)!;

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const persistJsonToDisk = async (section: SectionKey, payload: PortfolioDataMap[SectionKey]) => {
    try {
      const res = await fetch("/__admin/save-json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data: payload }),
      });
      if (!res.ok) return false;
      const json = await res.json();
      return Boolean(json.ok);
    } catch {
      return false;
    }
  };

  const handleSave = async () => {
    updateSection(activeTab, currentDraft as never);
    const savedToDisk = await persistJsonToDisk(activeTab, currentDraft);
    if (savedToDisk) {
      showStatus(
        "success",
        `Saved ${currentMeta.label} to src/data/${currentMeta.fileName} and browser storage (preserved on build).`
      );
    } else {
      showStatus(
        "success",
        `Saved ${currentMeta.label} to browser storage. Use "Download ${currentMeta.fileName}" to update your repo file.`
      );
    }
  };

  const handleReset = () => {
    resetSection(activeTab);
    setDrafts((prev) => ({
      ...prev,
      [activeTab]: DEFAULT_PORTFOLIO_DATA[activeTab],
    }));
    showStatus("success", `Reset ${currentMeta.label} to default ${currentMeta.fileName}.`);
  };

  const handleDownloadJson = () => {
    const jsonString = JSON.stringify(currentDraft, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = currentMeta.fileName;
    a.click();
    URL.revokeObjectURL(url);
    showStatus("success", `Downloaded ${currentMeta.fileName}.`);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setDrafts((prev) => ({ ...prev, [activeTab]: parsed }));
        updateSection(activeTab, parsed);
        await persistJsonToDisk(activeTab, parsed);
        showStatus("success", `Imported ${file.name} into ${currentMeta.label}.`);
      } catch {
        showStatus("error", "Invalid JSON file. Please check the format.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0d2137] text-white flex items-center justify-center text-sm" style={{ fontWeight: 800 }}>
              RG
            </div>
            <div>
              <h1 className="text-[#0d2137] text-base" style={{ fontWeight: 800 }}>
                Portfolio Admin CMS
              </h1>
              <p className="text-[#6b7280] text-xs">
                Editing <span className="font-mono text-[#16a34a]">src/data/{currentMeta.fileName}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs text-[#0d2137] cursor-pointer"
              style={{ fontWeight: 600 }}
            >
              <ExternalLink size={14} />
              View Site
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs text-red-700 cursor-pointer"
              style={{ fontWeight: 600 }}
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 grid lg:grid-cols-[240px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = activeTab === sec.key;
            const modified = isModified(sec.key);
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setActiveTab(sec.key)}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-[#0d2137] text-white shadow-sm"
                    : "bg-white border border-gray-200 text-[#4a5568] hover:bg-gray-50"
                }`}
                style={{ fontWeight: active ? 600 : 500 }}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={16} />
                  {sec.label}
                </span>
                {modified && (
                  <span
                    className={`w-2 h-2 rounded-full ${active ? "bg-[#4ade80]" : "bg-[#16a34a]"}`}
                    title="Modified from default JSON"
                  />
                )}
              </button>
            );
          })}
        </aside>

        {/* Editor Area */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* Action Toolbar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-[#0d2137] text-base" style={{ fontWeight: 700 }}>
                {currentMeta.label} Section
              </h2>
              {hasUnsavedChanges && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800" style={{ fontWeight: 600 }}>
                  Unsaved changes
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs text-[#0d2137] cursor-pointer"
                style={{ fontWeight: 600 }}
              >
                <Upload size={14} />
                Import JSON
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs text-[#0d2137] cursor-pointer"
                style={{ fontWeight: 600 }}
              >
                <Download size={14} />
                Download {currentMeta.fileName}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs text-[#4a5568] cursor-pointer"
                style={{ fontWeight: 600 }}
              >
                <RotateCcw size={14} />
                Reset Default
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs shadow-sm cursor-pointer"
                style={{ fontWeight: 600 }}
              >
                <Save size={14} />
                Save Changes
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`rounded-xl px-4 py-3 text-sm flex items-center gap-2 border ${
                statusMessage.type === "success"
                  ? "bg-green-50 border-green-200 text-green-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}
              style={{ fontWeight: 500 }}
            >
              <CheckCircle2 size={16} />
              {statusMessage.text}
            </div>
          )}

          {/* Active Section Form */}
          {activeTab === "hero" && (
            <HeroEditor
              key="hero"
              value={drafts.hero}
              onChange={(next) => setDrafts((prev) => ({ ...prev, hero: next }))}
            />
          )}
          {activeTab === "about" && (
            <AboutEditor
              key="about"
              value={drafts.about}
              onChange={(next) => setDrafts((prev) => ({ ...prev, about: next }))}
            />
          )}
          {activeTab === "skills" && (
            <SkillsEditor
              key="skills"
              value={drafts.skills}
              onChange={(next) => setDrafts((prev) => ({ ...prev, skills: next }))}
            />
          )}
          {activeTab === "projects" && (
            <ProjectsEditor
              key="projects"
              value={drafts.projects}
              onChange={(next) => setDrafts((prev) => ({ ...prev, projects: next }))}
            />
          )}
          {activeTab === "experience" && (
            <ExperienceEditor
              key="experience"
              value={drafts.experience}
              onChange={(next) => setDrafts((prev) => ({ ...prev, experience: next }))}
            />
          )}
          {activeTab === "contact" && (
            <ContactEditor
              key="contact"
              value={drafts.contact}
              onChange={(next) => setDrafts((prev) => ({ ...prev, contact: next }))}
            />
          )}
          {activeTab === "footer" && (
            <FooterEditor
              key="footer"
              value={drafts.footer}
              onChange={(next) => setDrafts((prev) => ({ ...prev, footer: next }))}
            />
          )}
        </div>
      </div>
    </div>
  );
}
