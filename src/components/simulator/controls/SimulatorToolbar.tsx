import { RotateCcw, CheckCircle } from 'lucide-react';

interface SimulatorToolbarProps {
  onReset: () => void;
  isComplete: boolean;
}

export default function SimulatorToolbar({
  onReset,
  isComplete,
}: SimulatorToolbarProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200">
      <button
        onClick={onReset}
        className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
        title="Reiniciar flujo"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reiniciar
      </button>

      {isComplete && (
        <div className="flex items-center gap-1 ml-auto text-[12px] text-green-600 font-medium">
          <CheckCircle className="w-3.5 h-3.5" />
          Flujo completado
        </div>
      )}
    </div>
  );
}
