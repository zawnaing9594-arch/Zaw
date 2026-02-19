import React, { useEffect, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface VideoPlayerProps {
  vimeoId: string;
  title: string;
  onClose: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ vimeoId, title, onClose }) => {
  const [showWarning, setShowWarning] = useState(false);

  // Anti-recording visual deterrent: Blur when window loses focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setShowWarning(true);
      } else {
        setShowWarning(false);
      }
    };

    const handleBlur = () => setShowWarning(true);
    const handleFocus = () => setShowWarning(false);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col justify-center items-center">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 bg-gradient-to-b from-black/80 to-transparent">
        <h2 className="text-white font-bold text-lg truncate max-w-[80%]">{title}</h2>
        <button 
          onClick={onClose}
          className="bg-white/10 hover:bg-white/20 p-2 rounded-full backdrop-blur-sm transition"
        >
          <X size={24} className="text-white" />
        </button>
      </div>

      {/* Warning Overlay for Screen Recording/Tab Switching */}
      {showWarning && (
        <div className="absolute inset-0 z-[60] bg-black flex flex-col items-center justify-center text-center p-6">
          <AlertTriangle size={48} className="text-red-500 mb-4 animate-pulse" />
          <h3 className="text-xl font-bold text-white mb-2">Security Alert</h3>
          <p className="text-gray-400">Screen recording is not permitted. Please keep this window active to watch.</p>
        </div>
      )}

      {/* Video Container */}
      <div className="w-full max-w-4xl aspect-video relative bg-black shadow-2xl overflow-hidden rounded-lg protected-content">
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?badge=0&autopause=0&player_id=0&app_id=58479&title=0&byline=0&portrait=0`}
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          className="absolute top-0 left-0 w-full h-full"
          title={title}
        ></iframe>
        
        {/* Invisible Shield to prevent Right Click -> Save As */}
        <div 
          className="video-shield" 
          onContextMenu={(e) => e.preventDefault()}
        ></div>
        
        {/* Watermark/Logo Overlay */}
        <div className="absolute bottom-4 right-4 opacity-50 pointer-events-none select-none">
          <span className="text-white/20 font-bold text-sm tracking-widest">SERIES+ PROTECTED</span>
        </div>
      </div>
      
      <div className="mt-4 text-center px-4">
        <p className="text-xs text-gray-500">
          Viewing ID: {Math.random().toString(36).substr(2, 9).toUpperCase()} • Do not share
        </p>
      </div>
    </div>
  );
};