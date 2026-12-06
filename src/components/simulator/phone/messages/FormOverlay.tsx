import { useState, useCallback, useEffect, useRef } from 'react';
import { X, ChevronLeft, Zap } from 'lucide-react';
import type { FormScreen, FormField } from '../../types/messages';

const QUICK_FILL_VALUES: Record<string, string> = {
  full_name: 'Juan Perez',
  email: 'juan.perez@ejemplo.com',
  phone: '+52 555-123-4567',
  address: 'Calle Principal 123',
  city: 'Ciudad de Mexico',
  zip: '06600',
};

function getQuickFillValue(field: FormField): string {
  if (QUICK_FILL_VALUES[field.id]) return QUICK_FILL_VALUES[field.id];
  if (field.type === 'select' && field.options?.length) return field.options[0].value;
  if (field.type === 'number') return '1';
  if (field.type === 'date') return new Date().toISOString().split('T')[0];
  return `Prueba ${field.label}`;
}

interface FormOverlayProps {
  screens: FormScreen[];
  onSubmit: (data: Record<string, string>) => void;
  onClose: () => void;
}

export default function FormOverlay({ screens, onSubmit, onClose }: FormOverlayProps) {
  const [currentScreenIdx, setCurrentScreenIdx] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('left');
  const [isAnimating, setIsAnimating] = useState(false);
  const [quickFillFlash, setQuickFillFlash] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const screen = screens[currentScreenIdx];
  const isLast = currentScreenIdx === screens.length - 1;
  const isFirst = currentScreenIdx === 0;

  const updateField = (fieldId: string, value: string) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const navigateScreen = useCallback((direction: 'next' | 'prev') => {
    setSlideDirection(direction === 'next' ? 'left' : 'right');
    setIsAnimating(true);

    setTimeout(() => {
      setCurrentScreenIdx((i) => direction === 'next' ? i + 1 : i - 1);
      setIsAnimating(false);
    }, 150);
  }, []);

  const handleQuickFill = useCallback(() => {
    const filled: Record<string, string> = { ...formData };
    for (const field of screen.fields) {
      filled[field.id] = getQuickFillValue(field);
    }
    setFormData(filled);
    setQuickFillFlash(true);
    setTimeout(() => setQuickFillFlash(false), 600);
  }, [screen, formData]);

  const handleNext = () => {
    if (isLast) {
      onSubmit(formData);
    } else {
      navigateScreen('next');
    }
  };

  const handleBack = () => {
    if (isFirst) {
      onClose();
    } else {
      navigateScreen('prev');
    }
  };

  // Scroll to top when screen changes
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentScreenIdx]);

  return (
    <div className="absolute inset-0 z-30 flex flex-col animate-in slide-in-from-bottom-full duration-300 ease-out">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-white" />

      {/* Header */}
      <div className="relative flex items-center gap-3 px-4 py-3 bg-[#075E54] text-white z-10">
        <button
          onClick={handleBack}
          className="active:scale-90 transition-transform duration-100"
        >
          {isFirst ? <X className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
        <h3 className="text-[17px] font-normal flex-1">{screen.title}</h3>
        <span className="text-[13px] text-green-200">
          {currentScreenIdx + 1}/{screens.length}
        </span>
      </div>

      {/* Progress bar */}
      {screens.length > 1 && (
        <div className="relative h-0.5 bg-[#E9EDEF] z-10">
          <div
            className="absolute inset-y-0 left-0 bg-[#00A884] transition-all duration-300 ease-out"
            style={{ width: `${((currentScreenIdx + 1) / screens.length) * 100}%` }}
          />
        </div>
      )}

      {/* Form fields with screen transition */}
      <div
        ref={contentRef}
        className={`relative flex-1 overflow-y-auto p-4 space-y-4 z-10 transition-all duration-150 ease-out ${
          isAnimating
            ? slideDirection === 'left'
              ? 'opacity-0 translate-x-4'
              : 'opacity-0 -translate-x-4'
            : 'opacity-100 translate-x-0'
        }`}
      >
        {screen.fields.map((field, i) => (
          <div
            key={field.id}
            className="animate-in fade-in slide-in-from-bottom-1 duration-200 fill-mode-both"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <label className="block text-[13px] text-[#667781] mb-1">
              {field.label}
              {field.required && <span className="text-red-500 ml-0.5">*</span>}
            </label>

            {field.type === 'select' ? (
              <select
                value={formData[field.id] ?? ''}
                onChange={(e) => updateField(field.id, e.target.value)}
                className={`w-full border rounded-lg px-3 py-2.5 text-[15px] text-[#111B21] bg-white focus:outline-none focus:border-[#00A884] transition-all duration-200 ${
                  quickFillFlash && formData[field.id]
                    ? 'border-[#00A884] ring-2 ring-[#00A884]/20'
                    : 'border-[#E9EDEF]'
                }`}
              >
                <option value="">Seleccionar...</option>
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                value={formData[field.id] ?? ''}
                onChange={(e) => updateField(field.id, e.target.value)}
                className={`w-full border rounded-lg px-3 py-2.5 text-[15px] text-[#111B21] focus:outline-none focus:border-[#00A884] transition-all duration-200 ${
                  quickFillFlash && formData[field.id]
                    ? 'border-[#00A884] ring-2 ring-[#00A884]/20'
                    : 'border-[#E9EDEF]'
                }`}
                placeholder={`Ingresa ${field.label.toLowerCase()}`}
              />
            )}
          </div>
        ))}

        {/* Quick Fill button */}
        <button
          onClick={handleQuickFill}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium text-[#667781] border border-dashed border-[#8696A0] rounded-lg hover:bg-[#F5F6F6] hover:text-[#111B21] transition-all duration-150 active:scale-[0.98]"
        >
          <Zap className="w-3.5 h-3.5" />
          Llenado Rapido
        </button>
      </div>

      {/* Action button */}
      <div className="relative p-4 border-t border-[#E9EDEF] bg-white z-10">
        <button
          onClick={handleNext}
          className="w-full py-3 bg-[#00A884] text-white rounded-full text-[16px] font-medium hover:bg-[#06CF9C] transition-all duration-150 active:scale-[0.97]"
        >
          {isLast ? 'Enviar' : 'Siguiente'}
        </button>
      </div>
    </div>
  );
}
