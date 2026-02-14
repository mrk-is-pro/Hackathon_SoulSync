
import React, { useState, useMemo, useEffect } from 'react';
import { MoodLogEntry, UserStats, Badge, Mood } from '../types';
import { BADGES, CONTRIBUTING_FACTORS, MOOD_CONFIG } from '../constants';
import PlantVisual from './PlantVisual';

interface ProfileProgressProps {
  stats: UserStats;
  moodLogs: MoodLogEntry[];
  onLogMood: (entry: Omit<MoodLogEntry, 'id' | 'timestamp'>) => void;
}

const ProfileProgress: React.FC<ProfileProgressProps> = ({ stats, moodLogs, onLogMood }) => {
  const [score, setScore] = useState(5);
  const [selectedFactors, setSelectedFactors] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [showLogForm, setShowLogForm] = useState(false);
  const [milestoneMsg, setMilestoneMsg] = useState<string | null>(null);

  useEffect(() => {
    // Check for growth milestones and show encouragement
    const xp = stats.points;
    if (xp > 0 && xp % 100 === 0) {
      setMilestoneMsg("Your consistency is helping you grow. Every step counts.");
      const timer = setTimeout(() => setMilestoneMsg(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [stats.points]);

  const toggleFactor = (factor: string) => {
    setSelectedFactors(prev => 
      prev.includes(factor) ? prev.filter(f => f !== factor) : [...prev, factor]
    );
  };

  const handleLog = (e: React.MouseEvent) => {
    onLogMood({ score, factors: selectedFactors, note });
    setShowLogForm(false);
    setSelectedFactors([]);
    setNote('');
    setScore(5);
    if ((window as any).triggerBurst) {
      (window as any).triggerBurst(e.clientX, e.clientY, '#6366f1');
    }
  };

  const insights = useMemo(() => {
    if (moodLogs.length === 0) return null;

    const scores = moodLogs.map(l => l.score);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    const factorCounts: Record<string, number> = {};
    moodLogs.forEach(l => l.factors.forEach(f => {
      factorCounts[f] = (factorCounts[f] || 0) + 1;
    }));
    const topFactor = Object.entries(factorCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

    const factorAverages: Record<string, { total: number, count: number }> = {};
    moodLogs.forEach(l => {
      l.factors.forEach(f => {
        if (!factorAverages[f]) factorAverages[f] = { total: 0, count: 0 };
        factorAverages[f].total += l.score;
        factorAverages[f].count += 1;
      });
    });

    const patterns = Object.entries(factorAverages)
      .map(([factor, stats]) => ({ factor, avg: stats.total / stats.count }))
      .sort((a, b) => b.avg - a.avg);

    return {
      avgScore: avgScore.toFixed(1),
      topFactor,
      bestFactor: patterns[0]?.factor,
      worstFactor: patterns[patterns.length - 1]?.factor,
    };
  }, [moodLogs]);

  const plantMeta = useMemo(() => {
    const xp = stats.points;
    if (xp >= 1500) return { name: "Ancient Guardian", desc: "A majestic anchor for your digital sanctuary." };
    if (xp >= 700) return { name: "Eternal Bloom", desc: "Resilience in every shimmering leaf." };
    if (xp >= 300) return { name: "Rising Stem", desc: "Strong and reaching for the morning light." };
    if (xp >= 100) return { name: "Caring Sprout", desc: "A delicate beginning, full of promise." };
    return { name: "Dreaming Seed", desc: "Potential and peace are resting here." };
  }, [stats.points]);

  const weeklyTrend = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en-US', { weekday: 'short' });
    });

    const scoresByDay = Array(7).fill(0);
    const countsByDay = Array(7).fill(0);

    moodLogs.forEach(log => {
      const logDate = new Date(log.timestamp);
      const diff = Math.floor((new Date().getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diff < 7) {
        const index = 6 - diff;
        scoresByDay[index] += log.score;
        countsByDay[index] += 1;
      }
    });

    return last7Days.map((day, i) => ({
      day,
      average: countsByDay[i] > 0 ? scoresByDay[i] / countsByDay[i] : null
    }));
  }, [moodLogs]);

  return (
    <div className="space-y-12 pb-32 transition-all duration-1000 relative min-h-full">
      
      {/* AMBIENT BACKGROUND PLANT - Subtly present */}
      <div className="fixed inset-0 pointer-events-none -z-10 flex items-center justify-center opacity-20 overflow-hidden">
        <PlantVisual points={stats.points} size="full" className="scale-[2.2] translate-y-40 blur-[4px] transition-all duration-[5000ms]" />
      </div>

      {/* MILESTONE OVERLAY */}
      {milestoneMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-white/80 dark:bg-dark-accent/80 backdrop-blur-xl px-10 py-4 rounded-full border border-emerald-100 dark:border-emerald-900/30 shadow-2xl z-[60] animate-pop-in">
          <p className="text-emerald-700 dark:text-emerald-400 font-brand font-bold text-lg flex items-center gap-3">
            <span>🌿</span> {milestoneMsg}
          </p>
        </div>
      )}

      {/* 1. GROWTH CENTERPIECE - The Heart of the Profile */}
      <div className="flex flex-col items-center justify-center py-12 md:py-20 reveal reveal-visible">
          {/* Main Integrated Plant Animation Container */}
          <div className="relative group mb-12">
            {/* Sacred Circle Glow */}
            <div className="absolute inset-0 bg-indigo-500/10 dark:bg-indigo-400/5 rounded-full blur-[60px] animate-pulse-slow"></div>
            
            {/* The Actual Plant Animation */}
            <div className="relative z-10 w-64 h-64 md:w-96 md:h-96 flex items-center justify-center bg-white/20 dark:bg-white/5 backdrop-blur-md rounded-full border border-white/40 dark:border-white/5 shadow-2xl transition-all duration-1000 hover:scale-105">
              <PlantVisual points={stats.points} size="lg" className="scale-125" />
            </div>

            {/* Floating Level Marker */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-indigo-600 text-white rounded-full font-black text-xs uppercase tracking-[0.3em] shadow-xl z-20">
              Lvl {Math.floor(stats.points / 1000) + 1}
            </div>
          </div>

          {/* HUD - Minimalist Text Block */}
          <div className="px-12 py-6 bg-white/40 dark:bg-dark-surface/40 backdrop-blur-3xl rounded-[3.5rem] shadow-2xl border border-white/20 dark:border-white/5 flex flex-col items-center gap-2 group transition-all duration-700 hover:scale-105">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-500/80 dark:text-indigo-400/80">Evolving Presence</p>
            <h3 className="text-4xl md:text-5xl font-bold font-brand text-slate-800 dark:text-white tracking-tighter">{plantMeta.name}</h3>
            <div className="w-16 h-1 bg-gradient-to-r from-emerald-400 to-indigo-500 rounded-full mt-3"></div>
          </div>
          <p className="mt-8 text-xl md:text-2xl text-slate-500 dark:text-slate-400 italic font-medium max-w-lg text-center leading-relaxed font-brand opacity-80 px-6">
            "{plantMeta.desc}"
          </p>
      </div>

      {/* 2. STATS - Floating glass cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        <div className="bg-gradient-to-br from-indigo-600/90 to-indigo-800/90 backdrop-blur-xl p-10 rounded-[4rem] text-white shadow-2xl border border-white/10 flex flex-col justify-between group hover:scale-[1.03] transition-all duration-700 reveal">
          <div>
            <div className="flex justify-between items-center mb-8">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-100/70">Growth Essence</span>
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl animate-float">✨</div>
            </div>
            <h3 className="text-7xl font-bold font-brand tracking-tighter mb-2">{stats.points.toLocaleString()}</h3>
            <p className="text-indigo-50 text-sm font-bold tracking-tight opacity-70 uppercase tracking-widest">Total XP</p>
          </div>
          <div className="mt-10">
            <div className="w-full bg-black/20 h-3 rounded-full overflow-hidden backdrop-blur-sm shadow-inner">
              <div className="bg-white h-full transition-all duration-1000 ease-out" style={{ width: `${(stats.points % 1000) / 10}%` }}></div>
            </div>
            <p className="text-[10px] mt-4 text-indigo-50 uppercase tracking-[0.3em] font-black opacity-80 text-center">Journey to Evolution</p>
          </div>
        </div>

        <div className="glass-surface p-10 rounded-[4rem] flex flex-col justify-between group hover:scale-[1.03] transition-all duration-700 reveal" style={{ transitionDelay: '0.1s' }}>
          <div className="flex justify-between items-center mb-6">
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 dark:text-slate-500">Unbroken Rhythm</span>
             <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center text-2xl animate-pulse">🔥</div>
          </div>
          <h3 className="text-7xl font-bold text-slate-800 dark:text-slate-100 font-brand tracking-tighter">{stats.streak} <span className="text-3xl font-medium text-slate-400">Days</span></h3>
          <p className="text-sm text-orange-600 dark:text-orange-400 font-bold mt-4 tracking-tight bg-orange-50 dark:bg-orange-950/20 inline-block px-5 py-2 rounded-full self-start">Steady Presence</p>
        </div>

        <div className="glass-surface p-10 rounded-[4rem] flex flex-col justify-between group hover:scale-[1.03] transition-all duration-700 reveal" style={{ transitionDelay: '0.2s' }}>
          <div className="flex justify-between items-center mb-6">
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 dark:text-slate-500">Sacred Milestones</span>
             <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-2xl group-hover:rotate-12 transition-all">🏆</div>
          </div>
          <h3 className="text-7xl font-bold text-slate-800 dark:text-slate-100 font-brand tracking-tighter">{stats.badges.length}<span className="text-3xl font-medium text-slate-400"> / {BADGES.length}</span></h3>
          <p className="text-sm text-emerald-600 dark:text-emerald-400 font-bold mt-4 tracking-tight bg-emerald-50 dark:bg-emerald-950/20 inline-block px-5 py-2 rounded-full self-start">Inner Wisdom</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
        <div className="lg:col-span-7 space-y-10">
          <div className="glass-surface p-12 rounded-[4rem] relative overflow-hidden reveal">
            <div className="flex justify-between items-center mb-12 relative z-10">
              <div>
                <h3 className="text-3xl font-bold font-brand text-slate-800 dark:text-slate-100">Daily Reflection</h3>
                <p className="text-slate-400 dark:text-slate-500 text-sm font-bold mt-1 uppercase tracking-widest">Pen your emotional journey</p>
              </div>
              {!showLogForm && (
                <button 
                  onClick={() => setShowLogForm(true)}
                  className="bg-indigo-600 text-white px-10 py-5 rounded-[2rem] text-sm font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl"
                >
                  New Insight
                </button>
              )}
            </div>

            {showLogForm ? (
              <div className="space-y-12 relative z-10 pop-in animate-popIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="px-4">
                    <div className="flex justify-between text-[10px] font-black text-slate-400 dark:text-slate-600 mb-8 uppercase tracking-[0.5em]">
                      <span>CALM</span>
                      <span>INTENSE</span>
                    </div>
                    <div className="relative pt-6">
                      <input 
                        type="range" min="1" max="10" value={score} 
                        onChange={(e) => setScore(parseInt(e.target.value))}
                        className="w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-600 shadow-inner"
                      />
                      <div className="flex justify-between px-2 mt-8">
                        {[1,2,3,4,5,6,7,8,9,10].map(n => (
                          <span key={n} className={`text-xs font-black transition-all duration-300 ${score === n ? 'text-indigo-600 scale-150' : 'text-slate-300 dark:text-slate-700'}`}>{n}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-center text-8xl mt-12 font-black font-brand text-indigo-600 dark:text-indigo-500 transition-all duration-500">{score}</div>
                  </div>

                  <div className="pt-4">
                    <p className="text-xs font-black text-slate-500 mb-8 uppercase tracking-[0.2em] text-center md:text-left">Life Dimensions</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                      {CONTRIBUTING_FACTORS.map(f => (
                        <button
                          key={f}
                          onClick={() => toggleFactor(f)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 ${
                            selectedFactors.includes(f) 
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none' 
                            : 'bg-white dark:bg-dark-accent text-slate-500 border border-slate-100 dark:border-white/5 hover:border-indigo-200 hover:text-indigo-600'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Reflective Notes</p>
                  <div className="relative group">
                    <div className="absolute left-10 top-0 bottom-0 w-[2px] bg-rose-200 dark:bg-rose-900/40 z-10"></div>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Speak your truth..."
                      className="w-full min-h-[300px] p-12 pl-16 rounded-[2.5rem] text-lg font-medium text-slate-700 dark:text-slate-200 leading-[32px] focus:outline-none transition-all shadow-inner
                        bg-white/50 dark:bg-dark-base/50
                        border border-slate-200 dark:border-white/5
                        placeholder:text-slate-300 dark:placeholder:text-slate-600"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-6 pt-8">
                  <button 
                    onClick={handleLog}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-6 rounded-[2.25rem] font-black uppercase tracking-widest shadow-2xl hover:scale-105 transition-all"
                  >
                    Seal Insight
                  </button>
                  <button 
                    onClick={() => { setShowLogForm(false); setNote(''); setSelectedFactors([]); }}
                    className="px-10 py-6 text-slate-400 dark:text-slate-600 font-black uppercase tracking-widest hover:text-slate-800 transition-colors"
                  >
                    Discard
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8 relative z-10">
                {moodLogs.length > 0 ? (
                    moodLogs.slice(-4).reverse().map((log, idx) => (
                      <div key={log.id} className="flex items-start gap-8 p-10 rounded-[3rem] bg-white/40 dark:bg-dark-accent/40 backdrop-blur-md border border-white/20 dark:border-white/5 hover:border-indigo-100 transition-all duration-700 shadow-sm group hover:-translate-y-1" style={{ transitionDelay: `${idx * 0.1}s` }}>
                        <div className="w-16 h-16 rounded-[1.75rem] bg-indigo-50 dark:bg-indigo-900/30 shadow-inner flex-shrink-0 flex items-center justify-center text-3xl font-black text-indigo-600 dark:text-indigo-400 transition-transform group-hover:scale-110">
                          {log.score}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-xl font-bold text-slate-800 dark:text-slate-100 font-brand">
                              {new Date(log.timestamp).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                            </p>
                            <div className="flex flex-wrap justify-end gap-1.5">
                              {log.factors.map(f => (
                                  <span key={f} className="text-[9px] font-black bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-slate-400 dark:text-slate-500 uppercase tracking-widest">{f}</span>
                              ))}
                            </div>
                          </div>
                          {log.note && (
                            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed line-clamp-2 italic">
                              "{log.note}"
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                ) : (
                    <div className="py-24 text-center border-4 border-dashed border-slate-100 dark:border-white/5 rounded-[4rem]">
                        <p className="text-7xl mb-8 opacity-20 grayscale">🌱</p>
                        <p className="text-slate-400 font-brand text-2xl font-medium">Your sanctuary awaits your first light.</p>
                        <p className="text-[10px] text-slate-300 mt-4 font-black uppercase tracking-[0.5em]">Log your mood to begin</p>
                    </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-10">
            <div className="glass-surface p-12 rounded-[4rem] reveal" style={{ transitionDelay: '0.1s' }}>
                <h3 className="text-2xl font-bold font-brand text-slate-800 dark:text-white mb-10">Inner Intelligence</h3>
                {insights ? (
                  <div className="space-y-10">
                     <div className="grid grid-cols-2 gap-6">
                        <div className="bg-slate-50 dark:bg-dark-accent p-8 rounded-[2.5rem] text-center border border-white/10 shadow-inner">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Average Flow</p>
                           <p className="text-5xl font-bold font-brand text-indigo-600 dark:text-indigo-400">{insights.avgScore}</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-dark-accent p-8 rounded-[2.5rem] text-center border border-white/10 shadow-inner">
                           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Primary Factor</p>
                           <p className="text-xl font-bold font-brand text-slate-700 dark:text-slate-200">{insights.topFactor || "N/A"}</p>
                        </div>
                     </div>

                     <div className="bg-emerald-50/40 dark:bg-emerald-950/20 p-10 rounded-[3rem] border border-emerald-100/30 dark:border-emerald-900/30 transition-all duration-700 hover:scale-[1.02]">
                        <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                           <span className="text-xl animate-bounce">🌱</span> Personalized Insight
                        </p>
                        <p className="text-slate-700 dark:text-slate-200 text-lg font-medium leading-relaxed font-brand">
                          Your evolution feels most vibrant on days you prioritize <span className="text-emerald-600 dark:text-emerald-400 font-bold underline decoration-wavy underline-offset-4">{insights.bestFactor}</span>.
                        </p>
                     </div>
                  </div>
                ) : (
                  <div className="py-12 text-center opacity-40">
                    <p className="text-lg font-medium font-brand italic">Continue your journey to unlock deep intelligence.</p>
                  </div>
                )}
            </div>

            <div className="glass-surface p-12 rounded-[4rem] flex flex-col reveal" style={{ transitionDelay: '0.2s' }}>
                <h3 className="text-2xl font-bold font-brand text-slate-800 dark:text-white mb-12">Weekly Resonance</h3>
                <div className="flex-1 flex items-end justify-between h-56 px-4 gap-4">
                    {weeklyTrend.map((data, i) => (
                    <div key={i} className="flex flex-col items-center gap-6 flex-1 group">
                        <div className="relative w-full h-full flex flex-col justify-end">
                            <div 
                                className="w-full bg-gradient-to-t from-indigo-500 via-indigo-400 to-indigo-300 dark:from-indigo-700 dark:via-indigo-600 dark:to-indigo-500 rounded-[2rem] transition-all duration-1000 ease-out shadow-lg group-hover:scale-110"
                                style={{ height: data.average ? `${data.average * 10}%` : '16px' }}
                            ></div>
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-widest text-center">{data.day}</span>
                    </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileProgress;
