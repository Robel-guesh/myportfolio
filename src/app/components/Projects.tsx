import { useState } from "react";
import { ExternalLink, Github } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { usePortfolioData } from "../context/PortfolioContext";
import { SectionAdminBar, InlineCardControls } from "./admin/SectionAdminBar";
import { AdminModal } from "./admin/AdminModal";
import { ProjectsEditor } from "./admin/SectionEditors";
import {
  ColorPickerField,
  ImageUploadField,
  TagListEditor,
  TextAreaField,
  TextField,
  swapArrayItems,
} from "./admin/AdminControls";
import type { ProjectCategory, ProjectItem, ProjectsData } from "../types/portfolio";

function PlayStoreLogo({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#00D2FF" d="M3.6 2.3C3.2 2.7 3 3.3 3 4v16c0 .7.2 1.3.6 1.7l.1.1 9-9v-.2l-9-9-.1.1z" />
      <path fill="#00F076" d="M15.7 15.8l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1 0z" />
      <path fill="#FF3A44" d="M15.8 15.7L12.7 12.6 3.6 21.7c.3.3.9.4 1.6 0l10.6-6z" />
      <path fill="#FFC900" d="M15.8 8.3L5.2 2.3c-.7-.4-1.3-.3-1.6 0l9.1 9.1 3.1-3.1z" />
    </svg>
  );
}

function AppStoreLogo({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.05.62-2.71 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.07-.52 2.71-1.3z" />
    </svg>
  );
}

