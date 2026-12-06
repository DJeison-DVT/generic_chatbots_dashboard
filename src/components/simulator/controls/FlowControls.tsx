import type { ControlPanelState } from '../types/simulator';

interface FlowControlsProps {
  controlState: ControlPanelState;
  onControlChange: (key: string, value: string | boolean) => void;
}

export default function FlowControls({
  controlState,
  onControlChange,
}: FlowControlsProps) {
  return (
    <div className="px-4 py-3 border-b border-gray-200 space-y-3">
      <h3 className="text-[13px] font-semibold text-gray-700 uppercase tracking-wide">
        Variables del Flujo
      </h3>

      {/* Prize Type */}
      <div>
        <label className="block text-[12px] text-gray-500 mb-1">Tipo de Premio</label>
        <select
          value={controlState.prizeType}
          onChange={(e) => onControlChange('prizeType', e.target.value)}
          className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-[13px] text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#00A884] focus:border-[#00A884]"
        >
          <option value="">Auto (del flujo)</option>
          <option value="prize_electronics">Electronica</option>
          <option value="prize_giftcard">Tarjeta de Regalo</option>
          <option value="prize_merch">Merchandising</option>
          <option value="prize_streaming">Streaming</option>
          <option value="prize_credits">Creditos de App</option>
        </select>
      </div>

      {/* Photo Legibility */}
      <div className="flex items-center justify-between">
        <label className="text-[12px] text-gray-500">Legibilidad de Foto</label>
        <button
          onClick={() => onControlChange('photoLegibility', !controlState.photoLegibility)}
          className={`relative w-10 h-5 rounded-full transition-colors ${
            controlState.photoLegibility ? 'bg-[#00A884]' : 'bg-gray-300'
          }`}
        >
          <div
            className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
              controlState.photoLegibility ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

    </div>
  );
}
