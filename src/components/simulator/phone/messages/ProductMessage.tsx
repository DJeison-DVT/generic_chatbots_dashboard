import type { ProductMessage as ProductMessageType } from '../../types/messages';
import { Check, CheckCheck } from 'lucide-react';

interface ProductMessageProps {
  message: ProductMessageType;
}

export default function ProductMessageBubble({ message }: ProductMessageProps) {
  const isOutgoing = message.direction === 'outgoing';

  return (
    <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} mb-1 px-2`}>
      <div
        className={`relative max-w-[75%] rounded-lg overflow-hidden ${
          isOutgoing ? 'bg-[#DCF8C6]' : 'bg-white'
        } shadow-sm`}
      >
        <img
          src={message.imageUrl}
          alt={message.productName}
          className="w-full h-[160px] object-cover"
        />

        <div className="px-2 py-1.5">
          <p className="text-[15px] text-[#111B21] font-medium leading-tight">
            {message.productName}
          </p>
          <p className="text-[15px] text-[#00A884] font-bold mt-0.5">
            {message.price}
          </p>
          {message.description && (
            <p className="text-[13px] text-[#667781] mt-0.5 line-clamp-2">
              {message.description}
            </p>
          )}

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
    </div>
  );
}
