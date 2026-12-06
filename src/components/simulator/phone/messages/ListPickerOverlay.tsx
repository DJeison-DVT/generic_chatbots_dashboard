import { useState } from 'react';
import { X, Check } from 'lucide-react';
import type { ListSection } from '../../types/messages';

interface ListPickerOverlayProps {
  sections: ListSection[];
  buttonText: string;
  onSelect: (rowId: string, label: string) => void;
  onClose: () => void;
}

export default function ListPickerOverlay({
  sections,
  buttonText,
  onSelect,
  onClose,
}: ListPickerOverlayProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="absolute inset-0 z-30 bg-white flex flex-col animate-in slide-in-from-bottom-full duration-300 ease-out">
      {/* Header */}
      <div className="flex items-center gap-4 px-4 py-3 bg-[#075E54] text-white">
        <button onClick={onClose} className="active:scale-90 transition-transform duration-100">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-[17px] font-normal flex-1">{buttonText}</h3>
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-y-auto">
        {sections.map((section, si) => (
          <div
            key={section.title}
            className="animate-in fade-in slide-in-from-bottom-1 duration-200 fill-mode-both"
            style={{ animationDelay: `${si * 60 + 100}ms` }}
          >
            <div className="px-4 py-2 bg-[#F0F2F5]">
              <span className="text-[14px] text-[#00A884] font-medium">
                {section.title}
              </span>
            </div>
            {section.rows.map((row, ri) => (
              <button
                key={row.id}
                onClick={() => setSelectedId(row.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 border-b border-[#E9EDEF] text-left transition-all duration-150 active:scale-[0.98] ${
                  selectedId === row.id ? 'bg-[#F0FAF8]' : 'hover:bg-[#F5F6F6]'
                } animate-in fade-in duration-200 fill-mode-both`}
                style={{ animationDelay: `${si * 60 + ri * 40 + 150}ms` }}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[16px] text-[#111B21] truncate">{row.title}</p>
                  {row.description && (
                    <p className="text-[13px] text-[#667781] truncate">{row.description}</p>
                  )}
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                    selectedId === row.id
                      ? 'border-[#00A884] bg-[#00A884] scale-110'
                      : 'border-[#8696A0] scale-100'
                  }`}
                >
                  {selectedId === row.id && (
                    <Check className="w-3 h-3 text-white animate-in zoom-in duration-150" />
                  )}
                </div>
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Submit button */}
      <div
        className={`border-t border-[#E9EDEF] transition-all duration-300 ease-out overflow-hidden ${
          selectedId ? 'max-h-24 p-4 opacity-100' : 'max-h-0 p-0 opacity-0'
        }`}
      >
        <button
          onClick={() => {
            const row = sections
              .flatMap((s) => s.rows)
              .find((r) => r.id === selectedId);
            if (row) onSelect(row.id, row.title);
          }}
          className="w-full py-3 bg-[#00A884] text-white rounded-full text-[16px] font-medium hover:bg-[#06CF9C] transition-all duration-150 active:scale-[0.97]"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
