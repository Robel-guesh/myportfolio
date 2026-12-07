import { useState, useRef } from "react";
import { ArrowUp, ArrowDown, Trash2, Plus, ArrowLeft, ArrowRight, Upload, Image as ImageIcon } from "lucide-react";
import { AVAILABLE_ICONS, getIconComponent } from "../../utils/iconMap";

export function swapArrayItems<T>(items: T[], indexA: number, indexB: number): T[] {
  if (indexA < 0 || indexB < 0 || indexA >= items.length || indexB >= items.length) {
    return items;
  }
  const copy = [...items];
  const temp = copy[indexA];
  copy[indexA] = copy[indexB];
  copy[indexB] = temp;
  return copy;
}

const PRESET_COLORS = [
  "#16a34a",
  "#0d2137",
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#ef4444",
  "#f97316",
  "#9900cc",
  "#f0fdf4",
  "#eff6ff",
  "#fff7ed",
  "#ffffff",
];

function toHexForPicker(value: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value;
  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    return "#" + value[1] + value[1] + value[2] + value[2] + value[3] + value[3];
  }
  return "#16a34a";
}

export function ColorPickerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={toHexForPicker(value)}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-0.5 bg-white flex-shrink-0"
          title={`Pick ${label}`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#16a34a"
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono text-[#0d2137] focus:outline-none focus:border-[#16a34a]"
        />
      </div>
      <div className="flex flex-wrap gap-1.5 mt-1.5">
        {PRESET_COLORS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            title={preset}
            className={`w-4 h-4 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
              value.toLowerCase() === preset.toLowerCase() ? "ring-2 ring-[#0d2137] ring-offset-1" : "border-gray-300"
            }`}
            style={{ backgroundColor: preset }}
          />
        ))}
      </div>
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-[#0d2137] focus:outline-none focus:border-[#16a34a] focus:ring-2 focus:ring-green-100 transition bg-white"
      />
    </div>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-[#0d2137] focus:outline-none focus:border-[#16a34a] focus:ring-2 focus:ring-green-100 transition bg-white"
      />
    </div>
  );
}

export function IconSelectField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  const PreviewIcon = getIconComponent(value);
  return (
    <div>
      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center flex-shrink-0">
          <PreviewIcon size={18} className="text-[#0d2137]" />
        </div>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm text-[#0d2137] bg-white focus:outline-none focus:border-[#16a34a]"
        >
          {AVAILABLE_ICONS.map((iconName) => (
            <option key={iconName} value={iconName}>
              {iconName}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function ArrayItemActions({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onSwapTo,
  onDelete,
}: {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onSwapTo?: (targetIndex: number) => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {onSwapTo && total > 2 && (
        <select
          aria-label={`Swap item #${index + 1} with another position`}
          title="Swap position with..."
          value={index}
          onChange={(e) => {
            const target = Number(e.target.value);
            if (!Number.isNaN(target) && target !== index) {
              onSwapTo(target);
            }
          }}
          className="px-2 py-1 rounded-lg border border-gray-200 bg-white text-xs text-[#4a5568] hover:border-[#0d2137] focus:outline-none cursor-pointer"
        >
          {Array.from({ length: total }, (_, i) => (
            <option key={i} value={i}>
              {i === index ? `#${i + 1}` : `Swap → #${i + 1}`}
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        disabled={index === 0}
        onClick={onMoveUp}
        title="Move up (swap with previous)"
        className="p-1.5 rounded-lg border border-gray-200 bg-white text-[#4a5568] hover:text-[#0d2137] hover:bg-gray-50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
      >
        <ArrowUp size={14} />
      </button>
      <button
        type="button"
        disabled={index === total - 1}
        onClick={onMoveDown}
        title="Move down (swap with next)"
        className="p-1.5 rounded-lg border border-gray-200 bg-white text-[#4a5568] hover:text-[#0d2137] hover:bg-gray-50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
      >
        <ArrowDown size={14} />
      </button>
      <button
        type="button"
        onClick={onDelete}
        title="Delete item"
        className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export function TagListEditor({
  label,
  items,
  onChange,
  placeholder = "Add new item...",
}: {
  label: string;
  items: string[];
  onChange: (newItems: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([trimmed, ...items]);
    setDraft("");
  };

  return (
    <div>
      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
        {label}
      </label>
      <div className="flex gap-2 mb-2.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-[#0d2137] bg-white focus:outline-none focus:border-[#16a34a]"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0d2137] hover:bg-[#16a34a] text-white text-xs transition-colors cursor-pointer"
          style={{ fontWeight: 600 }}
        >
          <Plus size={13} />
          Add
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#9ca3af] w-5 text-right font-mono">#{idx + 1}</span>
            <input
              type="text"
              value={item}
              onChange={(e) => {
                const updated = [...items];
                updated[idx] = e.target.value;
                onChange(updated);
              }}
              className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-[#0d2137] bg-white focus:outline-none focus:border-[#16a34a]"
            />
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => onChange(swapArrayItems(items, idx, idx - 1))}
              title="Swap with previous"
              className="p-1.5 rounded-lg border border-gray-200 bg-white text-[#4a5568] hover:bg-gray-50 disabled:opacity-35 cursor-pointer"
            >
              <ArrowLeft size={12} />
            </button>
            <button
              type="button"
              disabled={idx === items.length - 1}
              onClick={() => onChange(swapArrayItems(items, idx, idx + 1))}
              title="Swap with next"
              className="p-1.5 rounded-lg border border-gray-200 bg-white text-[#4a5568] hover:bg-gray-50 disabled:opacity-35 cursor-pointer"
            >
              <ArrowRight size={12} />
            </button>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              title="Remove"
              className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  placeholder = "https://... or /image.png",
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus("");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const resultStr = String(reader.result || "");
        const base64 = resultStr.includes(",") ? resultStr.split(",")[1] : resultStr;
        const res = await fetch("/__admin/upload-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName: file.name, base64 }),
        });

        if (res.ok) {
          const json = await res.json();
          if (json.ok && json.url) {
            onChange(json.url);
            setStatus(`Saved to public${json.url}`);
            setUploading(false);
            return;
          }
        }
        onChange(resultStr);
        setStatus("Saved to browser storage.");
      } catch {
        setStatus("Upload failed.");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div>
      <label className="block text-xs text-[#4a5568] mb-1.5" style={{ fontWeight: 600 }}>
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="w-16 h-16 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <ImageIcon size={20} className="text-gray-300" />
          )}
        </div>
        <div className="flex-1 w-full flex flex-col gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-[#0d2137] bg-white focus:outline-none focus:border-[#16a34a]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d2137] hover:bg-[#16a34a] text-white text-xs transition-colors cursor-pointer disabled:opacity-50"
              style={{ fontWeight: 600 }}
            >
              <Upload size={13} />
              {uploading ? "Uploading..." : "Upload Photo"}
            </button>
            {status && (
              <span className="text-xs text-[#16a34a]" style={{ fontWeight: 500 }}>
                {status}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
