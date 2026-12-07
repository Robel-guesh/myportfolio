import { useState } from "react";
import { usePortfolioData } from "../context/PortfolioContext";
import { getIconComponent } from "../utils/iconMap";
import { SectionAdminBar, InlineCardControls } from "./admin/SectionAdminBar";
import { AdminModal } from "./admin/AdminModal";
import { SkillsEditor } from "./admin/SectionEditors";
import {
  ColorPickerField,
  IconSelectField,
  TagListEditor,
  TextField,
  swapArrayItems,
} from "./admin/AdminControls";
import type { SkillCategory, SkillsData } from "../types/portfolio";

export function Skills() {
  const { data, updateSection, isAdminMode } = usePortfolioData();
  const skillsData = data.skills;

  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [sectionDraft, setSectionDraft] = useState<SkillsData>(skillsData);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState<SkillCategory | null>(null);

  const openAddCategory = () => {
    setIsNewCategory(true);
    setEditingIndex(0);
    setCategoryDraft({
      id: `cat-${Date.now()}`,
      icon: "Code",
      title: "New Category",
      color: "#16a34a",
      bg: "#f0fdf4",
      border: "#bbf7d0",
      skills: ["New Skill"],
    });
  };

  const openEditCategory = (idx: number) => {
    setIsNewCategory(false);
    setEditingIndex(idx);
    setCategoryDraft({ ...skillsData.categories[idx], skills: [...skillsData.categories[idx].skills] });
  };

  const saveCategory = () => {
    if (!categoryDraft) return;
    if (isNewCategory) {
      updateSection("skills", {
        ...skillsData,
        categories: [categoryDraft, ...skillsData.categories],
      });
    } else if (editingIndex !== null) {
      const next = [...skillsData.categories];
      next[editingIndex] = categoryDraft;
      updateSection("skills", { ...skillsData, categories: next });
    }
    setCategoryDraft(null);
    setEditingIndex(null);
  };

  const deleteCategory = (idx: number) => {
    updateSection("skills", {
      ...skillsData,
      categories: skillsData.categories.filter((_, i) => i !== idx),
    });
  };

  const swapCategory = (idx: number, targetIdx: number) => {
    updateSection("skills", {
      ...skillsData,
      categories: swapArrayItems(skillsData.categories, idx, targetIdx),
    });
  };

  return (
    <section id="skills" className="bg-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionAdminBar
          sectionKey="skills"
          title="Skills Section"
          addNewLabel="Add Category"
          onAddNew={openAddCategory}
          onEditSection={() => {
            setSectionDraft(skillsData);
            setSectionModalOpen(true);
          }}
        />

        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-[#16a34a] text-sm mb-2 tracking-widest uppercase" style={{ fontWeight: 600 }}>
            {skillsData.eyebrow}
          </span>
          <h2 className="text-[#0d2137]" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800 }}>
            {skillsData.heading}
          </h2>
          <p className="mt-3 text-[#6b7280] max-w-xl mx-auto text-sm">
            {skillsData.subheading}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {skillsData.categories.map((cat, catIdx) => {
            const Icon = getIconComponent(cat.icon);
            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 group overflow-hidden flex flex-col"
                style={{ borderColor: cat.border }}
              >
                {isAdminMode && (
                  <InlineCardControls
                    index={catIdx}
                    total={skillsData.categories.length}
                    onEdit={() => openEditCategory(catIdx)}
                    onDelete={() => deleteCategory(catIdx)}
                    onSwap={(t) => swapCategory(catIdx, t)}
                  />
                )}
                <div className="p-6 flex-1">
                  <div className="flex items-center gap-3 mb-5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: cat.bg }}
                    >
                      <Icon size={18} style={{ color: cat.color }} />
                    </div>
                    <h3 className="text-[#0d2137]" style={{ fontSize: "0.95rem", fontWeight: 700 }}>
                      {cat.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {cat.skills.map((skill, idx) => (
                      <span
                        key={`${skill}-${idx}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs border"
                        style={{
                          background: cat.bg,
                          color: cat.color,
                          borderColor: cat.border,
                          fontWeight: 600,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isAdminMode && categoryDraft && (
        <AdminModal
          open={Boolean(categoryDraft)}
          title={isNewCategory ? "Add Skill Category" : `Edit "${categoryDraft.title}"`}
          subtitle="Updates src/data/skills.json"
          onClose={() => setCategoryDraft(null)}
          onSave={saveCategory}
          saveLabel={isNewCategory ? "Create Category" : "Save Changes"}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <TextField
              label="Category Title"
              value={categoryDraft.title}
              onChange={(v) => setCategoryDraft({ ...categoryDraft, title: v })}
            />
            <IconSelectField
              label="Icon"
              value={categoryDraft.icon}
              onChange={(v) => setCategoryDraft({ ...categoryDraft, icon: v })}
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <ColorPickerField
              label="Accent Color"
              value={categoryDraft.color}
              onChange={(v) => setCategoryDraft({ ...categoryDraft, color: v })}
            />
            <ColorPickerField
              label="Background Color"
              value={categoryDraft.bg}
              onChange={(v) => setCategoryDraft({ ...categoryDraft, bg: v })}
            />
            <ColorPickerField
              label="Border Color"
              value={categoryDraft.border}
              onChange={(v) => setCategoryDraft({ ...categoryDraft, border: v })}
            />
          </div>
          <TagListEditor
            label="Skills"
            items={categoryDraft.skills}
            onChange={(skills) => setCategoryDraft({ ...categoryDraft, skills })}
            placeholder="Add skill..."
          />
        </AdminModal>
      )}

      {isAdminMode && (
        <AdminModal
          open={sectionModalOpen}
          title="Edit Skills Section"
          subtitle="Updates src/data/skills.json"
          onClose={() => setSectionModalOpen(false)}
          onSave={() => {
            updateSection("skills", sectionDraft);
            setSectionModalOpen(false);
          }}
        >
          <SkillsEditor value={sectionDraft} onChange={setSectionDraft} />
        </AdminModal>
      )}
    </section>
  );
}
