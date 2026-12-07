import { useState } from "react";
import { MapPin, Mail, GraduationCap, Award } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { usePortfolioData } from "../context/PortfolioContext";
import { SectionAdminBar } from "./admin/SectionAdminBar";
import { AdminModal } from "./admin/AdminModal";
import { AboutEditor } from "./admin/SectionEditors";
import type { AboutData } from "../types/portfolio";

export function About() {
  const { data, updateSection, isAdminMode } = usePortfolioData();
  const aboutData = data.about;

  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<AboutData>(aboutData);

  const openEditor = () => {
    setDraft(aboutData);
    setEditOpen(true);
  };

  const handleSave = () => {
    updateSection("about", draft);
    setEditOpen(false);
  };

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionAdminBar sectionKey="about" title="About Section" onEditSection={openEditor} />

        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-[#16a34a] text-sm mb-2 tracking-widest uppercase" style={{ fontWeight: 600 }}>
            {aboutData.eyebrow}
          </span>
          <h2 className="text-[#0d2137]" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800 }}>
            {aboutData.heading}
          </h2>
          <p className="mt-3 text-[#6b7280] max-w-xl mx-auto text-sm">
            {aboutData.subheading}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Profile Card */}
          <div className="bg-gradient-to-br from-[#FDFDFD] to-[#F7FCF9] rounded-2xl p-8 border border-green-100 shadow-sm">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
                <ImageWithFallback src={aboutData.avatar} alt={aboutData.name} />
              </div>
              <div>
                <h3 className="text-[#0d2137]" style={{ fontSize: "1.25rem", fontWeight: 700 }}>
                  {aboutData.name}
                </h3>
                <p className="text-[#16a34a] text-sm" style={{ fontWeight: 500 }}>
                  {aboutData.role}
                </p>
              </div>
            </div>

            <p className="text-[#4a5568] text-sm leading-relaxed mb-6">
              {aboutData.description}
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <MapPin size={15} className="text-[#16a34a]" />
                </div>
                <div>
                  <p className="text-[#9ca3af] text-xs" style={{ fontWeight: 500 }}>Location</p>
                  <p className="text-[#0d2137] text-sm" style={{ fontWeight: 600 }}>{aboutData.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm border border-gray-100">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <Mail size={15} className="text-[#16a34a]" />
                </div>
                <div>
                  <p className="text-[#9ca3af] text-xs" style={{ fontWeight: 500 }}>Email</p>
                  <a
                    href={`mailto:${aboutData.email}`}
                    className="text-[#0d2137] text-sm hover:text-[#16a34a] transition-colors"
                    style={{ fontWeight: 600 }}
                  >
                    {aboutData.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Education Card */}
          <div className="flex flex-col gap-6">
            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0">
                  <GraduationCap size={22} className="text-[#00CD4F]" />
                </div>
                <div>
                  <p className="text-[#9ca3af] text-xs mb-0.5" style={{ fontWeight: 500 }}>
                    {aboutData.education.label}
                  </p>
                  <h3 className="text-[#0d2137]" style={{ fontSize: "1rem", fontWeight: 700 }}>
                    {aboutData.education.degree}
                  </h3>
                </div>
              </div>
              <p className="text-[#4a5568] text-sm mb-4" style={{ fontWeight: 500 }}>
                {aboutData.education.institution}
              </p>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-green-50 rounded-lg px-3 py-2 border border-green-100">
                  <Award size={14} className="text-[#16a34a]" />
                  <span className="text-[#16a34a] text-sm" style={{ fontWeight: 700 }}>
                    GPA: {aboutData.education.gpa}
                  </span>
                </div>
                <span className="text-[#6b7280] text-xs">{aboutData.education.honors}</span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              {aboutData.quickStats.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm text-center"
                >
                  <p style={{ fontSize: "1.75rem", fontWeight: 800, color: stat.color, lineHeight: 1.2 }}>
                    {stat.value}
                  </p>
                  <p className="text-[#6b7280] text-xs mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isAdminMode && (
        <AdminModal
          open={editOpen}
          title="Edit About Section"
          subtitle="Updates src/data/about.json"
          onClose={() => setEditOpen(false)}
          onSave={handleSave}
        >
          <AboutEditor value={draft} onChange={setDraft} />
        </AdminModal>
      )}
    </section>
  );
}
