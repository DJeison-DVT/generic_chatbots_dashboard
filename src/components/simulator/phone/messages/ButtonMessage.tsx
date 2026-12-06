import type { ButtonMessage as ButtonMessageType } from '../../types/messages';
import type { UserAction } from '../../types/simulator';
import { Check, CheckCheck } from 'lucide-react';

interface ButtonMessageProps {
  message: ButtonMessageType;
  onUserAction: (action: UserAction) => void;
}

export default function ButtonMessageBubble({ message, onUserAction }: ButtonMessageProps) {
  const isOutgoing = message.direction === 'outgoing';

  return (
    <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} mb-1 px-2`}>
      <div className="max-w-[75%]">
        {/* Message body bubble */}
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

        {/* CTA Buttons */}
        <div className="flex flex-col gap-[1px] mt-[2px]">
          {message.buttons.map((btn) => (
            <button
              key={btn.id}
              onClick={() =>
                onUserAction({
                  type: 'button_reply',
                  messageId: message.id,
                  buttonId: btn.id,
                  label: btn.label,
                })
              }
              className="w-full bg-white rounded-lg py-2 text-[14px] text-[#00A884] font-medium shadow-sm hover:bg-gray-50 transition-all duration-150 border border-transparent active:scale-[0.97] active:bg-gray-100"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
