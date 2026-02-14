
import React from 'react';
import PlantVisual from './PlantVisual';
import BackgroundAudioPlayer from './BackgroundAudioPlayer';
import { GlobalAudioState } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  points: number;
  username?: string;
  audioState: GlobalAudioState;
  toggleSound: (id: string) => void;
  stopAllSounds: () => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  points,
  username,
  audioState, 
  toggleSound, 
  stopAllSounds,
  onLogout,
}) => {
  const navItems = [
    { id: 'chat', label: 'AI Companion', icon: '🕊️', desc: 'Inner Dialogue' },
    { id: 'community', label: 'Soul Spaces', icon: '🌌', desc: 'Shared Presence' },
    { id: 'profile', label: 'Inner Growth', icon: '🌱', desc: 'Personal Odyssey' },
    { id: 'toolbox', label: 'Wellness Tools', icon: '🧘', desc: 'Zen Practice' },
    { id: 'resources', label: 'Expert Help', icon: '🏥', desc: 'Professional Care' },
  ];

  const level = Math.floor(points / 1000) + 1;
  const nextLevelPoints = level * 1000;
  const prevLevelPoints = (level - 1) * 1000;
  const progressPercent = ((points - prevLevelPoints) / (nextLevelPoints - prevLevelPoints)) * 100;

  const getStageIcon = () => {
    if (points >= 1500) return '🌳';
    if (points >= 700) return '🌸';
    if (points >= 300) return '🪴';
    if (points >= 100) return '🌿';
    return '🌱';
  };

  return (
    <aside className="flex flex-col h-screen glass-surface border-r border-slate-200/40 dark:border-white/5 w-80 md:flex hidden z-40 shadow-2xl transition-all duration-500 overflow-hidden">
      {/* Header */}
      <div className="px-10 py-10 flex-shrink-0">
        <div className="flex items-center gap-5 group cursor-pointer" onClick={() => setActiveTab('chat')}>
          <div className="w-14 h-14 rounded-[1.75rem] bg-indigo-600 flex items-center justify-center text-3xl shadow-2xl shadow-indigo-500/30 group-hover:scale-110 transition-transform">🕊️</div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-brand tracking-tighter leading-none">SoulSync</h1>
            <p className="text-[8px] font-black text-indigo-500 uppercase tracking-[0.4em] mt-2 opacity-80">Sovereign Space</p>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="px-4 space-y-2 flex-grow overflow-y-auto custom-scrollbar pb-10">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-5 px-6 py-4 rounded-[2rem] transition-all duration-500 group relative ${
              activeTab === item.id
                ? 'bg-white dark:bg-dark-accent shadow-2xl text-indigo-700 dark:text-indigo-300 font-bold scale-[1.02]'
                : 'text-slate-400 dark:text-slate-500 hover:bg-white/50 dark:hover:bg-white/5 hover:text-indigo-500'
            }`}
          >
            {activeTab === item.id && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-indigo-500 rounded-r-full" />}
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl transition-all duration-500 ${activeTab === item.id ? 'bg-indigo-50 dark:bg-indigo-900/30' : 'bg-slate-50 dark:bg-dark-surface'}`}>
              <span className={activeTab === item.id ? 'animate-float' : ''}>{item.icon}</span>
            </div>
            <div className="flex flex-col items-start text-left">
              <span className="font-brand tracking-tight text-base leading-none">{item.label}</span>
              <span className="text-[7px] font-black uppercase tracking-widest mt-1 opacity-60">{item.desc}</span>
            </div>
          </button>
        ))}

        {/* PLANT WIDGET */}
        <div className="pt-6 px-2">
          <div className="bg-gradient-to-br from-indigo-50/50 to-white/50 dark:from-dark-accent dark:to-dark-surface p-5 rounded-[2.5rem] text-slate-800 dark:text-white shadow-xl relative overflow-hidden group border border-white dark:border-white/5">
             <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 rounded-2xl bg-white dark:bg-indigo-900/20 flex items-center justify-center overflow-hidden shadow-inner border border-slate-100 dark:border-white/5">
                   <PlantVisual points={points} size="sm" className="scale-110" />
                </div>
                <div className="flex flex-col">
                  <p className="text-[7px] font-black text-indigo-500 uppercase tracking-widest leading-none mb-1">Soul Guardian</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold font-brand whitespace-nowrap">Level {level}</p>
                    <span className="text-xs">{getStageIcon()}</span>
                  </div>
                </div>
             </div>
             <div className="w-full bg-slate-100 dark:bg-black/20 rounded-full h-1 overflow-hidden">
               <div className="bg-indigo-600 h-full transition-all duration-1000 ease-out" style={{ width: `${progressPercent}%` }}></div>
             </div>
          </div>
        </div>

        {/* PERSISTENT BACKGROUND AUDIO PLAYER */}
        <BackgroundAudioPlayer 
          activeSounds={audioState.activeSounds}
          remainingTime={audioState.remainingTime}
          toggleSound={toggleSound}
          stopAll={stopAllSounds}
        />
      </nav>

      {/* Footer with user info and logout */}
      <div className="p-6 border-t border-slate-100 dark:border-white/5 flex flex-col items-center gap-3">
        {username && (
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
            👤 {username}
          </p>
        )}
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          <p className="text-[8px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-[0.5em]">Private & Secure</p>
        </div>
        <button
          onClick={onLogout}
          className="text-[9px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest hover:text-rose-500 transition-colors mt-1"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
