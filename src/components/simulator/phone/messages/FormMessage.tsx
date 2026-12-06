import type { FormMessage as FormMessageType } from '../../types/messages';
import type { OverlayState } from '../WhatsAppChat';
import { Check, CheckCheck } from 'lucide-react';

interface FormMessageProps {
  message: FormMessageType;
  onOpenOverlay: (overlay: OverlayState) => void;
}

export default function FormMessageBubble({ message, onOpenOverlay }: FormMessageProps) {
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

        <button
          onClick={() =>
            onOpenOverlay({
              type: 'form',
              messageId: message.id,
              screens: message.screens,
            })
          }
          className="w-full bg-white rounded-lg py-2 mt-[2px] text-[14px] text-[#00A884] font-medium shadow-sm hover:bg-gray-50 transition-all duration-150 active:scale-[0.97] active:bg-gray-100"
        >
          {message.buttonText}
        </button>
      </div>
    </div>
  );
}
