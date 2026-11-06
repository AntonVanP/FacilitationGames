import React from 'react';
import { Megaphone } from 'lucide-react';

interface BroadcastBannerProps {
  message?: {
    text: string;
    sentAt: number;
  };
}

export const BroadcastBanner: React.FC<BroadcastBannerProps> = ({ message }) => {
  if (!message || !message.text) return null;

  return (
    <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 text-white px-4 py-2.5 shadow-lg border-b border-amber-400/30 sticky top-16 z-40 animate-in slide-in-from-top duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 text-center">
        <span className="p-1 rounded-full bg-white/20 animate-bounce">
          <Megaphone className="w-4 h-4 text-white" />
        </span>
        <span className="font-semibold text-sm sm:text-base tracking-wide">
          {message.text}
        </span>
      </div>
    </div>
  );
};