export function Projects() {
  const { data, updateSection, isAdminMode } = usePortfolioData();
  const projectsData = data.projects;
  const projects = projectsData.projects;
  const projectCategoryLabels = projectsData.categoryLabels;

  const [selectedCategory, setSelectedCategory] = useState<"all" | "website" | "mobile" | "desktop" | "ui/ux">("all");
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [sectionDraft, setSectionDraft] = useState<ProjectsData>(projectsData);

  const [projectDraft, setProjectDraft] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);

  const projectCategories = ["all", "website", "mobile", "desktop", "ui/ux"] as const;
  const availableProjectCategories = projectCategories.filter(
    (category) => category === "all" || projects.some((project) => project.category === category)
  );
  const filteredProjects =
    selectedCategory === "all"
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  const openAddProject = () => {
    const maxId = projects.reduce((max, p) => Math.max(max, p.id), 0);
    setIsNewProject(true);
    setProjectDraft({
      id: maxId + 1,
      title: "",
      description: "",
      image: "/hero.png",
      tags: ["React"],
      category: selectedCategory === "all" ? "website" : selectedCategory,
      link: "",
      playStoreLink: "",
      appStoreLink: "",
      githubLink: "",
      hasLink: true,
      accent: "#16a34a",
      accentBg: "#f0fdf4",
    });
  };

  const openEditProject = (proj: ProjectItem) => {
    setIsNewProject(false);
    setProjectDraft({ ...proj, tags: [...proj.tags] });
  };

  const saveProject = () => {
    if (!projectDraft) return;
    if (isNewProject) {
      updateSection("projects", {
        ...projectsData,
        projects: [projectDraft, ...projects],
      });
    } else {
      updateSection("projects", {
        ...projectsData,
        projects: projects.map((p) => (p.id === projectDraft.id ? projectDraft : p)),
      });
    }
    setProjectDraft(null);
  };

  const deleteProject = (id: number) => {
    updateSection("projects", {
      ...projectsData,
      projects: projects.filter((p) => p.id !== id),
    });
  };

  const swapProject = (fromFilteredIdx: number, toFilteredIdx: number) => {
    const itemA = filteredProjects[fromFilteredIdx];
    const itemB = filteredProjects[toFilteredIdx];
    if (!itemA || !itemB) return;
    const realIdxA = projects.findIndex((p) => p.id === itemA.id);
    const realIdxB = projects.findIndex((p) => p.id === itemB.id);
    if (realIdxA === -1 || realIdxB === -1) return;
    updateSection("projects", {
      ...projectsData,
      projects: swapArrayItems(projects, realIdxA, realIdxB),
    });
  };

  return (
    <section id="projects" style={{ background: "linear-gradient(180deg, #f7feff 0%, #FAF8F6 20%, #f7feff 0%)" }} className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionAdminBar
          sectionKey="projects"
          title="Projects Section"
          addNewLabel="Add Project"
          onAddNew={openAddProject}
          onEditSection={() => {
            setSectionDraft(projectsData);
            setSectionModalOpen(true);
          }}
        />

        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-[#16a34a] text-sm mb-2 tracking-widest uppercase" style={{ fontWeight: 600 }}>
            {projectsData.eyebrow}
          </span>
          <h2 className="text-[#0d2137]" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800 }}>
            {projectsData.heading}
          </h2>
          <p className="mt-3 text-[#6b7280] max-w-xl mx-auto text-sm">
            {projectsData.subheading}
          </p>
        </div>

        {availableProjectCategories.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {availableProjectCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${selectedCategory === category
                  ? "bg-[#0d2137] text-white"
                  : "bg-white border border-gray-200 text-[#4b5563] hover:bg-gray-50"
                  }`}
              >
                {projectCategoryLabels[category]}
              </button>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, idx) => {
            const playStoreUrl =
              project.playStoreLink || (project.link?.includes("play.google.com") ? project.link : "");
            const appStoreUrl =
              project.appStoreLink || (project.link?.includes("apps.apple.com") ? project.link : "");
            const githubUrl = project.githubLink || "";
            const hasMobileLinks = Boolean(playStoreUrl || appStoreUrl || (project.category === "mobile" && githubUrl));
            const hasWebsiteLink =
              project.hasLink &&
              Boolean(project.link) &&
              project.link !== "#" &&
              project.link !== playStoreUrl &&
              project.link !== appStoreUrl;

            return (
              <div
                key={project.id}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group flex flex-col"
              >
                {isAdminMode && (
                  <InlineCardControls
                    index={idx}
                    total={filteredProjects.length}
                    onEdit={() => openEditProject(project)}
                    onDelete={() => deleteProject(project.id)}
                    onSwap={(t) => swapProject(idx, t)}
                  />
                )}

                {/* Project Image */}
                <div className="relative h-60 overflow-hidden ">
                  <ImageWithFallback
                    src={project.image}
                    alt={project.title}
                    className="absolute inset-0 w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/30 to-transparent" />
                  {/* Overlay links */}
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    {playStoreUrl && (
                      <a
                        href={playStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open on Google Play Store"
                        title="Google Play Store"
                        className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur flex items-center justify-center shadow hover:bg-white transition-colors"
                      >
                        <PlayStoreLogo className="w-4 h-4" />
                      </a>
                    )}

                    {appStoreUrl && (
                      <a
                        href={appStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open on Apple App Store"
                        title="Apple App Store"
                        className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur flex items-center justify-center shadow hover:bg-white transition-colors text-[#0d2137]"
                      >
                        <AppStoreLogo className="w-4 h-4" />
                      </a>
                    )}

                    {hasWebsiteLink && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open project link"
                        title="Visit Website"
                        className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur flex items-center justify-center shadow hover:bg-white transition-colors"
                      >
                        <ExternalLink size={14} className="text-[#0d2137]" />
                      </a>
                    )}

                    {githubUrl && (
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open GitHub repository"
                        title="GitHub Repository"
                        className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur flex items-center justify-center shadow hover:bg-white transition-colors cursor-pointer"
                      >
                        <Github size={14} className="text-[#0d2137]" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-[#0d2137] mb-2" style={{ fontSize: "1rem", fontWeight: 700 }}>
                    {project.title}
                  </h3>
                  <p className="text-[#6b7280] text-sm leading-relaxed flex-1 mb-4">
                    {project.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tags.map((tag, tagIdx) => (
                      <span
                        key={`${tag}-${tagIdx}`}
                        className="text-xs px-2.5 py-1 rounded-lg border"
                        style={{
                          background: project.accentBg,
                          color: project.accent,
                          borderColor: project.accent + "40",
                          fontWeight: 600,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* CTA / Store & Repo Logos */}
                  {hasMobileLinks ? (
                    <div className="flex flex-wrap gap-2">
                      {playStoreUrl && (
                        <a
                          href={playStoreUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[110px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs border transition-all duration-200 hover:shadow-sm"
                          style={{
                            background: project.accentBg,
                            color: project.accent,
                            borderColor: project.accent + "40",
                            fontWeight: 600,
                          }}
                        >
                          <PlayStoreLogo className="w-4 h-4 flex-shrink-0" />
                          Play Store
                        </a>
                      )}
                      {appStoreUrl && (
                        <a
                          href={appStoreUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[110px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs border bg-gray-900 text-white border-gray-900 transition-all duration-200 hover:bg-gray-800"
                          style={{ fontWeight: 600 }}
                        >
                          <AppStoreLogo className="w-4 h-4 flex-shrink-0" />
                          App Store
                        </a>
                      )}
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs border bg-gray-50 text-[#0d2137] border-gray-200 transition-all duration-200 hover:bg-gray-100"
                          style={{ fontWeight: 600 }}
                        >
                          <Github size={15} className="flex-shrink-0" />
                          GitHub
                        </a>
                      )}
                    </div>
                  ) : project.hasLink ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm border transition-all duration-200"
                        style={{
                          background: project.accentBg,
                          color: project.accent,
                          borderColor: project.accent + "40",
                          fontWeight: 600,
                        }}
                      >
                        <ExternalLink size={14} />
                        {project.category === "mobile" ? "View App" : "Visit Website"}
                      </a>
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open GitHub repository"
                          title="View on GitHub"
                          className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm border bg-gray-50 text-[#0d2137] border-gray-200 hover:bg-gray-100 transition-colors"
                          style={{ fontWeight: 600 }}
                        >
                          <Github size={15} />
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm border"
                        style={{
                          background: "#f9fafb",
                          color: "#9ca3af",
                          borderColor: "#e5e7eb",
                          fontWeight: 600,
                        }}
                      >
                        Private Project
                      </div>
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open GitHub repository"
                          title="View on GitHub"
                          className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm border bg-gray-50 text-[#0d2137] border-gray-200 hover:bg-gray-100 transition-colors"
                          style={{ fontWeight: 600 }}
                        >
                          <Github size={15} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Single Project Modal */}
      {isAdminMode && projectDraft && (
        <AdminModal
          open={Boolean(projectDraft)}
          title={isNewProject ? "Add New Project" : `Edit "${projectDraft.title || "Project"}"`}
          subtitle="Updates src/data/projects.json"
          onClose={() => setProjectDraft(null)}
          onSave={saveProject}
          saveLabel={isNewProject ? "Create Project" : "Save Project"}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <TextField
              label="Project Title"
              value={projectDraft.title}
              placeholder="e.g. My Awesome App"
              onChange={(v) => setProjectDraft({ ...projectDraft, title: v })}
            />
            <div>
              <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
                Category
              </label>
              <select
                value={projectDraft.category}
                onChange={(e) => setProjectDraft({ ...projectDraft, category: e.target.value as ProjectCategory })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-[#0d2137] bg-white focus:outline-none focus:border-[#16a34a]"
              >
                <option value="website">website</option>
                <option value="mobile">mobile</option>
                <option value="desktop">desktop</option>
                <option value="ui/ux">ui/ux</option>
              </select>
            </div>
          </div>

          <TextAreaField
            label="Description"
            value={projectDraft.description}
            rows={3}
            onChange={(v) => setProjectDraft({ ...projectDraft, description: v })}
          />

          <ImageUploadField
            label="Project Card Photo (Upload to public/uploads or paste Image URL)"
            value={projectDraft.image}
            onChange={(v) => setProjectDraft({ ...projectDraft, image: v })}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <TextField
              label="Live Link"
              value={projectDraft.link}
              placeholder="https://..."
              onChange={(v) => setProjectDraft({ ...projectDraft, link: v })}
            />
            <TextField
              label="GitHub Link"
              value={projectDraft.githubLink}
              placeholder="https://github.com/..."
              onChange={(v) => setProjectDraft({ ...projectDraft, githubLink: v })}
            />
          </div>

          {projectDraft.category === "mobile" && (
            <div className="grid sm:grid-cols-2 gap-4 p-3 rounded-xl bg-blue-50/70 border border-blue-100">
              <TextField
                label="Google Play Store Link"
                value={projectDraft.playStoreLink || ""}
                placeholder="https://play.google.com/store/apps/details?id=..."
                onChange={(v) => setProjectDraft({ ...projectDraft, playStoreLink: v })}
              />
              <TextField
                label="Apple App Store Link"
                value={projectDraft.appStoreLink || ""}
                placeholder="https://apps.apple.com/app/..."
                onChange={(v) => setProjectDraft({ ...projectDraft, appStoreLink: v })}
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs text-[#0d2137] cursor-pointer" style={{ fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={projectDraft.hasLink}
              onChange={(e) => setProjectDraft({ ...projectDraft, hasLink: e.target.checked })}
            />
            Show public CTA link button (uncheck for "Private Project")
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            <ColorPickerField
              label="Accent Color"
              value={projectDraft.accent}
              onChange={(v) => setProjectDraft({ ...projectDraft, accent: v })}
            />
            <ColorPickerField
              label="Accent Background Color"
              value={projectDraft.accentBg}
              onChange={(v) => setProjectDraft({ ...projectDraft, accentBg: v })}
            />
          </div>

          <TagListEditor
            label="Tags"
            items={projectDraft.tags}
            onChange={(tags) => setProjectDraft({ ...projectDraft, tags })}
            placeholder="Add tag..."
          />
        </AdminModal>
      )}

      {/* Edit Full Projects Section Modal */}
      {isAdminMode && (
        <AdminModal
          open={sectionModalOpen}
          title="Edit Projects Section"
          subtitle="Updates src/data/projects.json"
          onClose={() => setSectionModalOpen(false)}
          onSave={() => {
            updateSection("projects", sectionDraft);
            setSectionModalOpen(false);
          }}
        >
          <ProjectsEditor value={sectionDraft} onChange={setSectionDraft} />
        </AdminModal>
      )}
    </section>
  );
}
