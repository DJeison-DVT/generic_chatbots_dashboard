import { useState } from 'react';
import { Smile, Paperclip, Camera, Mic, Send } from 'lucide-react';

interface MessageInputBarProps {
  onSendText: (text: string) => void;
  disabled?: boolean;
}

export default function MessageInputBar({ onSendText, disabled }: MessageInputBarProps) {
  const [text, setText] = useState('');

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendText(trimmed);
    setText('');
  };

  const hasText = text.trim().length > 0;

  return (
    <div className="flex items-center gap-1 px-2 py-1.5 bg-[#F0F0F0]">
      <div className="flex items-center gap-2 flex-1 bg-white rounded-full px-3 py-2">
        <Smile className="w-5 h-5 text-[#54656F] flex-shrink-0" />
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Escribe un mensaje"
          disabled={disabled}
          className="text-[15px] text-[#111B21] placeholder:text-[#667781] flex-1 bg-transparent outline-none disabled:opacity-50"
        />
        <Paperclip className="w-5 h-5 text-[#54656F] flex-shrink-0 rotate-[-45deg]" />
        <Camera className="w-5 h-5 text-[#54656F] flex-shrink-0" />
      </div>
      <button
        onClick={handleSend}
        disabled={disabled || !hasText}
        className="w-10 h-10 rounded-full bg-[#00A884] flex items-center justify-center flex-shrink-0 transition-all duration-150 active:scale-[0.93] disabled:opacity-50"
      >
        {hasText ? (
          <Send className="w-5 h-5 text-white" />
        ) : (
          <Mic className="w-5 h-5 text-white" />
        )}
      </button>
    </div>
  );
}
