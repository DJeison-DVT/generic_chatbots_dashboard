import { Smile, Paperclip, Camera, Mic } from 'lucide-react';

export default function MessageInputBar() {
  return (
    <div className="flex items-center gap-1 px-2 py-1.5 bg-[#F0F0F0]">
      <div className="flex items-center gap-2 flex-1 bg-white rounded-full px-3 py-2">
        <Smile className="w-5 h-5 text-[#54656F] flex-shrink-0" />
        <span className="text-[15px] text-[#667781] flex-1">Escribe un mensaje</span>
        <Paperclip className="w-5 h-5 text-[#54656F] flex-shrink-0 rotate-[-45deg]" />
        <Camera className="w-5 h-5 text-[#54656F] flex-shrink-0" />
      </div>
      <div className="w-10 h-10 rounded-full bg-[#00A884] flex items-center justify-center flex-shrink-0">
        <Mic className="w-5 h-5 text-white" />
      </div>
    </div>
  );
}
