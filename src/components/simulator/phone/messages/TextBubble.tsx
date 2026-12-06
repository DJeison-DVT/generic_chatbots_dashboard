import type { TextMessage } from '../../types/messages';
import { Check, CheckCheck } from 'lucide-react';

interface TextBubbleProps {
  message: TextMessage;
}

export default function TextBubble({ message }: TextBubbleProps) {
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
        {/* Bubble tail */}
        <div
          className={`absolute top-0 w-3 h-3 overflow-hidden ${
            isOutgoing ? '-right-2' : '-left-2'
          }`}
        >
          <div
            className={`w-4 h-4 transform rotate-45 ${
              isOutgoing ? 'bg-[#DCF8C6] -translate-x-2' : 'bg-white translate-x-1'
            }`}
          />
        </div>

        <p className="text-[14.2px] text-[#111B21] leading-[19px] break-words whitespace-pre-wrap">
          {message.body}
          {/* Invisible spacer for timestamp */}
          <span className="inline-block w-[70px]" />
        </p>

        {/* Timestamp + read receipt */}
        <div className="flex items-center gap-0.5 justify-end -mt-4 float-right relative z-10">
          <span className="text-[11px] text-[#667781] leading-none">{message.timestamp}</span>
          {isOutgoing && message.readStatus && (
            <ReadReceipt status={message.readStatus} />
          )}
        </div>
      </div>
    </div>
  );
}

function ReadReceipt({ status }: { status: 'sent' | 'delivered' | 'read' }) {
  if (status === 'sent') {
    return <Check className="w-4 h-4 text-[#667781]" />;
  }
  return (
    <CheckCheck
      className={`w-4 h-4 ${status === 'read' ? 'text-[#53BDEB]' : 'text-[#667781]'}`}
    />
  );
}
