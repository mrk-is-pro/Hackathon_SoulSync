
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import CommunitySpaces from './components/CommunitySpaces';
import ProfessionalResources from './components/ProfessionalResources';
import WellnessToolbox from './components/WellnessToolbox';
import ProfileProgress from './components/ProfileProgress';
import EmergencyCalm from './components/EmergencyCalm';
import LandingPage from './components/LandingPage';
import { UserStats, MoodLogEntry, GlobalAudioState } from './types';
import { BADGES, POINT_VALUES, SOUNDS } from './constants';
import { SoulSyncAPI } from './services/api';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: string; username: string; email: string } | null>(null);
  const [activeTab, setActiveTab] = useState('chat');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('soulSync_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  const [stats, setStats] = useState<UserStats>({ points: 0, streak: 0, badges: [], lastLogDate: '' });
  const [moodLogs, setMoodLogs] = useState<MoodLogEntry[]>([]);

  // --- GLOBAL AUDIO MANAGEMENT ---
  const [audioState, setAudioState] = useState<GlobalAudioState>({
    activeSounds: {},
    remainingTime: null
  });
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  // Initialize App from Backend
  useEffect(() => {
    const init = async () => {
      try {
        const { user, stats: fetchedStats, isOnline: online } = await SoulSyncAPI.resumeSession();
        setIsOnline(online);
        if (user) {
          setCurrentUser(user);
          setIsAuthenticated(true);
          setStats(fetchedStats);
          const fetchedLogs = await SoulSyncAPI.getMoodLogs();
          setMoodLogs(fetchedLogs);
        }
      } catch (err) {
        console.error('Session resume failed', err);
        setIsOnline(false);
      } finally {
        setIsInitializing(false);
      }
    };
    init();

    // Periodically check backend health
    const interval = setInterval(async () => {
      const connected = await SoulSyncAPI.checkHealth();
      setIsOnline(connected);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const toggleSound = useCallback(async (soundId: string) => {
    const sound = SOUNDS.find(s => s.id === soundId);
    if (!sound) return;

    if (!audioRefs.current[soundId]) {
      const audio = new Audio(sound.url);
      audio.loop = true;
      audio.volume = 0.5;
      audio.preload = "auto";
      audio.crossOrigin = "anonymous";
      
      audio.onwaiting = () => setAudioState(p => ({ ...p, activeSounds: { ...p.activeSounds, [soundId]: { ...p.activeSounds[soundId], buffering: true } } }));
      audio.oncanplay = () => setAudioState(p => ({ ...p, activeSounds: { ...p.activeSounds, [soundId]: { ...p.activeSounds[soundId], buffering: false } } }));
      
      audioRefs.current[soundId] = audio;
    }

    const audio = audioRefs.current[soundId];
    const isCurrentlyPlaying = !audio.paused;

    try {
      if (isCurrentlyPlaying) {
        audio.pause();
        setAudioState(p => ({ 
          ...p, 
          activeSounds: { ...p.activeSounds, [soundId]: { ...p.activeSounds[soundId], playing: false } } 
        }));
      } else {
        setAudioState(p => ({ 
          ...p, 
          activeSounds: { ...p.activeSounds, [soundId]: { playing: false, volume: audio.volume, buffering: true } } 
        }));
        await audio.play();
        setAudioState(p => ({ 
          ...p, 
          activeSounds: { ...p.activeSounds, [soundId]: { playing: true, volume: audio.volume, buffering: false } } 
        }));
      }
    } catch (err) {
      console.warn("Audio blocked", err);
    }
  }, []);

  const updateVolume = useCallback((soundId: string, volume: number) => {
    if (audioRefs.current[soundId]) {
      audioRefs.current[soundId].volume = volume;
      setAudioState(p => ({
        ...p,
        activeSounds: { ...p.activeSounds, [soundId]: { ...p.activeSounds[soundId], volume } }
      }));
    }
  }, []);

  const setAudioTimer = useCallback((minutes: number | null) => {
    setAudioState(p => ({ ...p, remainingTime: minutes ? minutes * 60 : null }));
  }, []);

  const stopAllSounds = useCallback(() => {
    Object.values(audioRefs.current).forEach((a) => {
      const audio = a as HTMLAudioElement;
      audio.pause();
      audio.currentTime = 0;
    });
    setAudioState({ activeSounds: {}, remainingTime: null });
  }, []);

  useEffect(() => {
    let interval: number;
    if (audioState.remainingTime !== null && audioState.remainingTime > 0) {
      interval = window.setInterval(() => {
        setAudioState(p => {
          if (p.remainingTime === null || p.remainingTime <= 0) {
            stopAllSounds();
            return { ...p, remainingTime: null };
          }
          return { ...p, remainingTime: p.remainingTime - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [audioState.remainingTime, stopAllSounds]);

  const [isEmergencyCalmOpen, setIsEmergencyCalmOpen] = useState(false);
  const [isDetoxOpen, setIsDetoxOpen] = useState(false);
  const sessionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('light', 'dark');
    html.classList.add(theme);
    localStorage.setItem('soulSync_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (isAuthenticated) {
      const startTimer = () => {
        sessionTimerRef.current = window.setTimeout(() => {
          setIsDetoxOpen(true);
        }, 20 * 60 * 1000);
      };
      startTimer();
    }
    return () => { if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current); };
  }, [isAuthenticated]);

  useEffect(() => {
    const trigger = () => {
      if ((window as any).initReveals) (window as any).initReveals();
      const reveals = document.querySelectorAll('.reveal');
      reveals.forEach(el => el.classList.add('reveal-visible'));
    };
    trigger();
    const timeout = setTimeout(trigger, 150);
    return () => clearTimeout(timeout);
  }, [activeTab]);

  const toggleTheme = useCallback((e: React.MouseEvent) => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if ((window as any).triggerBurst) {
      (window as any).triggerBurst(e.clientX, e.clientY, theme === 'light' ? '#818cf8' : '#6366f1');
    }
  }, [theme]);

  // Pure helper — computes new stats from prev + points delta, no side effects
  const applyPoints = useCallback((prev: UserStats, amount: number): UserStats => {
    const newPoints = prev.points + amount;
    const newlyUnlocked: string[] = [...prev.badges];
    BADGES.forEach(badge => {
      if (!newlyUnlocked.includes(badge.id)) {
        if (badge.type === 'points' && newPoints >= badge.requirement) newlyUnlocked.push(badge.id);
        if (badge.type === 'streak' && prev.streak >= badge.requirement) newlyUnlocked.push(badge.id);
      }
    });
    return { ...prev, points: newPoints, badges: newlyUnlocked };
  }, []);

  // Awards points and persists to backend in a single, atomic update
  const awardPoints = useCallback(async (amount: number) => {
    setStats(prev => {
      const newStats = applyPoints(prev, amount);
      // Schedule the async save outside the pure updater
      Promise.resolve().then(() => SoulSyncAPI.updateStats(newStats));
      return newStats;
    });
  }, [applyPoints]);

  const handleLogMood = useCallback(async (entry: Omit<MoodLogEntry, 'id' | 'timestamp'>) => {
    const newEntry: MoodLogEntry = { ...entry, id: Date.now().toString(), timestamp: new Date() };
    await SoulSyncAPI.saveMoodLog(newEntry);
    setMoodLogs(prev => [...prev, newEntry]);

    // Use UTC date strings to avoid timezone-dependent streak miscounting
    const todayUTC     = new Date().toISOString().slice(0, 10);
    const yesterdayUTC = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    // Build the fully-merged stats in one pass to avoid racing saves
    setStats(prev => {
      // Step 1: apply streak/date update if needed
      const afterStreak: UserStats = prev.lastLogDate !== todayUTC
        ? {
            ...prev,
            streak: prev.lastLogDate === yesterdayUTC ? prev.streak + 1 : 1,
            lastLogDate: todayUTC,
          }
        : prev;

      // Step 2: apply mood-log points on top
      const afterPoints = applyPoints(afterStreak, POINT_VALUES.MOOD_LOG);

      // Step 3: one single backend save with the fully merged result
      Promise.resolve().then(() => SoulSyncAPI.updateStats(afterPoints));

      return afterPoints;
    });
  }, [applyPoints]);

  const handleLogout = useCallback(() => {
    SoulSyncAPI.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setStats({ points: 0, streak: 0, badges: [], lastLogDate: '' });
    setMoodLogs([]);
  }, []);

  if (isInitializing) {
    return (
      <div className="h-screen w-full bg-slate-50 dark:bg-dark-base flex flex-col items-center justify-center space-y-8">
        <div className="w-16 h-16 rounded-[1.25rem] bg-indigo-600 flex items-center justify-center text-3xl animate-soul-glow shadow-2xl">🕊️</div>
        <div className="text-center">
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em] animate-pulse">Syncing with Sanctuary</p>
          <div className="w-48 h-1 bg-slate-200 dark:bg-white/5 rounded-full mt-4 overflow-hidden">
            <div className="bg-indigo-600 h-full animate-[progress_2s_ease-in-out_infinite]"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LandingPage
        onEnter={async (user) => {
          setCurrentUser(user);
          // Load this user's mood logs from the backend immediately after login
          // so Daily Reflections are populated without needing a page refresh
          const logs = await SoulSyncAPI.getMoodLogs();
          setMoodLogs(logs);
          setIsAuthenticated(true);
        }}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'chat': return <ChatInterface onInteraction={() => awardPoints(POINT_VALUES.CHAT_INTERACTION)} />;
      case 'community': return <CommunitySpaces onShare={() => awardPoints(POINT_VALUES.COMMUNITY_POST)} />;
      case 'profile': return <ProfileProgress stats={stats} moodLogs={moodLogs} onLogMood={handleLogMood} />;
      case 'toolbox': return (
        <WellnessToolbox 
          onComplete={() => awardPoints(POINT_VALUES.TOOL_USE)} 
          audioState={audioState}
          toggleSound={toggleSound}
          updateVolume={updateVolume}
          setTimer={setAudioTimer}
          stopAllSounds={stopAllSounds}
        />
      );
      case 'resources': return <ProfessionalResources />;
      default: return <ChatInterface onInteraction={() => awardPoints(POINT_VALUES.CHAT_INTERACTION)} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-dark-base overflow-hidden transition-all duration-700">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        points={stats.points}
        username={currentUser?.username}
        audioState={audioState}
        toggleSound={toggleSound}
        stopAllSounds={stopAllSounds}
        onLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col h-full bg-white/20 dark:bg-transparent relative min-w-0">
        <header className="h-16 md:h-24 flex-shrink-0 flex items-center px-6 md:px-12 border-b border-slate-200/50 dark:border-white/5 bg-white/60 dark:bg-dark-surface/60 backdrop-blur-3xl z-40 transition-all duration-500">
          <div className="flex items-center gap-4 flex-none basis-1/4">
            <div onClick={() => setActiveTab('chat')} className="w-10 h-10 md:w-12 md:h-12 rounded-[1rem] md:rounded-[1.25rem] bg-indigo-600 flex items-center justify-center text-xl md:text-2xl shadow-xl shadow-indigo-500/20 hover:scale-110 transition-transform cursor-pointer">🕊️</div>
            <div className="hidden sm:flex flex-col">
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 font-brand tracking-tighter leading-none">SoulSync</h1>
              <div className="flex items-center gap-2 mt-1">
                 <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'}`}></div>
                 <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none">{isOnline ? 'Cloud Vault Synced' : 'Local Sanctuary Only'}</p>
              </div>
            </div>
          </div>
          <div className="flex-grow flex items-center justify-center basis-1/2">
             <div className="px-4 md:px-6 py-2 md:py-2.5 bg-indigo-50 dark:bg-indigo-950/30 rounded-full border border-indigo-100 dark:border-indigo-800/20 flex items-center gap-3 shadow-inner group cursor-default hover:bg-white dark:hover:bg-dark-accent transition-all duration-500">
                <span className="text-[9px] md:text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest whitespace-nowrap">{stats.points.toLocaleString()} XP COLLECTED</span>
             </div>
          </div>
          <div className="flex items-center justify-end gap-3 md:gap-4 flex-none basis-1/4">
             <button onClick={() => setIsEmergencyCalmOpen(true)} className="bg-rose-500 text-white px-3 md:px-6 py-2 md:py-3 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-200 dark:shadow-none hover:bg-rose-600 active:scale-95 transition-all hidden md:block">Calm Me Now</button>
             <button onClick={toggleTheme} className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white dark:bg-dark-accent shadow-sm border border-slate-100 dark:border-white/10 text-lg md:text-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all group">
              <span className="group-hover:rotate-12 transition-transform">{theme === 'light' ? '🌙' : '☀️'}</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative flex flex-col">
          <div className="flex-1 w-full p-4 md:p-8 overflow-y-auto custom-scrollbar flex flex-col">
            <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col pb-24 md:pb-4">
              {renderContent()}
            </div>
          </div>
        </div>

        {/* Floating Calm button — visible on mobile where header button is hidden */}
        <button
          onClick={() => setIsEmergencyCalmOpen(true)}
          className="fixed bottom-6 right-6 z-50 md:hidden bg-rose-500 text-white w-14 h-14 rounded-full shadow-2xl shadow-rose-300/40 flex items-center justify-center text-xl hover:bg-rose-600 active:scale-95 transition-all"
          aria-label="Calm Me Now"
        >
          🌬️
        </button>

        {isEmergencyCalmOpen && <EmergencyCalm onClose={() => setIsEmergencyCalmOpen(false)} />}
        {isDetoxOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl animate-popIn">
            <div className="bg-white dark:bg-dark-surface p-12 rounded-[4rem] max-w-lg w-full text-center shadow-2xl border border-white/20">
              <div className="text-7xl mb-8 animate-float">🌿</div>
              <h3 className="text-4xl font-bold font-brand mb-4 text-slate-800 dark:text-white leading-tight">Gently pause?</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xl font-medium leading-relaxed mb-10">Your session is secure. A 5-minute break can do wonders.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => {
                    setIsDetoxOpen(false);
                    // Restart the session timer after the break
                    if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
                    sessionTimerRef.current = window.setTimeout(() => setIsDetoxOpen(true), 20 * 60 * 1000);
                  }}
                  className="flex-1 bg-indigo-600 text-white py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                >
                  I'll take a break
                </button>
                <button onClick={() => setIsDetoxOpen(false)} className="px-8 py-5 text-slate-400 dark:text-slate-600 font-black uppercase tracking-widest hover:text-indigo-600 transition-colors">Continue</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
