import type { SimulatorState, ControlPanelState } from '../types/simulator';
import SimulatorToolbar from './SimulatorToolbar';
import FlowControls from './FlowControls';
import MessageInspector from './MessageInspector';

interface ControlPanelProps {
  flowName: string;
  state: SimulatorState;
  controlState: ControlPanelState;
  onControlChange: (key: string, value: string | boolean) => void;
  onReset: () => void;
  onStepBack: () => void;
}

export default function ControlPanel({
  flowName,
  state,
  controlState,
  onControlChange,
  onReset,
  onStepBack,
}: ControlPanelProps) {
  return (
    <div className="w-[340px] h-[812px] flex flex-col bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden flex-shrink-0">
      {/* Header */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
        <h2 className="text-[15px] font-semibold text-gray-900">Controles del Simulador</h2>
        <p className="text-[12px] text-gray-500 mt-0.5">Flujo: {flowName}</p>
      </div>

      {/* Toolbar */}
      <SimulatorToolbar
        onReset={onReset}
        onStepBack={onStepBack}
        isComplete={state.isComplete}
        canStepBack={state.history.length > 1}
      />

      {/* Flow Controls */}
      <FlowControls
        controlState={controlState}
        onControlChange={onControlChange}
      />

      {/* Debug */}
      <MessageInspector state={state} />
    </div>
  );
}
