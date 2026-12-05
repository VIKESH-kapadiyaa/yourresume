import { useState, useEffect, useCallback } from 'react';
import { ShieldAlert } from 'lucide-react';

export default function SecurityWrapper({ children }) {
  const [isBlurred, setIsBlurred] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  const triggerWarning = useCallback(() => {
    setShowWarning(true);
    setTimeout(() => setShowWarning(false), 3000);
  }, []);

  const copyEmptyToClipboard = useCallback(() => {
    try {
      navigator.clipboard.writeText('Screenshots are disabled for security reasons.');
    } catch {
      // Ignore errors if clipboard permission is denied
    }
  }, []);

  useEffect(() => {
    // 1. Handle Window Blur (Snipping Tool / Screen Recording start / Window switch)
    const handleBlur = () => setIsBlurred(true);
    const handleFocus = () => setIsBlurred(false);

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    // 2. Keyboard Shortcuts (PrintScreen, Mac Screenshots)
    const handleKeyDown = (e) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        e.stopPropagation();
        triggerWarning();
        copyEmptyToClipboard();
      }
      if (e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4' || e.key === '5')) {
        e.preventDefault();
        e.stopPropagation();
        triggerWarning();
        copyEmptyToClipboard();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        e.stopPropagation();
        copyEmptyToClipboard();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });

    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
    };
  }, [triggerWarning, copyEmptyToClipboard]);

  return (
    <div className="relative w-full min-h-screen">
      
      {/* The main application content */}
      {children}

      {/* Blur Overlay */}
      {isBlurred && (
        <div className="fixed inset-0 z-[9998] bg-[#f8f9fa]/60 backdrop-blur-xl flex flex-col items-center justify-center print:hidden transition-all duration-300">
          <ShieldAlert className="w-16 h-16 text-zinc-400 mb-4 animate-bounce" />
          <h2 className="text-2xl font-black text-zinc-900 tracking-tight">Security Paused</h2>
          <p className="text-zinc-500 font-medium mt-2 text-center max-w-sm px-4">
            Content is hidden while the window is inactive to prevent unauthorized capture.
          </p>
        </div>
      )}

      {/* Aggressive Screenshot Warning Overlay */}
      {showWarning && (
        <div className="fixed inset-0 z-[9999] bg-red-600 flex flex-col items-center justify-center animate-in fade-in duration-200 print:hidden">
          <ShieldAlert className="w-20 h-20 text-white mb-6 animate-pulse" />
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase">Action Blocked</h2>
          <p className="text-red-100 font-bold mt-4 text-lg md:text-xl">
            Screenshots and screen recordings are disabled by Lexicon Security.
          </p>
        </div>
      )}
    </div>
  );
}
