import type { ListMessage as ListMessageType } from '../../types/messages';
import type { OverlayState } from '../WhatsAppChat';
import { Check, CheckCheck } from 'lucide-react';

interface ListMessageProps {
  message: ListMessageType;
  onOpenOverlay: (overlay: OverlayState) => void;
}

export default function ListMessageBubble({ message, onOpenOverlay }: ListMessageProps) {
  const isOutgoing = message.direction === 'outgoing';

  return (
    <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} mb-1 px-2`}>
      <div className="max-w-[75%]">
        <div
          className={`relative rounded-lg px-2 pt-1.5 pb-1 ${
            isOutgoing
              ? 'bg-[#DCF8C6] rounded-tr-none'
              : 'bg-white rounded-tl-none'
          } shadow-sm`}
        >
          <p className="text-[14.2px] text-[#111B21] leading-[19px] break-words whitespace-pre-wrap">
            {message.body}
            <span className="inline-block w-[70px]" />
          </p>

          {message.footer && (
            <p className="text-[12px] text-[#667781] mt-0.5">{message.footer}</p>
          )}

          <div className="flex items-center gap-0.5 justify-end -mt-4 float-right relative z-10">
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

        {/* List menu button */}
        <button
          onClick={() =>
            onOpenOverlay({
              type: 'list',
              messageId: message.id,
              sections: message.sections,
              buttonText: message.buttonText,
            })
          }
          className="w-full bg-white rounded-lg py-2 mt-[2px] text-[14px] text-[#00A884] font-medium shadow-sm hover:bg-gray-50 transition-all duration-150 active:scale-[0.97] active:bg-gray-100 flex items-center justify-center gap-1"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 4h18v2H3V4zm0 7h18v2H3v-2zm0 7h18v2H3v-2z" />
          </svg>
          {message.buttonText}
        </button>
      </div>
    </div>
  );
}
