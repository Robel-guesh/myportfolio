import { useRef } from "react";
import { Plus, Pencil, Upload, Download, RotateCcw, ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { usePortfolioData } from "../../context/PortfolioContext";
import type { SectionKey } from "../../types/portfolio";

interface SectionAdminBarProps {
  sectionKey: SectionKey;
  title: string;
  onEditSection?: () => void;
  onAddNew?: () => void;
  addNewLabel?: string;
}

export function SectionAdminBar({
  sectionKey,
  title,
  onEditSection,
  onAddNew,
  addNewLabel = "Add New",
}: SectionAdminBarProps) {
  const { data, updateSection, resetSection, isModified, isAdminMode } = usePortfolioData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isAdminMode) return null;

  const fileName = `${sectionKey}.json`;
  const modified = isModified(sectionKey);

  const handleDownloadJson = () => {
    const jsonString = JSON.stringify(data[sectionKey], null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        updateSection(sectionKey, parsed);
      } catch {
        alert("Invalid JSON file. Please check the format.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="sticky top-16 z-30 mb-6">
      <div className="bg-white/95 backdrop-blur-md border border-green-200 rounded-2xl shadow-md px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a] flex-shrink-0" />
            <span className="text-xs sm:text-sm text-[#0d2137] truncate" style={{ fontWeight: 700 }}>
              {title}
            </span>
            {modified && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-[#16a34a]" style={{ fontWeight: 600 }}>
                Edited
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-[#6b7280] hidden md:inline">{fileName}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {onAddNew && (
            <button
              type="button"
              onClick={onAddNew}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs shadow-xs cursor-pointer"
              style={{ fontWeight: 600 }}
            >
              <Plus size={14} />
              {addNewLabel}
            </button>
          )}
          {onEditSection && (
            <button
              type="button"
              onClick={onEditSection}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0d2137] hover:bg-[#16a34a] text-white text-xs cursor-pointer"
              style={{ fontWeight: 600 }}
            >
              <Pencil size={13} />
              Edit Section
            </button>
          )}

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
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs text-[#0d2137] cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Upload size={13} />
            <span className="hidden xs:inline sm:inline">Import JSON</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs text-[#0d2137] cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <Download size={13} />
            <span className="hidden sm:inline">Download {fileName}</span>
            <span className="sm:hidden">JSON</span>
          </button>
          <button
            type="button"
            onClick={() => resetSection(sectionKey)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs text-[#4a5568] cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Reset Default</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function InlineCardControls({
  index,
  total,
  onEdit,
  onDelete,
  onSwap,
}: {
  index: number;
  total: number;
  onEdit: () => void;
  onDelete: () => void;
  onSwap: (targetIndex: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 bg-gray-50 border-b border-gray-200">
      <div className="flex items-center gap-1">
        <span className="text-[11px] font-mono text-[#6b7280] mr-1">#{index + 1}</span>
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onSwap(index - 1)}
          title="Swap with previous"
          className="p-1.5 rounded-lg border border-gray-200 bg-white text-[#4a5568] hover:text-[#0d2137] disabled:opacity-35 cursor-pointer"
        >
          <ArrowLeft size={13} />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => onSwap(index + 1)}
          title="Swap with next"
          className="p-1.5 rounded-lg border border-gray-200 bg-white text-[#4a5568] hover:text-[#0d2137] disabled:opacity-35 cursor-pointer"
        >
          <ArrowRight size={13} />
        </button>
        {total > 2 && (
          <select
            aria-label={`Swap item #${index + 1}`}
            value={index}
            onChange={(e) => {
              const target = Number(e.target.value);
              if (!Number.isNaN(target) && target !== index) onSwap(target);
            }}
            className="px-1.5 py-1 rounded-lg border border-gray-200 bg-white text-[11px] text-[#4a5568] cursor-pointer"
          >
            {Array.from({ length: total }, (_, i) => (
              <option key={i} value={i}>
                {i === index ? "Pos" : `→ #${i + 1}`}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0d2137] hover:bg-[#16a34a] text-white text-xs cursor-pointer"
          style={{ fontWeight: 600 }}
        >
          <Pencil size={12} />
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs cursor-pointer"
          style={{ fontWeight: 600 }}
        >
          <Trash2 size={12} />
          Delete
        </button>
      </div>
    </div>
  );
}
