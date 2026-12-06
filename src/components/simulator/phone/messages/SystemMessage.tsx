import type { SystemMessage as SystemMessageType } from '../../types/messages';

interface SystemMessageProps {
  message: SystemMessageType;
}

export default function SystemMessage({ message }: SystemMessageProps) {
  return (
    <div className="flex justify-center my-2">
      <div className="bg-[#E2D6BA]/80 rounded-lg px-3 py-1 max-w-[85%]">
        <p className="text-[12px] text-[#54656F] text-center leading-tight">
          {message.body}
        </p>
      </div>
    </div>
  );
}
