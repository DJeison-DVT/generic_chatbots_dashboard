import type { ReactNode } from 'react';

interface PhoneCasingProps {
  children: ReactNode;
}

export default function PhoneCasing({ children }: PhoneCasingProps) {
  return (
    <div className="relative w-[375px] h-[812px] rounded-[50px] border-[12px] border-gray-900 bg-black shadow-2xl flex-shrink-0">
      {/* Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150px] h-[30px] bg-black rounded-b-[18px] z-20 flex items-center justify-center">
        <div className="w-[10px] h-[10px] rounded-full bg-gray-800 border border-gray-700" />
      </div>

      {/* Screen */}
      <div className="w-full h-full rounded-[38px] overflow-hidden bg-[#F0F0F0] flex flex-col">
        <div className="flex flex-col flex-1 min-h-0">
          {children}
        </div>
        {/* Bottom safe area so rounded corners don't clip the input bar */}
        <div className="h-3 bg-[#F0F0F0] flex-shrink-0" />
      </div>

      {/* Home indicator */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[134px] h-[5px] bg-gray-600 rounded-full" />

      {/* Side buttons */}
      {/* Volume up */}
      <div className="absolute -left-[14px] top-[140px] w-[3px] h-[30px] bg-gray-700 rounded-l-sm" />
      {/* Volume down */}
      <div className="absolute -left-[14px] top-[180px] w-[3px] h-[30px] bg-gray-700 rounded-l-sm" />
      {/* Power */}
      <div className="absolute -right-[14px] top-[160px] w-[3px] h-[40px] bg-gray-700 rounded-r-sm" />
    </div>
  );
}
