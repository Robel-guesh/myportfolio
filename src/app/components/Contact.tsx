import { useState } from "react";
import { Mail } from "lucide-react";
import { usePortfolioData } from "../context/PortfolioContext";
import { getIconComponent } from "../utils/iconMap";
import { SectionAdminBar, InlineCardControls } from "./admin/SectionAdminBar";
import { AdminModal } from "./admin/AdminModal";
import { ContactEditor } from "./admin/SectionEditors";
import { ColorPickerField, IconSelectField, TextField, swapArrayItems } from "./admin/AdminControls";
import type { ContactData, ContactItem } from "../types/portfolio";

export function Contact() {
  const { data, updateSection, isAdminMode } = usePortfolioData();
  const contactData = data.contact;

  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [sectionDraft, setSectionDraft] = useState<ContactData>(contactData);

  const [itemDraft, setItemDraft] = useState<ContactItem | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);

  const openAddItem = () => {
    setIsNewItem(true);
    setEditingIndex(0);
    setItemDraft({
      icon: "Mail",
      label: "",
      value: "",
      href: "https://",
      color: "#16a34a",
      bg: "#f0fdf4",
      border: "#bbf7d0",
    });
  };

  const openEditItem = (idx: number) => {
    setIsNewItem(false);
    setEditingIndex(idx);
    setItemDraft({ ...contactData.contactItems[idx] });
  };

  const saveItem = () => {
    if (!itemDraft) return;
    if (isNewItem) {
      updateSection("contact", {
        ...contactData,
        contactItems: [itemDraft, ...contactData.contactItems],
      });
    } else if (editingIndex !== null) {
      const next = [...contactData.contactItems];
      next[editingIndex] = itemDraft;
      updateSection("contact", { ...contactData, contactItems: next });
    }
    setItemDraft(null);
    setEditingIndex(null);
  };

  const deleteItem = (idx: number) => {
    updateSection("contact", {
      ...contactData,
      contactItems: contactData.contactItems.filter((_, i) => i !== idx),
    });
  };

  const swapItem = (idx: number, targetIdx: number) => {
    updateSection("contact", {
      ...contactData,
      contactItems: swapArrayItems(contactData.contactItems, idx, targetIdx),
    });
  };

  return (
    <section id="contact" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionAdminBar
          sectionKey="contact"
          title="Contact Section"
          addNewLabel="Add Contact"
          onAddNew={openAddItem}
          onEditSection={() => {
            setSectionDraft(contactData);
            setSectionModalOpen(true);
          }}
        />

        {/* Section Header */}
        <div className="text-center mb-14">
          <span className="inline-block text-[#16a34a] text-sm mb-2 tracking-widest uppercase" style={{ fontWeight: 600 }}>
            {contactData.eyebrow}
          </span>
          <h2 className="text-[#0d2137]" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 800 }}>
            {contactData.heading}
          </h2>
          <p className="mt-3 text-[#6b7280] max-w-xl mx-auto text-sm">
            {contactData.subheading}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Contact Cards */}
          <div className="flex flex-col gap-5">
            <div className="grid sm:grid-cols-2 gap-4">
              {contactData.contactItems.map((item, idx) => {
                const Icon = getIconComponent(item.icon, Mail);
                return (
                  <div
                    key={`${item.label}-${idx}`}
                    className="bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
                    style={{ borderColor: item.border }}
                  >
                    {isAdminMode && (
                      <InlineCardControls
                        index={idx}
                        total={contactData.contactItems.length}
                        onEdit={() => openEditItem(idx)}
                        onDelete={() => deleteItem(idx)}
                        onSwap={(t) => swapItem(idx, t)}
                      />
                    )}
                    <a
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="flex items-start gap-4 p-5 group flex-1"
                    >
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: item.bg }}
                      >
                        <Icon size={18} style={{ color: item.color }} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[#9ca3af] text-xs mb-0.5" style={{ fontWeight: 500 }}>
                          {item.label}
                        </p>
                        <p
                          className="text-sm break-all group-hover:underline"
                          style={{ color: item.color, fontWeight: 600 }}
                        >
                          {item.value}
                        </p>
                      </div>
                    </a>
                  </div>
                );
              })}
            </div>

            {/* CTA Banner */}
            <div
              className="rounded-3xl border-2 p-6 text-white"
              style={{
                backgroundColor: contactData.ctaBanner.bg,
                borderColor: contactData.ctaBanner.borderColor,
              }}
            >
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, lineHeight: 1.3, color: contactData.ctaBanner.textColor }}>
                {contactData.ctaBanner.title}
              </h3>
              <p className="text-sm mt-2 mb-5" style={{ color: contactData.ctaBanner.textColor }}>
                {contactData.ctaBanner.description}
              </p>
              <a
                href={contactData.ctaBanner.buttonHref}
                className="inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-xl text-sm transition-opacity hover:opacity-90"
                style={{ fontWeight: 600, backgroundColor: contactData.ctaBanner.buttonBg }}
              >
                <Mail size={15} />
                {contactData.ctaBanner.buttonLabel}
              </a>
            </div>
          </div>

          {/* Google Map */}
          <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm h-[420px] lg:h-auto">
            <iframe
              src={contactData.mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "420px" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={contactData.mapTitle}
            />
          </div>
        </div>
      </div>

      {isAdminMode && itemDraft && (
        <AdminModal
          open={Boolean(itemDraft)}
          title={isNewItem ? "Add Contact Card" : `Edit "${itemDraft.label || "Contact"}"`}
          subtitle="Updates src/data/contact.json"
          onClose={() => setItemDraft(null)}
          onSave={saveItem}
          saveLabel={isNewItem ? "Create Contact" : "Save Contact"}
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <IconSelectField
              label="Icon"
              value={itemDraft.icon}
              onChange={(v) => setItemDraft({ ...itemDraft, icon: v })}
            />
            <TextField
              label="Label"
              value={itemDraft.label}
              placeholder="e.g. Telegram"
              onChange={(v) => setItemDraft({ ...itemDraft, label: v })}
            />
            <TextField
              label="Display Value"
              value={itemDraft.value}
              placeholder="e.g. @robelguesh"
              onChange={(v) => setItemDraft({ ...itemDraft, value: v })}
            />
            <TextField
              label="Link (href)"
              value={itemDraft.href}
              placeholder="https://..."
              onChange={(v) => setItemDraft({ ...itemDraft, href: v })}
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <ColorPickerField
              label="Accent Color"
              value={itemDraft.color}
              onChange={(v) => setItemDraft({ ...itemDraft, color: v })}
            />
            <ColorPickerField
              label="Background Color"
              value={itemDraft.bg}
              onChange={(v) => setItemDraft({ ...itemDraft, bg: v })}
            />
            <ColorPickerField
              label="Border Color"
              value={itemDraft.border}
              onChange={(v) => setItemDraft({ ...itemDraft, border: v })}
            />
          </div>
        </AdminModal>
      )}

      {isAdminMode && (
        <AdminModal
          open={sectionModalOpen}
          title="Edit Contact Section"
          subtitle="Updates src/data/contact.json"
          onClose={() => setSectionModalOpen(false)}
          onSave={() => {
            updateSection("contact", sectionDraft);
            setSectionModalOpen(false);
          }}
        >
          <ContactEditor value={sectionDraft} onChange={setSectionDraft} />
        </AdminModal>
      )}
    </section>
  );
}
