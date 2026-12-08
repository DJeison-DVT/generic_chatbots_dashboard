import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { SimulatorState } from '../types/simulator';

interface MessageInspectorProps {
  state: SimulatorState;
}

export default function MessageInspector({ state }: MessageInspectorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const statusColor =
    state.connectionStatus === 'connected'
      ? 'bg-green-500'
      : state.connectionStatus === 'connecting'
        ? 'bg-yellow-500'
        : state.connectionStatus === 'error'
          ? 'bg-red-500'
          : 'bg-gray-400';

  const statusLabel =
    state.connectionStatus === 'connected'
      ? 'Conectado'
      : state.connectionStatus === 'connecting'
        ? 'Conectando...'
        : state.connectionStatus === 'error'
          ? 'Error'
          : 'Desconectado';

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
          {/* Connection status */}
          <div>
            <label className="block text-[11px] text-gray-400 uppercase tracking-wider mb-1">
              Conexion
            </label>
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2 h-2 rounded-full ${statusColor}`} />
              <span className="text-[12px] text-gray-700">{statusLabel}</span>
            </div>
          </div>

          {/* Error */}
          {state.error && (
            <div>
              <label className="block text-[11px] text-gray-400 uppercase tracking-wider mb-1">
                Error
              </label>
              <code className="block text-[12px] text-red-600 bg-red-50 rounded px-2 py-1 font-mono">
                {state.error}
              </code>
            </div>
          )}

          {/* State */}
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

          {/* Message count */}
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

          {/* Last payload */}
          {state.lastPayload && (
            <div>
              <label className="block text-[11px] text-gray-400 uppercase tracking-wider mb-1">
                Ultimo payload
              </label>
              <pre className="text-[10px] text-gray-600 bg-gray-50 rounded px-2 py-1 font-mono whitespace-pre-wrap break-all max-h-40 overflow-y-auto">
                {JSON.stringify(state.lastPayload, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
