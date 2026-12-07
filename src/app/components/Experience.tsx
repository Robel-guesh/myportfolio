import { useState } from "react";
import { Calendar, Briefcase, Plus } from "lucide-react";
import { usePortfolioData } from "../context/PortfolioContext";
import { getIconComponent } from "../utils/iconMap";
import { SectionAdminBar, InlineCardControls } from "./admin/SectionAdminBar";
import { AdminModal } from "./admin/AdminModal";
import { ExperienceEditor } from "./admin/SectionEditors";
import {
  ArrayItemActions,
  ColorPickerField,
  IconSelectField,
  TagListEditor,
  TextAreaField,
  TextField,
  swapArrayItems,
} from "./admin/AdminControls";
import type { ExperienceData, ExperienceItem, ProjectCategory } from "../types/portfolio";

export function Experience() {
  const { data, updateSection, isAdminMode } = usePortfolioData();
  const expData = data.experience;
  const experiences = expData.experiences;

  const [selectedCategory, setSelectedCategory] = useState<"all" | "website" | "mobile" | "ui/ux" | "desktop">("all");
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [sectionDraft, setSectionDraft] = useState<ExperienceData>(expData);

  const [expDraft, setExpDraft] = useState<ExperienceItem | null>(null);
  const [isNewExp, setIsNewExp] = useState(false);

  const experienceCategories = ["website", "mobile", "ui/ux", "desktop"] as const;
  const availableExpCategories = experienceCategories.filter((category) =>
    experiences.some((exp) => exp.projects?.some((proj) => proj.category === category))
  );

  const filteredExperiences =
    selectedCategory === "all"
      ? experiences
      : experiences.filter((exp) => exp.projects?.some((proj) => proj.category === selectedCategory));

  const openAddExperience = () => {
    const maxId = experiences.reduce((max, e) => Math.max(max, e.id), 0);
    setIsNewExp(true);
    setExpDraft({
      id: maxId + 1,
      company: "",
      role: "",
      period: "",
      icon: "Briefcase",
      color: "#16a34a",
      bg: "#f0fdf4",
      border: "#bbf7d0",
      description: "",
      tags: ["React"],
      projects: [],
    });
  };

  const openEditExperience = (exp: ExperienceItem) => {
    setIsNewExp(false);
    setExpDraft({
      ...exp,
      tags: [...exp.tags],
      projects: (exp.projects || []).map((p) => ({ ...p })),
    });
  };

  const saveExperience = () => {
    if (!expDraft) return;
    if (isNewExp) {
      updateSection("experience", {
        ...expData,
        experiences: [expDraft, ...experiences],
      });
    } else {
      updateSection("experience", {
        ...expData,
        experiences: experiences.map((e) => (e.id === expDraft.id ? expDraft : e)),
      });
    }
    setExpDraft(null);
  };

  const deleteExperience = (id: number) => {
    updateSection("experience", {
      ...expData,
      experiences: experiences.filter((e) => e.id !== id),
    });
  };

  const swapExperience = (fromFilteredIdx: number, toFilteredIdx: number) => {
    const itemA = filteredExperiences[fromFilteredIdx];
    const itemB = filteredExperiences[toFilteredIdx];
    if (!itemA || !itemB) return;
    const realIdxA = experiences.findIndex((e) => e.id === itemA.id);
    const realIdxB = experiences.findIndex((e) => e.id === itemB.id);
    if (realIdxA === -1 || realIdxB === -1) return;
    updateSection("experience", {
      ...expData,
      experiences: swapArrayItems(experiences, realIdxA, realIdxB),
    });
  };

  return (
    <section id="experience" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionAdminBar
          sectionKey="experience"
          title="Experience Section"
          addNewLabel="Add Experience"
          onAddNew={openAddExperience}
          onEditSection={() => {
            setSectionDraft(expData);
            setSectionModalOpen(true);
          }}
        />

        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-[#16a34a] text-sm mb-2 tracking-widest uppercase" style={{ fontWeight: 600 }}>
            {expData.eyebrow}
          </span>
          <h2 className="text-[#0d2137]" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800 }}>
            {expData.heading}
          </h2>
          <p className="mt-3 text-[#6b7280] max-w-xl mx-auto text-sm">
            {expData.subheading}
          </p>
        </div>

        {availableExpCategories.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${selectedCategory === "all"
                ? "bg-[#0d2137] text-white"
                : "bg-white border border-gray-200 text-[#4b5563] hover:bg-gray-50"
                }`}
            >
              All
            </button>
            {availableExpCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${selectedCategory === category
                  ? "bg-[#0d2137] text-white"
                  : "bg-white border border-gray-200 text-[#4b5563] hover:bg-gray-50"
                  }`}
              >
                {category === "ui/ux" ? "UI/UX" : category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        )}

        {/* Timeline */}
        <div className="relative max-w-4xl mx-auto">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#16a34a] via-[#3b82f6] to-[#8b5cf6] rounded-full hidden sm:block" />

          <div className="flex flex-col gap-8">
            {filteredExperiences.map((exp, expIdx) => {
              const Icon = getIconComponent(exp.icon, Briefcase);
              const displayedProjects =
                selectedCategory === "all" || !exp.projects
                  ? exp.projects
                  : exp.projects.filter((proj) => proj.category === selectedCategory);

              return (
                <div key={exp.id} className="relative flex gap-6 sm:pl-16">
                  {/* Timeline dot */}
                  <div
                    className="absolute left-0 top-5 w-12 h-12 rounded-xl flex items-center justify-center shadow-md hidden sm:flex z-10"
                    style={{ background: exp.bg, border: `2px solid ${exp.border}` }}
                  >
                    <Icon size={18} style={{ color: exp.color }} />
                  </div>

                  {/* Card */}
                  <div
                    className="flex-1 bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
                    style={{ borderColor: exp.border }}
                  >
                    {isAdminMode && (
                      <InlineCardControls
                        index={expIdx}
                        total={filteredExperiences.length}
                        onEdit={() => openEditExperience(exp)}
                        onDelete={() => deleteExperience(exp.id)}
                        onSwap={(t) => swapExperience(expIdx, t)}
                      />
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                        <div>
                          <h3 className="text-[#0d2137]" style={{ fontSize: "1.05rem", fontWeight: 700 }}>
                            {exp.company}
                          </h3>
                          <p style={{ color: exp.color, fontWeight: 600, fontSize: "0.875rem" }}>
                            {exp.role}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                          <Calendar size={13} className="text-[#6b7280]" />
                          <span className="text-[#6b7280] text-xs" style={{ fontWeight: 500 }}>
                            {exp.period}
                          </span>
                        </div>
                      </div>

                      <p className="text-[#4a5568] text-sm leading-relaxed mb-4">
                        {exp.description}
                      </p>

                      {/* Projects */}
                      {displayedProjects && displayedProjects.length > 0 && (
                        <div className="mb-4">
                          <p className="text-[#9ca3af] text-xs mb-2" style={{ fontWeight: 600 }}>
                            PROJECTS DELIVERED
                          </p>
                          <ul className="flex flex-col gap-1">
                            {displayedProjects.map((proj, idx) => (
                              <li key={`${proj.name}-${idx}`} className="flex items-center gap-2">
                                <span
                                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                  style={{ background: exp.color }}
                                />
                                {proj.link ? (
                                  <a
                                    href={proj.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#4a5568] text-sm hover:text-[#0d2137] transition-colors"
                                  >
                                    {proj.name}
                                  </a>
                                ) : (
                                  <span className="text-[#4a5568] text-sm">{proj.name}</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2">
                        {exp.tags.map((tag, idx) => (
                          <span
                            key={`${tag}-${idx}`}
                            className="text-xs px-2.5 py-1 rounded-lg border"
                            style={{
                              background: exp.bg,
                              color: exp.color,
                              borderColor: exp.border,
                              fontWeight: 600,
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add / Edit Single Experience Modal */}
      {isAdminMode && expDraft && (
        <AdminModal
          open={Boolean(expDraft)}
          title={isNewExp ? "Add New Experience" : `Edit "${expDraft.company || "Experience"}"`}
          subtitle="Updates src/data/experience.json"
          onClose={() => setExpDraft(null)}
          onSave={saveExperience}
          saveLabel={isNewExp ? "Create Experience" : "Save Experience"}
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField
              label="Company"
              value={expDraft.company}
              placeholder="e.g. Niyat Consultancy"
              onChange={(v) => setExpDraft({ ...expDraft, company: v })}
            />
            <TextField
              label="Role"
              value={expDraft.role}
              placeholder="e.g. Mobile App Developer"
              onChange={(v) => setExpDraft({ ...expDraft, role: v })}
            />
            <TextField
              label="Period"
              value={expDraft.period}
              placeholder="e.g. Sep 2025 – Present"
              onChange={(v) => setExpDraft({ ...expDraft, period: v })}
            />
            <IconSelectField
              label="Icon"
              value={expDraft.icon}
              onChange={(v) => setExpDraft({ ...expDraft, icon: v })}
            />
          </div>

          <TextAreaField
            label="Description"
            value={expDraft.description}
            onChange={(v) => setExpDraft({ ...expDraft, description: v })}
          />

          <div className="grid sm:grid-cols-3 gap-3">
            <ColorPickerField
              label="Accent Color"
              value={expDraft.color}
              onChange={(v) => setExpDraft({ ...expDraft, color: v })}
            />
            <ColorPickerField
              label="Background Color"
              value={expDraft.bg}
              onChange={(v) => setExpDraft({ ...expDraft, bg: v })}
            />
            <ColorPickerField
              label="Border Color"
              value={expDraft.border}
              onChange={(v) => setExpDraft({ ...expDraft, border: v })}
            />
          </div>

          <TagListEditor
            label="Tags"
            items={expDraft.tags}
            onChange={(tags) => setExpDraft({ ...expDraft, tags })}
          />

          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-[#4a5568]" style={{ fontWeight: 600 }}>
                Delivered Projects ({expDraft.projects?.length || 0})
              </span>
              <button
                type="button"
                onClick={() =>
                  setExpDraft({
                    ...expDraft,
                    projects: [
                      { name: "", link: "https://", category: "website" },
                      ...(expDraft.projects || []),
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0d2137] hover:bg-[#16a34a] text-white text-xs cursor-pointer"
                style={{ fontWeight: 600 }}
              >
                <Plus size={12} /> Add Delivered Project
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {(expDraft.projects || []).map((p, pIdx) => (
                <div key={pIdx} className="p-3 rounded-lg border border-gray-200 bg-white flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#6b7280]" style={{ fontWeight: 600 }}>
                      #{pIdx + 1}
                    </span>
                    <ArrayItemActions
                      index={pIdx}
                      total={expDraft.projects.length}
                      onMoveUp={() =>
                        setExpDraft({ ...expDraft, projects: swapArrayItems(expDraft.projects, pIdx, pIdx - 1) })
                      }
                      onMoveDown={() =>
                        setExpDraft({ ...expDraft, projects: swapArrayItems(expDraft.projects, pIdx, pIdx + 1) })
                      }
                      onSwapTo={(t) =>
                        setExpDraft({ ...expDraft, projects: swapArrayItems(expDraft.projects, pIdx, t) })
                      }
                      onDelete={() =>
                        setExpDraft({ ...expDraft, projects: expDraft.projects.filter((_, i) => i !== pIdx) })
                      }
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    <TextField
                      label="Name"
                      value={p.name}
                      onChange={(v) => {
                        const projs = [...expDraft.projects];
                        projs[pIdx] = { ...p, name: v };
                        setExpDraft({ ...expDraft, projects: projs });
                      }}
                    />
                    <TextField
                      label="Link"
                      value={p.link}
                      onChange={(v) => {
                        const projs = [...expDraft.projects];
                        projs[pIdx] = { ...p, link: v };
                        setExpDraft({ ...expDraft, projects: projs });
                      }}
                    />
                    <div>
                      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
                        Category
                      </label>
                      <select
                        value={p.category}
                        onChange={(e) => {
                          const projs = [...expDraft.projects];
                          projs[pIdx] = { ...p, category: e.target.value as ProjectCategory };
                          setExpDraft({ ...expDraft, projects: projs });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm text-[#0d2137] bg-white"
                      >
                        <option value="website">website</option>
                        <option value="mobile">mobile</option>
                        <option value="desktop">desktop</option>
                        <option value="ui/ux">ui/ux</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AdminModal>
      )}

      {/* Edit Full Experience Section Modal */}
      {isAdminMode && (
        <AdminModal
          open={sectionModalOpen}
          title="Edit Experience Section"
          subtitle="Updates src/data/experience.json"
          onClose={() => setSectionModalOpen(false)}
          onSave={() => {
            updateSection("experience", sectionDraft);
            setSectionModalOpen(false);
          }}
        >
          <ExperienceEditor value={sectionDraft} onChange={setSectionDraft} />
        </AdminModal>
      )}
    </section>
  );
}
