import { useState } from "react";
import { ArrowRight, Download, CheckCircle2, LucideCheckCircle, Briefcase, TrendingUp } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { scrollToSection } from "../utils/navigation";
import { usePortfolioData } from "../context/PortfolioContext";
import { SectionAdminBar } from "./admin/SectionAdminBar";
import { AdminModal } from "./admin/AdminModal";
import { HeroEditor } from "./admin/SectionEditors";
import type { HeroData } from "../types/portfolio";

export function Hero() {
  const { data, updateSection, isAdminMode } = usePortfolioData();
  const hero = data.hero;

  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<HeroData>(hero);

  const openEditor = () => {
    setDraft(hero);
    setEditOpen(true);
  };

  const handleSave = () => {
    updateSection("hero", draft);
    setEditOpen(false);
  };

  return (
    <section
      id="home"
      className="min-h-screen pt-16 flex items-center"
      style={{ background: hero.backgroundGradient }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full">
        <SectionAdminBar sectionKey="hero" title="Hero Section" onEditSection={openEditor} />

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="flex flex-col gap-6">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white border border-green-200 rounded-full px-4 py-1.5 w-fit shadow-sm">
              <LucideCheckCircle size={14} style={{ color: hero.accentColor }} />
              <span className="text-sm" style={{ fontWeight: 500, color: hero.primaryColor }}>
                {hero.badge}
              </span>
            </div>

            {/* Headline */}
            <div>
              <h1
                className="leading-tight"
                style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)", fontWeight: 800, lineHeight: 1.15, color: hero.primaryColor }}
              >
                {hero.headlineLine1}
                <br />
                {hero.headlineLine2}
              </h1>
              <p className="mt-3 text-lg" style={{ fontWeight: 600, color: hero.accentColor }}>
                {hero.subtitle}
              </p>
            </div>

            {/* Description */}
            <p className="text-[#4a5568] text-base leading-relaxed max-w-xl">
              {hero.descriptionPrefix}
              <span style={{ fontWeight: 600, color: hero.primaryColor }}>{hero.name}</span>
              {hero.descriptionSuffix}
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => scrollToSection(hero.primaryCtaTarget)}
                className="flex items-center gap-2 text-white px-6 py-3 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer"
                style={{ fontWeight: 600, backgroundColor: hero.primaryColor }}
              >
                {hero.primaryCtaLabel}
                <ArrowRight size={16} />
              </button>
              <a
                href={hero.cvUrl}
                download
                className="flex items-center gap-2 bg-white border border-gray-200 hover:border-[#16a34a] hover:text-[#16a34a] px-6 py-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
                style={{ fontWeight: 600, color: hero.primaryColor }}
              >
                <Download size={16} />
                {hero.secondaryCtaLabel}
              </a>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 mt-2">
              {hero.stats.map((stat, idx) => (
                <div key={`${stat.label}-${idx}`} className="flex items-center gap-6">
                  {idx > 0 && <div className="w-px h-10 bg-gray-200" />}
                  <div>
                    <p style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.2, color: hero.primaryColor }}>
                      {stat.value}
                    </p>
                    <p className="text-[#6b7280] text-sm">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right – Stacked Cards */}
          <div className="relative flex justify-center items-center h-[400px] sm:h-[480px] lg:h-[560px]">
            {/* Main large image */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[260px] sm:w-[240px] sm:h-[320px] lg:w-[290px] lg:h-[380px] rounded-2xl overflow-hidden z-20">
              <ImageWithFallback
                src={hero.images.main}
                alt="Developer workspace"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Top left image */}
            <div className="absolute top-2 left-0 sm:left-2 lg:left-4 w-[120px] h-[150px] sm:w-[140px] sm:h-[170px] lg:w-[160px] lg:h-[200px] rounded-2xl overflow-hidden shadow-xl z-10">
              <ImageWithFallback
                src={hero.images.topLeft}
                alt="Software engineer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Bottom right image */}
            <div className="absolute bottom-2 right-0 sm:right-2 lg:right-4 w-[110px] h-[140px] sm:w-[130px] sm:h-[160px] lg:w-[150px] lg:h-[190px] rounded-2xl overflow-hidden shadow-xl z-10">
              <ImageWithFallback
                src={hero.images.bottomRight}
                alt="Mobile development"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Floating card – Tech Stack */}
            <div className="absolute top-4 right-1 sm:top-6 sm:right-2 lg:right-0 bg-white rounded-xl shadow-lg px-4 py-3 z-30 border border-gray-100">
              <div className="flex flex-col gap-1.5">
                {hero.techStack.map((tech, idx) => (
                  <div key={`${tech}-${idx}`} className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} style={{ color: hero.accentColor }} />
                    <span className="text-xs" style={{ fontWeight: 500, color: hero.primaryColor }}>
                      {tech}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating card – New Project */}
            <div className="absolute bottom-6 left-1 sm:bottom-10 sm:left-0 lg:left-2 bg-white rounded-xl shadow-lg px-4 py-3 z-30 border border-gray-100">
              <p className="text-[#9ca3af] text-[10px] mb-1" style={{ fontWeight: 500 }}>
                {hero.latestWork.label}
              </p>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center">
                  <Briefcase size={13} style={{ color: hero.accentColor }} />
                </div>
                <div>
                  <p className="text-xs" style={{ fontWeight: 700, color: hero.primaryColor }}>
                    {hero.latestWork.title}
                  </p>
                  <p className="text-[#6b7280] text-[10px]">{hero.latestWork.subtitle}</p>
                </div>
              </div>
            </div>

            {/* Floating card – Profile visibility */}
            <div className="absolute bottom-20 right-1 sm:bottom-28 sm:right-0 lg:-right-2 bg-white rounded-xl shadow-lg px-4 py-2.5 z-30 border border-gray-100">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={14} style={{ color: hero.accentColor }} />
                <div>
                  <p className="text-xs" style={{ fontWeight: 700, color: hero.primaryColor }}>
                    {hero.gpaCard.title}
                  </p>
                  <p className="text-[#6b7280] text-[10px]">{hero.gpaCard.subtitle}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isAdminMode && (
        <AdminModal
          open={editOpen}
          title="Edit Hero Section"
          subtitle="Updates src/data/hero.json"
          onClose={() => setEditOpen(false)}
          onSave={handleSave}
        >
          <HeroEditor value={draft} onChange={setDraft} />
        </AdminModal>
      )}
    </section>
  );
}
