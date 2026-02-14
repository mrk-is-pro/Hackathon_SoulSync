
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TOOLS, MOOD_CONFIG, SOUNDS } from '../constants';
import { Mood, GlobalAudioState } from '../types';
import { getAffirmations } from '../services/gemini';

interface WellnessToolboxProps {
  onComplete: () => void;
  audioState: GlobalAudioState;
  toggleSound: (id: string) => void;
  updateVolume: (id: string, vol: number) => void;
  setTimer: (mins: number | null) => void;
  stopAllSounds: () => void;
}

const WellnessToolbox: React.FC<WellnessToolboxProps> = ({ 
  onComplete, 
  audioState, 
  toggleSound, 
  updateVolume, 
  setTimer, 
  stopAllSounds 
}) => {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale' | 'wait'>('wait');
  const [breathTimer, setBreathTimer] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [journalText, setJournalText] = useState('');
  
  const [affirmationMood, setAffirmationMood] = useState<Mood>(Mood.SAD);
  const [affirmations, setAffirmations] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const stars = useMemo(() => {
    return Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 3 + 1}px`,
      delay: `${Math.random() * 3}s`,
    }));
  }, []);

  useEffect(() => {
    let interval: any;
    if (activeTool === '1') {
      interval = setInterval(() => {
        setBreathTimer(t => {
            if (breathingPhase === 'wait' && t === 0) { setBreathingPhase('inhale'); return 4; }
            if (breathingPhase === 'inhale' && t === 1) { setBreathingPhase('hold'); return 7; }
            if (breathingPhase === 'hold' && t === 1) { setBreathingPhase('exhale'); return 8; }
            if (breathingPhase === 'exhale' && t === 1) { 
               setBreathingPhase('wait'); 
               setCompleted(true);
               onComplete();
               return 0; 
            }
            return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTool, breathingPhase, onComplete]);

  const selectTool = useCallback((id: string, e: React.MouseEvent) => {
    if (activeTool === id) {
      setActiveTool(null);
      setCompleted(false);
      return;
    }
    setActiveTool(id);
    setCompleted(false);
    setBreathTimer(0);
    setBreathingPhase('wait');
    setJournalText('');
    setAffirmations([]);
    if ((window as any).triggerBurst) (window as any).triggerBurst(e.clientX, e.clientY, '#818cf8');
  }, [activeTool]);

  const handleFetchAffirmations = async () => {
    setIsGenerating(true);
    const results = await getAffirmations(affirmationMood);
    setAffirmations(results);
    setIsGenerating(false);
    onComplete();
  };

  const handleFinishJournal = () => {
    if (journalText.trim().length > 0) {
      onComplete();
      setCompleted(true);
    }
  };

  const renderActiveToolSpace = () => {
    if (!activeTool) {
      return (
        <div className="text-center group p-12 animate-pop-in relative z-10">
          <div className="w-44 h-44 rounded-full bg-indigo-50 dark:bg-indigo-900/10 flex items-center justify-center text-8xl mx-auto mb-12 shadow-inner transition-all duration-1000">🎐</div>
          <h3 className="text-4xl font-bold font-brand text-slate-800 dark:text-slate-100 mb-6 tracking-tight">Select your Anchor</h3>
          <p className="text-slate-400 dark:text-slate-500 font-medium max-w-sm mx-auto text-xl leading-relaxed">Choose a practice above to center your thoughts and find your rhythm.</p>
        </div>
      );
    }

    if (activeTool === '1') {
      return (
        <div className="text-center relative z-10 scale-95 sm:scale-100 transition-all duration-1000 animate-pop-in">
          <div className="relative w-[24rem] h-[24rem] md:w-[30rem] md:h-[30rem] flex items-center justify-center mx-auto">
              <div className={`absolute inset-0 rounded-full bg-indigo-100/40 dark:bg-indigo-900/10 transition-all duration-[4s] ease-in-out ${breathingPhase === 'inhale' ? 'scale-150 opacity-100' : 'scale-100 opacity-0'}`}></div>
              <div className={`w-64 h-64 md:w-72 md:h-72 rounded-full border-[12px] border-white dark:border-white/10 shadow-2xl flex items-center justify-center z-10 transition-all duration-1000 ${breathingPhase === 'inhale' ? 'scale-[1.3] bg-indigo-50 dark:bg-indigo-950/50' : breathingPhase === 'exhale' ? 'scale-[1] bg-white dark:bg-dark-accent' : 'bg-slate-50 dark:bg-dark-base'}`}>
                  <div className="text-center">
                      <p className="text-6xl md:text-7xl font-black text-indigo-600 dark:text-indigo-400 font-brand mb-1">{breathTimer}</p>
                      <p className="text-xs md:sm font-black text-indigo-300 dark:text-indigo-600 uppercase tracking-[0.5em] transition-all">{breathingPhase}</p>
                  </div>
              </div>
          </div>
          <div className="mt-12 space-y-4">
              <p className="text-slate-600 dark:text-slate-400 font-brand text-2xl italic font-medium">"Inhale the light, exhale the weight."</p>
          </div>
        </div>
      );
    }

    if (activeTool === '2') {
      return (
        <div className="w-full max-w-2xl animate-pop-in space-y-8 h-full flex flex-col relative z-10">
          <div className="text-center mb-4 flex-shrink-0">
            <h3 className="text-3xl font-bold font-brand text-slate-800 dark:text-slate-100 tracking-tight">Mirror Journal</h3>
            <p className="text-slate-400 dark:text-slate-500 font-medium mt-1">Perfectly aligned for your reflection.</p>
          </div>
          <div className="relative flex-1 group min-h-[400px]">
            <div className="absolute left-10 top-0 bottom-0 w-[2px] bg-rose-200 dark:bg-rose-900/40 z-10"></div>
            <textarea
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              placeholder="Start writing here..."
              className="w-full h-full p-10 pl-16 rounded-3xl text-lg md:text-xl font-medium text-slate-700 dark:text-slate-200 focus:outline-none transition-all shadow-xl bg-white dark:bg-dark-accent border border-slate-200 dark:border-white/5 placeholder:text-slate-300 dark:placeholder:text-slate-700 custom-scrollbar"
              style={{ lineHeight: '32px', paddingTop: '40px', backgroundImage: 'linear-gradient(transparent 31px, rgba(226, 232, 240, 0.8) 31px, rgba(226, 232, 240, 0.8) 32px)', backgroundSize: '100% 32px', backgroundAttachment: 'local', display: 'block' }}
            />
          </div>
          <div className="flex justify-center flex-shrink-0 pt-4">
            <button onClick={handleFinishJournal} disabled={journalText.trim().length === 0} className="bg-indigo-600 text-white px-12 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 ripple-btn">Seal Reflection</button>
          </div>
        </div>
      );
    }

    if (activeTool === '3') {
      return (
        <div className="w-full h-full animate-pop-in flex flex-col items-center relative z-10">
          <div className="text-center mb-8 flex-shrink-0">
            <h3 className="text-3xl font-bold font-brand text-slate-800 dark:text-slate-100 tracking-tight">Star Affirmations</h3>
            <p className="text-slate-400 dark:text-slate-500 font-medium mt-2">Select your resonance and gaze at the light.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mb-10 flex-shrink-0">
            {Object.values(Mood).map((mood) => (
              <button key={mood} onClick={() => setAffirmationMood(mood)} className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all duration-300 ${affirmationMood === mood ? `bg-indigo-50 dark:bg-indigo-900/40 border-indigo-500 shadow-md` : 'bg-white dark:bg-dark-accent border-transparent opacity-60'}`}>
                <span className="text-lg">{MOOD_CONFIG[mood].icon}</span>
                <span className={`text-[9px] font-black uppercase tracking-widest ${affirmationMood === mood ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-400'}`}>{mood}</span>
              </button>
            ))}
          </div>
          <div className="flex-1 flex flex-col items-center justify-center w-full min-h-0">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-6 animate-pulse">
                <div className="w-16 h-16 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
                <p className="text-indigo-400 font-black uppercase tracking-[0.3em] text-[10px]">Summoning light...</p>
              </div>
            ) : affirmations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full overflow-y-auto custom-scrollbar p-2">
                {affirmations.map((text, i) => (
                  <div key={i} className="glass-surface p-8 rounded-[2.5rem] flex flex-col items-center text-center justify-center min-h-[180px] group hover:scale-105 transition-all duration-700 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-20"><span className="text-xl animate-spin-slow inline-block">✨</span></div>
                    <p className="text-base font-medium text-slate-700 dark:text-slate-100 italic leading-relaxed">"{text}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <button onClick={handleFetchAffirmations} className="group flex flex-col items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-white dark:bg-dark-accent flex items-center justify-center text-5xl shadow-2xl border-2 border-indigo-50 dark:border-white/10 group-hover:scale-110 transition-all">🌌</div>
                <p className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all">Gaze at Stars</p>
              </button>
            )}
          </div>
        </div>
      );
    }

    if (activeTool === '4') {
      return (
        <div className="w-full max-w-5xl animate-pop-in flex flex-col items-center h-full relative z-10">
          <div className="text-center mb-8 flex-shrink-0">
            <h3 className="text-3xl font-bold font-brand text-slate-800 dark:text-slate-100 tracking-tight">Sound Sanctuary</h3>
            <p className="text-slate-400 dark:text-slate-500 font-medium text-sm">Create your nature mix. Direct, high-quality streams.</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full mb-8 flex-shrink-0">
            {SOUNDS.map(sound => {
                const audioInfo = audioState.activeSounds[sound.id];
                const isActive = audioInfo?.playing;
                const volume = audioInfo?.volume ?? 0.5;
                const isBuffering = audioInfo?.buffering;
                return (
                    <div 
                        key={sound.id}
                        className={`p-6 rounded-[2.5rem] border-2 transition-all duration-500 flex flex-col items-center gap-4 relative overflow-hidden ${
                            isActive 
                            ? 'bg-white dark:bg-indigo-950/20 border-indigo-300 dark:border-indigo-600 shadow-xl' 
                            : 'bg-slate-50 dark:bg-dark-accent border-transparent opacity-60 hover:opacity-100'
                        }`}
                    >
                        <button 
                            onClick={() => toggleSound(sound.id)}
                            disabled={isBuffering}
                            className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl shadow-lg transition-all relative ${
                                isActive ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-dark-base text-slate-400'
                            }`}
                        >
                            {isBuffering && (
                              <div className="absolute inset-0 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
                            )}
                            <span className={isActive && !isBuffering ? 'animate-pulse' : ''}>{sound.icon}</span>
                        </button>
                        
                        <div className="text-center">
                            <h4 className="font-bold text-slate-700 dark:text-slate-200 text-sm">{sound.name}</h4>
                        </div>

                        <div className="w-full space-y-2" style={{ opacity: isActive ? 1 : 0.3, pointerEvents: isActive ? 'auto' : 'none' }}>
                            <input 
                                type="range" min="0" max="1" step="0.01" 
                                value={volume}
                                onChange={(e) => updateVolume(sound.id, parseFloat(e.target.value))}
                                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none accent-indigo-600 cursor-pointer"
                            />
                        </div>
                    </div>
                );
            })}
          </div>

          <div className="w-full max-w-xl glass-surface p-8 rounded-[3rem] border-white/40 dark:border-white/5 flex items-center justify-between gap-8 shadow-2xl flex-shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-2xl">⏳</div>
                <select 
                    value={audioState.remainingTime ? Math.floor(audioState.remainingTime / 60) : ""}
                    onChange={(e) => {
                        const val = e.target.value ? parseInt(e.target.value) : null;
                        setTimer(val);
                    }}
                    className="bg-transparent border-b-2 border-indigo-200 dark:border-indigo-800 text-xl font-bold text-slate-700 dark:text-white focus:outline-none"
                >
                    <option value="">No Timer</option>
                    <option value="5">5 Mins</option>
                    <option value="15">15 Mins</option>
                    <option value="30">30 Mins</option>
                    <option value="60">1 Hour</option>
                </select>
             </div>

             <button onClick={stopAllSounds} className="px-8 py-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-rose-100 transition-all shadow-md">Silence All</button>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 pb-10 flex flex-col h-full overflow-hidden">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            onClick={(e) => selectTool(tool.id, e)}
            className={`p-6 rounded-[2.5rem] text-left border-4 transition-all duration-500 flex flex-col items-start group relative active:scale-95 shadow-sm ${
              activeTool === tool.id
                ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-white dark:border-white/20'
                : 'bg-white dark:bg-dark-accent text-slate-800 dark:text-slate-100 border-white dark:border-white/5 hover:border-indigo-100'
            }`}
          >
            <span className={`text-3xl p-3 rounded-2xl mb-4 ${activeTool === tool.id ? 'bg-white/20' : 'bg-indigo-50 dark:bg-indigo-900/40'}`}>{tool.icon}</span>
            <h4 className="font-bold text-lg font-brand mb-1">{tool.name}</h4>
            <p className={`text-[10px] font-medium opacity-80 ${activeTool === tool.id ? 'text-indigo-50' : 'text-slate-400'}`}>{tool.description}</p>
          </button>
        ))}
      </div>

      <div className={`glass-surface flex-1 min-h-0 rounded-[4rem] shadow-xl p-8 flex items-center justify-center relative overflow-hidden border-white dark:border-white/5 transition-all duration-1000 ${activeTool === '3' ? 'bg-indigo-50/20 dark:bg-[#050b1a]' : ''}`}>
        {activeTool === '3' && (
          <div className="absolute inset-0 pointer-events-none">
            {stars.map(star => (
              <div key={star.id} className="absolute rounded-full animate-twinkle bg-slate-800 dark:bg-white" style={{ top: star.top, left: star.left, width: star.size, height: star.size, animationDelay: star.delay, boxShadow: '0 0 8px rgba(15, 23, 42, 0.4)' }} />
            ))}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-50/10 to-indigo-100/30 dark:via-indigo-950/20 dark:to-indigo-900/40"></div>
          </div>
        )}
        {completed && activeTool !== '4' && (
            <div className="absolute inset-0 bg-indigo-600/95 dark:bg-dark-base/95 backdrop-blur-3xl flex flex-col items-center justify-center z-50 text-white animate-popIn p-8 text-center">
                <div className="text-8xl mb-8 animate-float">✨</div>
                <h3 className="text-4xl font-bold font-brand mb-2">Harmony Centered</h3>
                <p className="text-indigo-100 font-black uppercase tracking-[0.5em] text-sm mb-10">Growth Achieved</p>
                <button onClick={() => { setCompleted(false); setActiveTool(null); }} className="bg-white text-indigo-600 px-16 py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all">Return to Light</button>
            </div>
        )}
        {renderActiveToolSpace()}
      </div>
    </div>
  );
};

export default WellnessToolbox;
