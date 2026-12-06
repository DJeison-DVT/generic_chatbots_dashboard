import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { SimulatorState } from '../types/simulator';

interface MessageInspectorProps {
  state: SimulatorState;
}

export default function MessageInspector({ state }: MessageInspectorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-1 px-4 py-2 text-[13px] font-semibold text-gray-700 uppercase tracking-wide hover:bg-gray-50 transition-colors"
      >
        {isExpanded ? (
          <ChevronDown className="w-3.5 h-3.5" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5" />
        )}
        Debug
      </button>

      {isExpanded && (
        <div className="flex-1 overflow-y-auto px-4 pb-3 space-y-3">
          {/* Current state */}
          <div>
            <label className="block text-[11px] text-gray-400 uppercase tracking-wider mb-1">
              Nodo Actual
            </label>
            <code className="block text-[12px] text-gray-800 bg-gray-50 rounded px-2 py-1 font-mono">
              {state.currentNodeId ?? '(none)'}
            </code>
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase tracking-wider mb-1">
              Estado
            </label>
            <div className="flex items-center gap-2">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  state.isComplete
                    ? 'bg-green-500'
                    : state.isWaitingForInput
                      ? 'bg-yellow-500'
                      : 'bg-blue-500'
                }`}
              />
              <span className="text-[12px] text-gray-700">
                {state.isComplete
                  ? 'Completado'
                  : state.isWaitingForInput
                    ? 'Esperando entrada'
                    : state.isTyping
                      ? 'Escribiendo...'
                      : 'Procesando'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase tracking-wider mb-1">
              Mensajes ({state.messages.length})
            </label>
            <div className="text-[12px] text-gray-700">
              {state.messages.length === 0 ? (
                <span className="text-gray-400">Sin mensajes aun</span>
              ) : (
                <span>
                  {state.messages.filter((m) => m.type !== 'system').length} mensajes de chat,{' '}
                  {state.messages.filter((m) => m.type === 'system').length} de sistema
                </span>
              )}
            </div>
          </div>

          {/* Node history */}
          <div>
            <label className="block text-[11px] text-gray-400 uppercase tracking-wider mb-1">
              Historial de Nodos
            </label>
            <div className="space-y-0.5 max-h-[200px] overflow-y-auto">
              {state.history.map((nodeId, i) => (
                <div
                  key={`${nodeId}-${i}`}
                  className="text-[11px] font-mono text-gray-600 flex items-center gap-1"
                >
                  <span className="text-gray-400 w-4 text-right">{i + 1}.</span>
                  <span className={i === state.history.length - 1 ? 'text-[#00A884] font-bold' : ''}>
                    {nodeId}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
