import { ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react';

interface ChatHeaderProps {
  contactName: string;
  contactAvatar?: string;
}

export default function ChatHeader({ contactName, contactAvatar }: ChatHeaderProps) {
  return (
    <div className="flex items-center gap-2 px-2 py-2 bg-[#075E54] text-white">
      <ArrowLeft className="w-5 h-5 flex-shrink-0" />

      <div className="w-9 h-9 rounded-full bg-[#DFE5E7] flex items-center justify-center flex-shrink-0 overflow-hidden">
        {contactAvatar ? (
          <img src={contactAvatar} alt="" className="w-full h-full object-cover" />
        ) : (
          <svg viewBox="0 0 212 212" className="w-full h-full">
            <path
              fill="#6a7175"
              d="M106 0C47.5 0 0 47.5 0 106s47.5 106 106 106 106-47.5 106-106S164.5 0 106 0zm0 28c23.4 0 42.3 18.9 42.3 42.3S129.4 112.6 106 112.6s-42.3-18.9-42.3-42.3S82.6 28 106 28zm0 160.4c-26.5 0-50-13.1-64.4-33.2 .3-21.3 42.9-33 64.4-33s64.1 11.7 64.4 33c-14.4 20.1-37.9 33.2-64.4 33.2z"
            />
          </svg>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[16px] font-normal truncate leading-tight">{contactName}</p>
        <p className="text-[12px] text-green-200 leading-tight">en linea</p>
      </div>

      <div className="flex items-center gap-4">
        <Video className="w-5 h-5" />
        <Phone className="w-5 h-5" />
        <MoreVertical className="w-5 h-5" />
      </div>
    </div>
  );
}
