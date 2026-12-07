import { useState, useRef } from "react";
import { Plus, ChevronDown, ChevronUp, Upload, FileText } from "lucide-react";
import type {
  HeroData,
  AboutData,
  SkillsData,
  ProjectsData,
  ExperienceData,
  ContactData,
  FooterData,
  ProjectCategory,
} from "../../types/portfolio";
import {
  ColorPickerField,
  TextField,
  TextAreaField,
  IconSelectField,
  ImageUploadField,
  ArrayItemActions,
  TagListEditor,
  swapArrayItems,
} from "./AdminControls";

function SectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
        <h3 className="text-[#0d2137] text-sm" style={{ fontWeight: 700 }}>
          {title}
        </h3>
        {action}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

export function HeroEditor({
  value,
  onChange,
}: {
  value: HeroData;
  onChange: (next: HeroData) => void;
}) {
  const cvInputRef = useRef<HTMLInputElement>(null);
  const [cvUploadStatus, setCvUploadStatus] = useState<string>("");
  const [uploadingCv, setUploadingCv] = useState(false);

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    setCvUploadStatus("");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const resultStr = String(reader.result || "");
        const base64 = resultStr.includes(",") ? resultStr.split(",")[1] : resultStr;
        const res = await fetch("/__admin/upload-cv", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName: file.name, base64 }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.ok && data.url) {
            onChange({ ...value, cvUrl: data.url });
            setCvUploadStatus(`Uploaded to public${data.url} (and public/cv.pdf) — included in build!`);
            setUploadingCv(false);
            return;
          }
        }
        // Fallback when running outside Vite dev server
        onChange({ ...value, cvUrl: resultStr });
        setCvUploadStatus("Loaded CV into browser storage (static mode).");
      } catch {
        setCvUploadStatus("Failed to upload CV. Please try again.");
      } finally {
        setUploadingCv(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Hero Content">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Badge Text" value={value.badge} onChange={(v) => onChange({ ...value, badge: v })} />
          <TextField label="Name" value={value.name} onChange={(v) => onChange({ ...value, name: v })} />
          <TextField
            label="Headline Line 1"
            value={value.headlineLine1}
            onChange={(v) => onChange({ ...value, headlineLine1: v })}
          />
          <TextField
            label="Headline Line 2"
            value={value.headlineLine2}
            onChange={(v) => onChange({ ...value, headlineLine2: v })}
          />
        </div>
        <TextField label="Subtitle" value={value.subtitle} onChange={(v) => onChange({ ...value, subtitle: v })} />
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField
            label="Description Prefix"
            value={value.descriptionPrefix}
            onChange={(v) => onChange({ ...value, descriptionPrefix: v })}
          />
          <div>
            <TextField label="CV Download URL" value={value.cvUrl} onChange={(v) => onChange({ ...value, cvUrl: v })} />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                ref={cvInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleCvUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingCv}
                onClick={() => cvInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d2137] hover:bg-[#16a34a] text-white text-xs transition-colors cursor-pointer disabled:opacity-50"
                style={{ fontWeight: 600 }}
              >
                <Upload size={13} />
                {uploadingCv ? "Uploading..." : "Upload CV (PDF)"}
              </button>
              <a
                href={value.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#16a34a] hover:underline"
                style={{ fontWeight: 600 }}
              >
                <FileText size={13} />
                Preview CV
              </a>
            </div>
            {cvUploadStatus && (
              <p className="mt-1.5 text-xs text-[#16a34a]" style={{ fontWeight: 500 }}>
                {cvUploadStatus}
              </p>
            )}
          </div>
        </div>
        <TextAreaField
          label="Description Suffix"
          value={value.descriptionSuffix}
          onChange={(v) => onChange({ ...value, descriptionSuffix: v })}
        />
        <div className="grid sm:grid-cols-3 gap-4">
          <TextField
            label="Primary Button Label"
            value={value.primaryCtaLabel}
            onChange={(v) => onChange({ ...value, primaryCtaLabel: v })}
          />
          <TextField
            label="Primary Button Target Section"
            value={value.primaryCtaTarget}
            onChange={(v) => onChange({ ...value, primaryCtaTarget: v })}
          />
          <TextField
            label="Secondary Button Label"
            value={value.secondaryCtaLabel}
            onChange={(v) => onChange({ ...value, secondaryCtaLabel: v })}
          />
        </div>
      </SectionCard>

      <SectionCard title="Hero Colors & Background">
        <div className="grid sm:grid-cols-2 gap-4">
          <ColorPickerField
            label="Primary Color"
            value={value.primaryColor}
            onChange={(v) => onChange({ ...value, primaryColor: v })}
          />
          <ColorPickerField
            label="Accent Color"
            value={value.accentColor}
            onChange={(v) => onChange({ ...value, accentColor: v })}
          />
        </div>
        <TextField
          label="Background CSS Gradient"
          value={value.backgroundGradient}
          onChange={(v) => onChange({ ...value, backgroundGradient: v })}
        />
      </SectionCard>

      <SectionCard title="Hero Images & Floating Cards">
        <div className="flex flex-col gap-4">
          <ImageUploadField
            label="Main Image (Upload Photo or Image URL)"
            value={value.images.main}
            onChange={(v) => onChange({ ...value, images: { ...value.images, main: v } })}
          />
          <ImageUploadField
            label="Top-Left Image (Upload Photo or Image URL)"
            value={value.images.topLeft}
            onChange={(v) => onChange({ ...value, images: { ...value.images, topLeft: v } })}
          />
          <ImageUploadField
            label="Bottom-Right Image (Upload Photo or Image URL)"
            value={value.images.bottomRight}
            onChange={(v) => onChange({ ...value, images: { ...value.images, bottomRight: v } })}
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <TextField
            label="Latest Work Label"
            value={value.latestWork.label}
            onChange={(v) => onChange({ ...value, latestWork: { ...value.latestWork, label: v } })}
          />
          <TextField
            label="Latest Work Title"
            value={value.latestWork.title}
            onChange={(v) => onChange({ ...value, latestWork: { ...value.latestWork, title: v } })}
          />
          <TextField
            label="Latest Work Subtitle"
            value={value.latestWork.subtitle}
            onChange={(v) => onChange({ ...value, latestWork: { ...value.latestWork, subtitle: v } })}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField
            label="GPA Card Title"
            value={value.gpaCard.title}
            onChange={(v) => onChange({ ...value, gpaCard: { ...value.gpaCard, title: v } })}
          />
          <TextField
            label="GPA Card Subtitle"
            value={value.gpaCard.subtitle}
            onChange={(v) => onChange({ ...value, gpaCard: { ...value.gpaCard, subtitle: v } })}
          />
        </div>
        <TagListEditor
          label="Floating Tech Stack Items (swap, add, edit, delete)"
          items={value.techStack}
          onChange={(techStack) => onChange({ ...value, techStack })}
          placeholder="e.g. TypeScript"
        />
      </SectionCard>

      <SectionCard
        title={`Hero Stats (${value.stats.length})`}
        action={
          <button
            type="button"
            onClick={() => onChange({ ...value, stats: [{ value: "0+", label: "New Stat" }, ...value.stats] })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Stat
          </button>
        }
      >
        {value.stats.map((stat, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b7280]" style={{ fontWeight: 600 }}>
                Stat #{idx + 1}
              </span>
              <ArrayItemActions
                index={idx}
                total={value.stats.length}
                onMoveUp={() => onChange({ ...value, stats: swapArrayItems(value.stats, idx, idx - 1) })}
                onMoveDown={() => onChange({ ...value, stats: swapArrayItems(value.stats, idx, idx + 1) })}
                onSwapTo={(t) => onChange({ ...value, stats: swapArrayItems(value.stats, idx, t) })}
                onDelete={() => onChange({ ...value, stats: value.stats.filter((_, i) => i !== idx) })}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <TextField
                label="Value"
                value={stat.value}
                onChange={(v) => {
                  const next = [...value.stats];
                  next[idx] = { ...stat, value: v };
                  onChange({ ...value, stats: next });
                }}
              />
              <TextField
                label="Label"
                value={stat.label}
                onChange={(v) => {
                  const next = [...value.stats];
                  next[idx] = { ...stat, label: v };
                  onChange({ ...value, stats: next });
                }}
              />
            </div>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

export function AboutEditor({
  value,
  onChange,
}: {
  value: AboutData;
  onChange: (next: AboutData) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Section Header">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Eyebrow" value={value.eyebrow} onChange={(v) => onChange({ ...value, eyebrow: v })} />
          <TextField label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
        </div>
        <TextField label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      </SectionCard>

      <SectionCard title="Profile Info">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Avatar URL" value={value.avatar} onChange={(v) => onChange({ ...value, avatar: v })} />
          <TextField label="Full Name" value={value.name} onChange={(v) => onChange({ ...value, name: v })} />
          <TextField label="Role Title" value={value.role} onChange={(v) => onChange({ ...value, role: v })} />
          <TextField label="Location" value={value.location} onChange={(v) => onChange({ ...value, location: v })} />
          <TextField label="Email" value={value.email} onChange={(v) => onChange({ ...value, email: v })} />
        </div>
        <TextAreaField
          label="Bio Description"
          value={value.description}
          onChange={(v) => onChange({ ...value, description: v })}
        />
      </SectionCard>

      <SectionCard title="Education">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField
            label="Label"
            value={value.education.label}
            onChange={(v) => onChange({ ...value, education: { ...value.education, label: v } })}
          />
          <TextField
            label="Degree"
            value={value.education.degree}
            onChange={(v) => onChange({ ...value, education: { ...value.education, degree: v } })}
          />
          <TextField
            label="Institution"
            value={value.education.institution}
            onChange={(v) => onChange({ ...value, education: { ...value.education, institution: v } })}
          />
          <TextField
            label="GPA"
            value={value.education.gpa}
            onChange={(v) => onChange({ ...value, education: { ...value.education, gpa: v } })}
          />
          <TextField
            label="Honors"
            value={value.education.honors}
            onChange={(v) => onChange({ ...value, education: { ...value.education, honors: v } })}
          />
        </div>
      </SectionCard>

      <SectionCard
        title={`Quick Stats (${value.quickStats.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                quickStats: [{ label: "New Metric", value: "10+", color: "#16a34a" }, ...value.quickStats],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Stat
          </button>
        }
      >
        {value.quickStats.map((stat, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b7280]" style={{ fontWeight: 600 }}>
                Quick Stat #{idx + 1}
              </span>
              <ArrayItemActions
                index={idx}
                total={value.quickStats.length}
                onMoveUp={() => onChange({ ...value, quickStats: swapArrayItems(value.quickStats, idx, idx - 1) })}
                onMoveDown={() => onChange({ ...value, quickStats: swapArrayItems(value.quickStats, idx, idx + 1) })}
                onSwapTo={(t) => onChange({ ...value, quickStats: swapArrayItems(value.quickStats, idx, t) })}
                onDelete={() => onChange({ ...value, quickStats: value.quickStats.filter((_, i) => i !== idx) })}
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <TextField
                label="Value"
                value={stat.value}
                onChange={(v) => {
                  const next = [...value.quickStats];
                  next[idx] = { ...stat, value: v };
                  onChange({ ...value, quickStats: next });
                }}
              />
              <TextField
                label="Label"
                value={stat.label}
                onChange={(v) => {
                  const next = [...value.quickStats];
                  next[idx] = { ...stat, label: v };
                  onChange({ ...value, quickStats: next });
                }}
              />
              <ColorPickerField
                label="Text Color"
                value={stat.color}
                onChange={(v) => {
                  const next = [...value.quickStats];
                  next[idx] = { ...stat, color: v };
                  onChange({ ...value, quickStats: next });
                }}
              />
            </div>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

export function SkillsEditor({
  value,
  onChange,
}: {
  value: SkillsData;
  onChange: (next: SkillsData) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Section Header">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Eyebrow" value={value.eyebrow} onChange={(v) => onChange({ ...value, eyebrow: v })} />
          <TextField label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
        </div>
        <TextField label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      </SectionCard>

      <SectionCard
        title={`Skill Categories (${value.categories.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                categories: [
                  {
                    id: `cat-${Date.now()}`,
                    icon: "Code",
                    title: "New Category",
                    color: "#16a34a",
                    bg: "#f0fdf4",
                    border: "#bbf7d0",
                    skills: ["New Skill"],
                  },
                  ...value.categories,
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Category
          </button>
        }
      >
        {value.categories.map((cat, idx) => (
          <div key={cat.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#0d2137]" style={{ fontWeight: 700 }}>
                {cat.title || `Category #${idx + 1}`}
              </span>
              <ArrayItemActions
                index={idx}
                total={value.categories.length}
                onMoveUp={() => onChange({ ...value, categories: swapArrayItems(value.categories, idx, idx - 1) })}
                onMoveDown={() => onChange({ ...value, categories: swapArrayItems(value.categories, idx, idx + 1) })}
                onSwapTo={(t) => onChange({ ...value, categories: swapArrayItems(value.categories, idx, t) })}
                onDelete={() => onChange({ ...value, categories: value.categories.filter((_, i) => i !== idx) })}
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <TextField
                label="Category Title"
                value={cat.title}
                onChange={(v) => {
                  const next = [...value.categories];
                  next[idx] = { ...cat, title: v };
                  onChange({ ...value, categories: next });
                }}
              />
              <TextField
                label="Category ID"
                value={cat.id}
                onChange={(v) => {
                  const next = [...value.categories];
                  next[idx] = { ...cat, id: v };
                  onChange({ ...value, categories: next });
                }}
              />
              <IconSelectField
                label="Icon"
                value={cat.icon}
                onChange={(v) => {
                  const next = [...value.categories];
                  next[idx] = { ...cat, icon: v };
                  onChange({ ...value, categories: next });
                }}
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <ColorPickerField
                label="Accent Color"
                value={cat.color}
                onChange={(v) => {
                  const next = [...value.categories];
                  next[idx] = { ...cat, color: v };
                  onChange({ ...value, categories: next });
                }}
              />
              <ColorPickerField
                label="Background Color"
                value={cat.bg}
                onChange={(v) => {
                  const next = [...value.categories];
                  next[idx] = { ...cat, bg: v };
                  onChange({ ...value, categories: next });
                }}
              />
              <ColorPickerField
                label="Border Color"
                value={cat.border}
                onChange={(v) => {
                  const next = [...value.categories];
                  next[idx] = { ...cat, border: v };
                  onChange({ ...value, categories: next });
                }}
              />
            </div>
            <TagListEditor
              label="Skills"
              items={cat.skills}
              onChange={(skills) => {
                const next = [...value.categories];
                next[idx] = { ...cat, skills };
                onChange({ ...value, categories: next });
              }}
              placeholder="Add skill..."
            />
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

export function ProjectsEditor({
  value,
  onChange,
}: {
  value: ProjectsData;
  onChange: (next: ProjectsData) => void;
}) {
  const [expandedId, setExpandedId] = useState<number | null>(value.projects[0]?.id ?? null);

  const addProject = () => {
    const maxId = value.projects.reduce((max, p) => Math.max(max, p.id), 0);
    const newProj = {
      id: maxId + 1,
      title: "New Project",
      description: "Describe what you built and the technologies used.",
      image: "/hero.png",
      tags: ["React"],
      category: "website" as ProjectCategory,
      link: "https://example.com",
      playStoreLink: "",
      appStoreLink: "",
      githubLink: "",
      hasLink: true,
      accent: "#16a34a",
      accentBg: "#f0fdf4",
    };
    onChange({ ...value, projects: [newProj, ...value.projects] });
    setExpandedId(newProj.id);
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Section Header & Category Labels">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Eyebrow" value={value.eyebrow} onChange={(v) => onChange({ ...value, eyebrow: v })} />
          <TextField label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
        </div>
        <TextField label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(["all", "website", "mobile", "ui/ux", "desktop"] as const).map((key) => (
            <TextField
              key={key}
              label={`Tab: ${key}`}
              value={value.categoryLabels[key]}
              onChange={(v) =>
                onChange({
                  ...value,
                  categoryLabels: { ...value.categoryLabels, [key]: v },
                })
              }
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title={`Projects (${value.projects.length})`}
        action={
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Project
          </button>
        }
      >
        {value.projects.map((proj, idx) => {
          const isOpen = expandedId === proj.id;
          return (
            <div key={proj.id} className="rounded-xl border border-gray-200 bg-gray-50/50 overflow-hidden">
              <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white border-b border-gray-100">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : proj.id)}
                  className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                >
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  <img
                    src={proj.image}
                    alt={proj.title}
                    className="w-9 h-9 rounded-lg object-cover border border-gray-200 flex-shrink-0 bg-gray-100"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-[#0d2137] truncate" style={{ fontWeight: 700 }}>
                      {proj.title}
                    </p>
                    <p className="text-xs text-[#6b7280]">{proj.category}</p>
                  </div>
                </button>
                <ArrayItemActions
                  index={idx}
                  total={value.projects.length}
                  onMoveUp={() => onChange({ ...value, projects: swapArrayItems(value.projects, idx, idx - 1) })}
                  onMoveDown={() => onChange({ ...value, projects: swapArrayItems(value.projects, idx, idx + 1) })}
                  onSwapTo={(t) => onChange({ ...value, projects: swapArrayItems(value.projects, idx, t) })}
                  onDelete={() => onChange({ ...value, projects: value.projects.filter((_, i) => i !== idx) })}
                />
              </div>

              {isOpen && (
                <div className="p-4 flex flex-col gap-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <TextField
                      label="Project Title"
                      value={proj.title}
                      onChange={(v) => {
                        const next = [...value.projects];
                        next[idx] = { ...proj, title: v };
                        onChange({ ...value, projects: next });
                      }}
                    />
                    <div>
                      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
                        Category
                      </label>
                      <select
                        value={proj.category}
                        onChange={(e) => {
                          const next = [...value.projects];
                          next[idx] = { ...proj, category: e.target.value as ProjectCategory };
                          onChange({ ...value, projects: next });
                        }}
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
                    value={proj.description}
                    rows={3}
                    onChange={(v) => {
                      const next = [...value.projects];
                      next[idx] = { ...proj, description: v };
                      onChange({ ...value, projects: next });
                    }}
                  />

                  <ImageUploadField
                    label="Project Card Photo (Upload or Image URL)"
                    value={proj.image}
                    onChange={(v) => {
                      const next = [...value.projects];
                      next[idx] = { ...proj, image: v };
                      onChange({ ...value, projects: next });
                    }}
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <TextField
                      label="Live Link"
                      value={proj.link}
                      onChange={(v) => {
                        const next = [...value.projects];
                        next[idx] = { ...proj, link: v };
                        onChange({ ...value, projects: next });
                      }}
                    />
                    <TextField
                      label="GitHub Link"
                      value={proj.githubLink}
                      onChange={(v) => {
                        const next = [...value.projects];
                        next[idx] = { ...proj, githubLink: v };
                        onChange({ ...value, projects: next });
                      }}
                    />
                  </div>

                  {proj.category === "mobile" && (
                    <div className="grid sm:grid-cols-2 gap-4 p-3 rounded-xl bg-blue-50/50 border border-blue-100">
                      <TextField
                        label="Google Play Store Link"
                        value={proj.playStoreLink || ""}
                        placeholder="https://play.google.com/store/apps/details?id=..."
                        onChange={(v) => {
                          const next = [...value.projects];
                          next[idx] = { ...proj, playStoreLink: v };
                          onChange({ ...value, projects: next });
                        }}
                      />
                      <TextField
                        label="Apple App Store Link"
                        value={proj.appStoreLink || ""}
                        placeholder="https://apps.apple.com/app/..."
                        onChange={(v) => {
                          const next = [...value.projects];
                          next[idx] = { ...proj, appStoreLink: v };
                          onChange({ ...value, projects: next });
                        }}
                      />
                    </div>
                  )}

                  <label className="inline-flex items-center gap-2 text-xs text-[#0d2137] cursor-pointer" style={{ fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={proj.hasLink}
                      onChange={(e) => {
                        const next = [...value.projects];
                        next[idx] = { ...proj, hasLink: e.target.checked };
                        onChange({ ...value, projects: next });
                      }}
                      className="rounded border-gray-300 text-[#16a34a] focus:ring-[#16a34a]"
                    />
                    Show public CTA link button (uncheck for "Private Project")
                  </label>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <ColorPickerField
                      label="Accent Color"
                      value={proj.accent}
                      onChange={(v) => {
                        const next = [...value.projects];
                        next[idx] = { ...proj, accent: v };
                        onChange({ ...value, projects: next });
                      }}
                    />
                    <ColorPickerField
                      label="Accent Background Color"
                      value={proj.accentBg}
                      onChange={(v) => {
                        const next = [...value.projects];
                        next[idx] = { ...proj, accentBg: v };
                        onChange({ ...value, projects: next });
                      }}
                    />
                  </div>

                  <TagListEditor
                    label="Tags"
                    items={proj.tags}
                    onChange={(tags) => {
                      const next = [...value.projects];
                      next[idx] = { ...proj, tags };
                      onChange({ ...value, projects: next });
                    }}
                    placeholder="Add tag..."
                  />
                </div>
              )}
            </div>
          );
        })}
      </SectionCard>
    </div>
  );
}

export function ExperienceEditor({
  value,
  onChange,
}: {
  value: ExperienceData;
  onChange: (next: ExperienceData) => void;
}) {
  const addExperience = () => {
    const maxId = value.experiences.reduce((max, e) => Math.max(max, e.id), 0);
    onChange({
      ...value,
      experiences: [
        {
          id: maxId + 1,
          company: "New Company",
          role: "Software Developer",
          period: "2026 – Present",
          icon: "Briefcase",
          color: "#16a34a",
          bg: "#f0fdf4",
          border: "#bbf7d0",
          description: "Role description...",
          tags: ["React"],
          projects: [],
        },
        ...value.experiences,
      ],
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Section Header">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Eyebrow" value={value.eyebrow} onChange={(v) => onChange({ ...value, eyebrow: v })} />
          <TextField label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
        </div>
        <TextField label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      </SectionCard>

      <SectionCard
        title={`Work Experiences (${value.experiences.length})`}
        action={
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Experience
          </button>
        }
      >
        {value.experiences.map((exp, idx) => (
          <div key={exp.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#0d2137]" style={{ fontWeight: 700 }}>
                {exp.company || `Experience #${idx + 1}`}
              </span>
              <ArrayItemActions
                index={idx}
                total={value.experiences.length}
                onMoveUp={() => onChange({ ...value, experiences: swapArrayItems(value.experiences, idx, idx - 1) })}
                onMoveDown={() => onChange({ ...value, experiences: swapArrayItems(value.experiences, idx, idx + 1) })}
                onSwapTo={(t) => onChange({ ...value, experiences: swapArrayItems(value.experiences, idx, t) })}
                onDelete={() => onChange({ ...value, experiences: value.experiences.filter((_, i) => i !== idx) })}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <TextField
                label="Company"
                value={exp.company}
                onChange={(v) => {
                  const next = [...value.experiences];
                  next[idx] = { ...exp, company: v };
                  onChange({ ...value, experiences: next });
                }}
              />
              <TextField
                label="Role"
                value={exp.role}
                onChange={(v) => {
                  const next = [...value.experiences];
                  next[idx] = { ...exp, role: v };
                  onChange({ ...value, experiences: next });
                }}
              />
              <TextField
                label="Period"
                value={exp.period}
                onChange={(v) => {
                  const next = [...value.experiences];
                  next[idx] = { ...exp, period: v };
                  onChange({ ...value, experiences: next });
                }}
              />
              <IconSelectField
                label="Icon"
                value={exp.icon}
                onChange={(v) => {
                  const next = [...value.experiences];
                  next[idx] = { ...exp, icon: v };
                  onChange({ ...value, experiences: next });
                }}
              />
            </div>

            <TextAreaField
              label="Description"
              value={exp.description}
              onChange={(v) => {
                const next = [...value.experiences];
                next[idx] = { ...exp, description: v };
                onChange({ ...value, experiences: next });
              }}
            />

            <div className="grid sm:grid-cols-3 gap-3">
              <ColorPickerField
                label="Accent Color"
                value={exp.color}
                onChange={(v) => {
                  const next = [...value.experiences];
                  next[idx] = { ...exp, color: v };
                  onChange({ ...value, experiences: next });
                }}
              />
              <ColorPickerField
                label="Background Color"
                value={exp.bg}
                onChange={(v) => {
                  const next = [...value.experiences];
                  next[idx] = { ...exp, bg: v };
                  onChange({ ...value, experiences: next });
                }}
              />
              <ColorPickerField
                label="Border Color"
                value={exp.border}
                onChange={(v) => {
                  const next = [...value.experiences];
                  next[idx] = { ...exp, border: v };
                  onChange({ ...value, experiences: next });
                }}
              />
            </div>

            <TagListEditor
              label="Tags"
              items={exp.tags}
              onChange={(tags) => {
                const next = [...value.experiences];
                next[idx] = { ...exp, tags };
                onChange({ ...value, experiences: next });
              }}
            />

            {/* Delivered Projects */}
            <div className="border-t border-gray-200 pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#4a5568]" style={{ fontWeight: 600 }}>
                  Delivered Projects ({exp.projects?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...value.experiences];
                    next[idx] = {
                      ...exp,
                      projects: [
                        { name: "New Delivered Project", link: "https://example.com", category: "website" },
                        ...(exp.projects || []),
                      ],
                    };
                    onChange({ ...value, experiences: next });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0d2137] hover:bg-[#16a34a] text-white text-xs cursor-pointer"
                  style={{ fontWeight: 600 }}
                >
                  <Plus size={12} /> Add Delivered Project
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {(exp.projects || []).map((p, pIdx) => (
                  <div key={pIdx} className="p-3 rounded-lg border border-gray-200 bg-white flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#6b7280]" style={{ fontWeight: 600 }}>
                        #{pIdx + 1}
                      </span>
                      <ArrayItemActions
                        index={pIdx}
                        total={exp.projects.length}
                        onMoveUp={() => {
                          const next = [...value.experiences];
                          next[idx] = { ...exp, projects: swapArrayItems(exp.projects, pIdx, pIdx - 1) };
                          onChange({ ...value, experiences: next });
                        }}
                        onMoveDown={() => {
                          const next = [...value.experiences];
                          next[idx] = { ...exp, projects: swapArrayItems(exp.projects, pIdx, pIdx + 1) };
                          onChange({ ...value, experiences: next });
                        }}
                        onSwapTo={(t) => {
                          const next = [...value.experiences];
                          next[idx] = { ...exp, projects: swapArrayItems(exp.projects, pIdx, t) };
                          onChange({ ...value, experiences: next });
                        }}
                        onDelete={() => {
                          const next = [...value.experiences];
                          next[idx] = { ...exp, projects: exp.projects.filter((_, i) => i !== pIdx) };
                          onChange({ ...value, experiences: next });
                        }}
                      />
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2">
                      <TextField
                        label="Name"
                        value={p.name}
                        onChange={(v) => {
                          const next = [...value.experiences];
                          const projs = [...exp.projects];
                          projs[pIdx] = { ...p, name: v };
                          next[idx] = { ...exp, projects: projs };
                          onChange({ ...value, experiences: next });
                        }}
                      />
                      <TextField
                        label="Link"
                        value={p.link}
                        onChange={(v) => {
                          const next = [...value.experiences];
                          const projs = [...exp.projects];
                          projs[pIdx] = { ...p, link: v };
                          next[idx] = { ...exp, projects: projs };
                          onChange({ ...value, experiences: next });
                        }}
                      />
                      <div>
                        <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
                          Category
                        </label>
                        <select
                          value={p.category}
                          onChange={(e) => {
                            const next = [...value.experiences];
                            const projs = [...exp.projects];
                            projs[pIdx] = { ...p, category: e.target.value as ProjectCategory };
                            next[idx] = { ...exp, projects: projs };
                            onChange({ ...value, experiences: next });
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
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

export function ContactEditor({
  value,
  onChange,
}: {
  value: ContactData;
  onChange: (next: ContactData) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Section Header">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Eyebrow" value={value.eyebrow} onChange={(v) => onChange({ ...value, eyebrow: v })} />
          <TextField label="Heading" value={value.heading} onChange={(v) => onChange({ ...value, heading: v })} />
        </div>
        <TextField label="Subheading" value={value.subheading} onChange={(v) => onChange({ ...value, subheading: v })} />
      </SectionCard>

      <SectionCard
        title={`Contact Cards (${value.contactItems.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                contactItems: [
                  {
                    icon: "Mail",
                    label: "New Contact",
                    value: "value",
                    href: "https://",
                    color: "#16a34a",
                    bg: "#f0fdf4",
                    border: "#bbf7d0",
                  },
                  ...value.contactItems,
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Contact Card
          </button>
        }
      >
        {value.contactItems.map((item, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#0d2137]" style={{ fontWeight: 700 }}>
                {item.label || `Item #${idx + 1}`}
              </span>
              <ArrayItemActions
                index={idx}
                total={value.contactItems.length}
                onMoveUp={() =>
                  onChange({ ...value, contactItems: swapArrayItems(value.contactItems, idx, idx - 1) })
                }
                onMoveDown={() =>
                  onChange({ ...value, contactItems: swapArrayItems(value.contactItems, idx, idx + 1) })
                }
                onSwapTo={(t) =>
                  onChange({ ...value, contactItems: swapArrayItems(value.contactItems, idx, t) })
                }
                onDelete={() =>
                  onChange({ ...value, contactItems: value.contactItems.filter((_, i) => i !== idx) })
                }
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <IconSelectField
                label="Icon"
                value={item.icon}
                onChange={(v) => {
                  const next = [...value.contactItems];
                  next[idx] = { ...item, icon: v };
                  onChange({ ...value, contactItems: next });
                }}
              />
              <TextField
                label="Label"
                value={item.label}
                onChange={(v) => {
                  const next = [...value.contactItems];
                  next[idx] = { ...item, label: v };
                  onChange({ ...value, contactItems: next });
                }}
              />
              <TextField
                label="Display Value"
                value={item.value}
                onChange={(v) => {
                  const next = [...value.contactItems];
                  next[idx] = { ...item, value: v };
                  onChange({ ...value, contactItems: next });
                }}
              />
              <TextField
                label="Link (href)"
                value={item.href}
                onChange={(v) => {
                  const next = [...value.contactItems];
                  next[idx] = { ...item, href: v };
                  onChange({ ...value, contactItems: next });
                }}
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <ColorPickerField
                label="Accent Color"
                value={item.color}
                onChange={(v) => {
                  const next = [...value.contactItems];
                  next[idx] = { ...item, color: v };
                  onChange({ ...value, contactItems: next });
                }}
              />
              <ColorPickerField
                label="Background Color"
                value={item.bg}
                onChange={(v) => {
                  const next = [...value.contactItems];
                  next[idx] = { ...item, bg: v };
                  onChange({ ...value, contactItems: next });
                }}
              />
              <ColorPickerField
                label="Border Color"
                value={item.border}
                onChange={(v) => {
                  const next = [...value.contactItems];
                  next[idx] = { ...item, border: v };
                  onChange({ ...value, contactItems: next });
                }}
              />
            </div>
          </div>
        ))}
      </SectionCard>

      <SectionCard title="CTA Banner & Map">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField
            label="CTA Title"
            value={value.ctaBanner.title}
            onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, title: v } })}
          />
          <TextField
            label="CTA Button Label"
            value={value.ctaBanner.buttonLabel}
            onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, buttonLabel: v } })}
          />
        </div>
        <TextField
          label="CTA Description"
          value={value.ctaBanner.description}
          onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, description: v } })}
        />
        <TextField
          label="CTA Button Link"
          value={value.ctaBanner.buttonHref}
          onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, buttonHref: v } })}
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <ColorPickerField
            label="Banner Background"
            value={value.ctaBanner.bg}
            onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, bg: v } })}
          />
          <ColorPickerField
            label="Banner Border"
            value={value.ctaBanner.borderColor}
            onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, borderColor: v } })}
          />
          <ColorPickerField
            label="Banner Text"
            value={value.ctaBanner.textColor}
            onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, textColor: v } })}
          />
          <ColorPickerField
            label="Button Color"
            value={value.ctaBanner.buttonBg}
            onChange={(v) => onChange({ ...value, ctaBanner: { ...value.ctaBanner, buttonBg: v } })}
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <TextField
            label="Google Maps Embed URL"
            value={value.mapEmbedUrl}
            onChange={(v) => onChange({ ...value, mapEmbedUrl: v })}
          />
          <TextField label="Map Title" value={value.mapTitle} onChange={(v) => onChange({ ...value, mapTitle: v })} />
        </div>
      </SectionCard>
    </div>
  );
}

export function FooterEditor({
  value,
  onChange,
}: {
  value: FooterData;
  onChange: (next: FooterData) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Brand & Colors">
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Logo URL" value={value.logo} onChange={(v) => onChange({ ...value, logo: v })} />
          <TextField
            label="Copyright Name"
            value={value.copyrightName}
            onChange={(v) => onChange({ ...value, copyrightName: v })}
          />
          <TextField
            label="Copyright Suffix"
            value={value.copyrightSuffix}
            onChange={(v) => onChange({ ...value, copyrightSuffix: v })}
          />
          <TextField
            label="Back To Top Label"
            value={value.backToTopLabel}
            onChange={(v) => onChange({ ...value, backToTopLabel: v })}
          />
        </div>
        <TextAreaField label="Tagline" value={value.tagline} onChange={(v) => onChange({ ...value, tagline: v })} />
        <div className="grid sm:grid-cols-2 gap-4">
          <ColorPickerField
            label="Footer Background Color"
            value={value.backgroundColor}
            onChange={(v) => onChange({ ...value, backgroundColor: v })}
          />
          <ColorPickerField
            label="Accent Color"
            value={value.accentColor}
            onChange={(v) => onChange({ ...value, accentColor: v })}
          />
        </div>
      </SectionCard>

      <SectionCard
        title={`Navigation Links (${value.navLinks.length})`}
        action={
          <button
            type="button"
            onClick={() => onChange({ ...value, navLinks: [{ label: "Section", id: "home" }, ...value.navLinks] })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Link
          </button>
        }
      >
        <TextField label="Column Title" value={value.navTitle} onChange={(v) => onChange({ ...value, navTitle: v })} />
        {value.navLinks.map((link, idx) => (
          <div key={idx} className="p-3 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b7280]" style={{ fontWeight: 600 }}>
                Nav Link #{idx + 1}
              </span>
              <ArrayItemActions
                index={idx}
                total={value.navLinks.length}
                onMoveUp={() => onChange({ ...value, navLinks: swapArrayItems(value.navLinks, idx, idx - 1) })}
                onMoveDown={() => onChange({ ...value, navLinks: swapArrayItems(value.navLinks, idx, idx + 1) })}
                onSwapTo={(t) => onChange({ ...value, navLinks: swapArrayItems(value.navLinks, idx, t) })}
                onDelete={() => onChange({ ...value, navLinks: value.navLinks.filter((_, i) => i !== idx) })}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <TextField
                label="Label"
                value={link.label}
                onChange={(v) => {
                  const next = [...value.navLinks];
                  next[idx] = { ...link, label: v };
                  onChange({ ...value, navLinks: next });
                }}
              />
              <TextField
                label="Target Section ID"
                value={link.id}
                onChange={(v) => {
                  const next = [...value.navLinks];
                  next[idx] = { ...link, id: v };
                  onChange({ ...value, navLinks: next });
                }}
              />
            </div>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title={`Connect Links (${value.connectLinks.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                connectLinks: [
                  { icon: "Globe", label: "Website", href: "https://", external: true },
                  ...value.connectLinks,
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Plus size={14} /> Add Connect Link
          </button>
        }
      >
        <TextField
          label="Column Title"
          value={value.connectTitle}
          onChange={(v) => onChange({ ...value, connectTitle: v })}
        />
        {value.connectLinks.map((link, idx) => (
          <div key={idx} className="p-3 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#6b7280]" style={{ fontWeight: 600 }}>
                Connect Link #{idx + 1}
              </span>
              <ArrayItemActions
                index={idx}
                total={value.connectLinks.length}
                onMoveUp={() =>
                  onChange({ ...value, connectLinks: swapArrayItems(value.connectLinks, idx, idx - 1) })
                }
                onMoveDown={() =>
                  onChange({ ...value, connectLinks: swapArrayItems(value.connectLinks, idx, idx + 1) })
                }
                onSwapTo={(t) =>
                  onChange({ ...value, connectLinks: swapArrayItems(value.connectLinks, idx, t) })
                }
                onDelete={() =>
                  onChange({ ...value, connectLinks: value.connectLinks.filter((_, i) => i !== idx) })
                }
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <IconSelectField
                label="Icon"
                value={link.icon}
                onChange={(v) => {
                  const next = [...value.connectLinks];
                  next[idx] = { ...link, icon: v };
                  onChange({ ...value, connectLinks: next });
                }}
              />
              <TextField
                label="Label"
                value={link.label}
                onChange={(v) => {
                  const next = [...value.connectLinks];
                  next[idx] = { ...link, label: v };
                  onChange({ ...value, connectLinks: next });
                }}
              />
              <TextField
                label="URL (href)"
                value={link.href}
                onChange={(v) => {
                  const next = [...value.connectLinks];
                  next[idx] = { ...link, href: v };
                  onChange({ ...value, connectLinks: next });
                }}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#0d2137] cursor-pointer" style={{ fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={link.external}
                onChange={(e) => {
                  const next = [...value.connectLinks];
                  next[idx] = { ...link, external: e.target.checked };
                  onChange({ ...value, connectLinks: next });
                }}
              />
              Open in new tab
            </label>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}
