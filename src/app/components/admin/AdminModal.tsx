import React, { useEffect } from "react";
import { X } from "lucide-react";

interface AdminModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSave?: () => void;
  saveLabel?: string;
  children: React.ReactNode;
}

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  onSave,
  saveLabel = "Save Changes",
  children,
}: AdminModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full sm:max-w-2xl bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-gray-200 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3 bg-white flex-shrink-0">
          <div className="min-w-0">
            <h3 className="text-[#0d2137] text-base sm:text-lg truncate" style={{ fontWeight: 800 }}>
              {title}
            </h3>
            {subtitle && <p className="text-xs text-[#6b7280] truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl border border-gray-200 text-[#4a5568] hover:text-[#0d2137] hover:bg-gray-50 cursor-pointer flex-shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-4 bg-[#f8fafc]">{children}</div>

        {/* Sticky Modal Footer */}
        {onSave && (
          <div className="px-4 sm:px-6 py-3.5 border-t border-gray-100 bg-white flex items-center justify-end gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs sm:text-sm text-[#4a5568] cursor-pointer"
              style={{ fontWeight: 600 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSave}
              className="px-5 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm shadow-sm cursor-pointer"
              style={{ fontWeight: 600 }}
            >
              {saveLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
