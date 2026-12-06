import type { MenuMessage as MenuMessageType } from '../../types/messages';
import type { UserAction } from '../../types/simulator';
import { Check, CheckCheck } from 'lucide-react';

interface MenuMessageProps {
  message: MenuMessageType;
  onUserAction: (action: UserAction) => void;
}

export default function MenuMessageBubble({ message, onUserAction }: MenuMessageProps) {
  const isOutgoing = message.direction === 'outgoing';

  return (
    <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} mb-1 px-2`}>
      <div
        className={`relative max-w-[75%] rounded-lg px-2 pt-1.5 pb-1 ${
          isOutgoing
            ? 'bg-[#DCF8C6] rounded-tr-none'
            : 'bg-white rounded-tl-none'
        } shadow-sm`}
      >
        <p className="text-[14.2px] text-[#111B21] leading-[19px] break-words whitespace-pre-wrap mb-1">
          {message.body}
        </p>

        <div className="space-y-0.5">
          {message.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() =>
                onUserAction({
                  type: 'menu_select',
                  messageId: message.id,
                  optionId: opt.id,
                  label: opt.label,
                })
              }
              className="block w-full text-left hover:bg-black/5 rounded px-1 py-0.5 transition-all duration-150 active:scale-[0.98] active:bg-black/10"
            >
              <span className="text-[14.2px] text-[#111B21]">
                <span className="font-bold">{opt.number}.</span> {opt.label}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5 justify-end mt-1">
          <span className="text-[11px] text-[#667781]">{message.timestamp}</span>
          {isOutgoing && message.readStatus && (
            message.readStatus === 'sent' ? (
              <Check className="w-4 h-4 text-[#667781]" />
            ) : (
              <CheckCheck className={`w-4 h-4 ${message.readStatus === 'read' ? 'text-[#53BDEB]' : 'text-[#667781]'}`} />
            )
          )}
        </div>
      </div>
    </div>
  );
}
