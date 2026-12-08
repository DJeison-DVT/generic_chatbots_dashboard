import { useState } from 'react';
import type { ActionPromptMessage } from '../../types/messages';
import type { UserAction } from '../../types/simulator';

interface ActionPromptButtonProps {
  message: ActionPromptMessage;
  onUserAction: (action: UserAction) => void;
}

export default function ActionPromptButton({ message, onUserAction }: ActionPromptButtonProps) {
  const [pressed, setPressed] = useState(false);

  const handleClick = () => {
    if (pressed) return;
    setPressed(true);
    onUserAction({
      type: 'action_prompt',
      messageId: message.id,
      action: message.action,
    });
  };

  return (
    <div className="flex justify-end mb-1 px-2">
      <button
        onClick={handleClick}
        disabled={pressed}
        className={`px-4 py-2 rounded-lg rounded-tr-none text-[14px] font-medium shadow-sm transition-all duration-200 active:scale-[0.97] ${
          pressed
            ? 'bg-[#DCF8C6] text-[#111B21] cursor-default'
            : 'bg-[#DCF8C6]/50 text-[#111B21]/60 hover:bg-[#DCF8C6] hover:text-[#111B21]'
        }`}
      >
        {message.label}
      </button>
    </div>
  );
}
