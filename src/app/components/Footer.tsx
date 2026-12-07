import { useState } from "react";
import { Github, ArrowUp } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { scrollToSection } from "../utils/navigation";
import { usePortfolioData } from "../context/PortfolioContext";
import { getIconComponent } from "../utils/iconMap";
import { SectionAdminBar } from "./admin/SectionAdminBar";
import { AdminModal } from "./admin/AdminModal";
import { FooterEditor } from "./admin/SectionEditors";
import type { FooterData } from "../types/portfolio";

export function Footer() {
  const { data, updateSection, isAdminMode } = usePortfolioData();
  const footerData = data.footer;

  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<FooterData>(footerData);

  const openEditor = () => {
    setDraft(footerData);
    setEditOpen(true);
  };

  return (
    <footer className="text-white" style={{ backgroundColor: footerData.backgroundColor }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <SectionAdminBar sectionKey="footer" title="Footer Section" onEditSection={openEditor} />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ImageWithFallback src={footerData.logo} alt={footerData.copyrightName} className="h-25" />
            </div>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              {footerData.tagline}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-white/40 text-xs mb-4 tracking-widest uppercase" style={{ fontWeight: 600 }}>
              {footerData.navTitle}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {footerData.navLinks.map((link, idx) => (
                <button
                  key={`${link.id}-${idx}`}
                  onClick={() => scrollToSection(link.id)}
                  className="text-left text-white/70 hover:text-[#16a34a] text-sm transition-colors cursor-pointer"
                  style={{ fontWeight: 500 }}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className="text-white/40 text-xs mb-4 tracking-widest uppercase" style={{ fontWeight: 600 }}>
              {footerData.connectTitle}
            </p>
            <div className="flex flex-col gap-3">
              {footerData.connectLinks.map((link, idx) => {
                const Icon = getIconComponent(link.icon, Github);
                return (
                  <a
                    key={`${link.label}-${idx}`}
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noreferrer" : undefined}
                    className="flex items-center gap-2 text-white/70 hover:text-[#16a34a] text-sm transition-colors"
                  >
                    <Icon size={15} />
                    {link.label}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">
            © {new Date().getFullYear()} {footerData.copyrightName}. {footerData.copyrightSuffix}
          </p>
          <button
            onClick={() => scrollToSection("home")}
            className="flex items-center gap-1.5 text-white/40 hover:text-[#16a34a] text-sm transition-colors cursor-pointer"
            style={{ fontWeight: 500 }}
          >
            {footerData.backToTopLabel}
            <ArrowUp size={14} />
          </button>
        </div>
      </div>

      {isAdminMode && (
        <AdminModal
          open={editOpen}
          title="Edit Footer Section"
          subtitle="Updates src/data/footer.json"
          onClose={() => setEditOpen(false)}
          onSave={() => {
            updateSection("footer", draft);
            setEditOpen(false);
          }}
        >
          <FooterEditor value={draft} onChange={setDraft} />
        </AdminModal>
      )}
    </footer>
  );
}
