import type { ImageMessage } from '../../types/messages';
import { Check, CheckCheck } from 'lucide-react';

const VIDEO_EXTENSIONS = /\.(mp4|webm|ogg|mov)(\?|$)/i;

function isVideoUrl(url: string): boolean {
  return VIDEO_EXTENSIONS.test(url);
}

interface ImageBubbleProps {
  message: ImageMessage;
}

export default function ImageBubble({ message }: ImageBubbleProps) {
  const isOutgoing = message.direction === 'outgoing';
  const isVideo = isVideoUrl(message.imageUrl);

  return (
    <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} mb-1 px-2`}>
      <div
        className={`relative max-w-[75%] rounded-lg overflow-hidden ${
          isOutgoing ? 'bg-[#DCF8C6]' : 'bg-white'
        } shadow-sm`}
      >
        {isVideo ? (
          <video
            src={message.imageUrl}
            controls
            playsInline
            preload="metadata"
            className="w-full max-h-[300px] object-contain bg-black"
          />
        ) : (
          <img
            src={message.imageUrl}
            alt={message.caption ?? ''}
            className="w-full max-h-[300px] object-cover"
          />
        )}

        {message.caption && (
          <p className="text-[14.2px] text-[#111B21] leading-[19px] px-2 pt-1 pb-0.5 break-words">
            {message.caption}
          </p>
        )}

        <div className="flex items-center gap-0.5 justify-end px-2 pb-1">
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
