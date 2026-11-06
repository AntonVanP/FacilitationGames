import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check, ExternalLink } from 'lucide-react';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  roomCode,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const joinUrl = `${window.location.origin}/?code=${roomCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 text-center shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
          Join Workshop Session
        </h3>
        <p className="text-sm text-slate-400 mb-6">
          Scan the QR code with your phone camera or enter the room code.
        </p>

        {/* QR Code Container */}
        <div className="bg-white p-6 rounded-2xl inline-block shadow-inner mb-6 mx-auto">
          <QRCodeSVG
            value={joinUrl}
            size={220}
            level="H"
            includeMargin={false}
          />
        </div>

        {/* Big Room Code */}
        <div className="mb-6">
          <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1">
            Room Code
          </div>
          <div className="text-4xl font-extrabold tracking-widest font-mono text-indigo-400 bg-slate-950/70 border border-slate-800 rounded-xl py-2 px-4 inline-block">
            {roomCode}
          </div>
        </div>

        {/* Copy Link Button */}
        <div className="flex gap-2 justify-center">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium text-sm transition-all shadow-md shadow-indigo-600/20 active:scale-95"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Participant Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
