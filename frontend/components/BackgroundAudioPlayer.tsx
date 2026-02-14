
import React from 'react';
import { SOUNDS } from '../constants';

interface BackgroundAudioPlayerProps {
  activeSounds: Record<string, { playing: boolean; volume: number; buffering?: boolean }>;
  remainingTime: number | null;
  toggleSound: (id: string) => void;
  stopAll: () => void;
}

const BackgroundAudioPlayer: React.FC<BackgroundAudioPlayerProps> = ({ 
  activeSounds, 
  remainingTime, 
  toggleSound, 
  stopAll 
}) => {
  // Fix: Cast elements to any or explicit structure to resolve 'unknown' type errors for .playing.
  const isAnyPlaying = Object.values(activeSounds).some(s => (s as any).playing);
  const currentlyPlayingNames = SOUNDS
    .filter(s => activeSounds[s.id]?.playing)
    .map(s => s.name)
    .join(' + ');

  if (!isAnyPlaying && remainingTime === null) return null;

  return (
    <div className="px-6 py-4 animate-pop-in">
      <div className="bg-indigo-600/90 dark:bg-indigo-600/20 backdrop-blur-xl border border-white/20 dark:border-white/5 rounded-3xl p-5 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:rotate-12 transition-transform">
          <span className="text-2xl">🎵</span>
        </div>
        
        <div className="flex flex-col gap-3 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 dark:bg-white/10 flex items-center justify-center text-xl">
                {isAnyPlaying ? (
                  <div className="flex items-end gap-0.5 h-4">
                    <div className="w-1 bg-white rounded-full animate-[bounce_1s_infinite]"></div>
                    <div className="w-1 bg-white rounded-full animate-[bounce_1.2s_infinite]"></div>
                    <div className="w-1 bg-white rounded-full animate-[bounce_0.8s_infinite]"></div>
                  </div>
                ) : '⏸️'}
              </div>
              <div className="flex flex-col min-w-0">
                <p className="text-[9px] font-black text-white/60 uppercase tracking-widest leading-none mb-1">Background Sanctuary</p>
                <p className="text-xs font-bold text-white truncate max-w-[120px]">{isAnyPlaying ? currentlyPlayingNames : 'Paused'}</p>
              </div>
            </div>
            
            <button 
              onClick={stopAll}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500/80 text-white flex items-center justify-center transition-all"
            >
              ✕
            </button>
          </div>

          {(remainingTime !== null) && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/10 rounded-full w-fit">
              <span className="text-[8px] font-black text-indigo-100 uppercase tracking-widest">
                Timer: {Math.floor(remainingTime / 60)}:{(remainingTime % 60).toString().padStart(2, '0')}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BackgroundAudioPlayer;
