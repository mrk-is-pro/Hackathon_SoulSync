
import React, { useState, useEffect } from 'react';

interface EmergencyCalmProps {
  onClose: () => void;
}

const EmergencyCalm: React.FC<EmergencyCalmProps> = ({ onClose }) => {
  const [step, setStep] = useState<'breathing' | 'grounding'>('breathing');
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [timer, setTimer] = useState(4);

  useEffect(() => {
    let interval: number;
    if (step === 'breathing') {
      interval = window.setInterval(() => {
        setTimer(t => {
          if (t <= 1) {
            if (phase === 'inhale') { setPhase('hold'); return 7; }
            if (phase === 'hold') { setPhase('exhale'); return 8; }
            if (phase === 'exhale') { setPhase('inhale'); return 4; }
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, phase]);

  const groundingSteps = [
    { label: "5 things you can SEE", icon: "👀" },
    { label: "4 things you can TOUCH", icon: "🤚" },
    { label: "3 things you can HEAR", icon: "👂" },
    { label: "2 things you can SMELL", icon: "👃" },
    { label: "1 thing you can TASTE", icon: "👅" }
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-slate-50 dark:bg-dark-base animate-popIn flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto">
      <button 
        onClick={onClose}
        className="absolute top-10 right-10 w-12 h-12 rounded-full bg-white dark:bg-dark-accent shadow-xl flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all z-[110]"
      >
        ✕
      </button>

      <div className="max-w-3xl w-full flex flex-col items-center gap-16 text-center">
        {step === 'breathing' ? (
          <div className="animate-popIn space-y-16 flex flex-col items-center">
            <div className="space-y-4">
              <h2 className="text-5xl font-bold font-brand text-slate-800 dark:text-white tracking-tight">Safe Place</h2>
              <p className="text-slate-400 dark:text-slate-500 font-medium text-xl uppercase tracking-widest">Just breathe. We are right here.</p>
            </div>

            <div className="relative w-80 h-80 flex items-center justify-center">
              <div className={`absolute inset-0 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 transition-all duration-[4s] ${phase === 'inhale' ? 'scale-150 opacity-100' : 'scale-100 opacity-50'}`}></div>
              <div className={`w-64 h-64 rounded-full border-[10px] border-white dark:border-white/10 shadow-2xl flex flex-col items-center justify-center z-10 transition-all duration-1000 ${phase === 'inhale' ? 'scale-[1.25] bg-indigo-50 dark:bg-indigo-950/40' : 'scale-100 bg-white dark:bg-dark-accent'}`}>
                <span className="text-5xl font-black text-indigo-600 dark:text-indigo-400 font-brand mb-2">{timer}</span>
                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 dark:text-slate-500">{phase}</span>
              </div>
            </div>

            <div className="flex gap-6">
              <button 
                onClick={() => setStep('grounding')}
                className="bg-white dark:bg-dark-accent px-10 py-5 rounded-[2rem] shadow-xl text-slate-600 dark:text-slate-300 font-black uppercase tracking-widest hover:scale-105 transition-all border border-slate-100 dark:border-white/5"
              >
                Focus Exercise
              </button>
            </div>
          </div>
        ) : (
          <div className="animate-popIn space-y-12 w-full max-w-2xl">
            <div className="space-y-4 mb-12">
              <h2 className="text-4xl font-bold font-brand text-slate-800 dark:text-white tracking-tight">5-4-3-2-1 Grounding</h2>
              <p className="text-slate-400 dark:text-slate-500 font-medium text-lg uppercase tracking-widest">Connect with your immediate surroundings</p>
            </div>

            <div className="space-y-4">
              {groundingSteps.map((s, idx) => (
                <div 
                  key={idx} 
                  className="bg-white dark:bg-dark-accent p-6 rounded-[2.5rem] flex items-center gap-8 shadow-sm border border-slate-50 dark:border-white/5 reveal reveal-visible"
                  style={{ transitionDelay: `${idx * 0.1}s` }}
                >
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-3xl shadow-inner">
                    {s.icon}
                  </div>
                  <p className="text-xl font-bold font-brand text-slate-700 dark:text-slate-200">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-6 justify-center pt-8">
              <button 
                onClick={() => setStep('breathing')}
                className="bg-white dark:bg-dark-accent px-10 py-5 rounded-[2rem] shadow-xl text-slate-600 dark:text-slate-300 font-black uppercase tracking-widest hover:scale-105 transition-all border border-slate-100 dark:border-white/5"
              >
                Back to Breath
              </button>
            </div>
          </div>
        )}

        <div className="space-y-6 pt-12">
           <p className="text-slate-300 dark:text-slate-700 font-black uppercase tracking-widest text-[9px]">Professional Support is always available</p>
           <div className="flex gap-4 justify-center">
             <a href="tel:988" className="bg-rose-500/10 dark:bg-rose-500/5 text-rose-500 px-6 py-3 rounded-2xl border border-rose-500/20 text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all">Call 988</a>
             <button onClick={onClose} className="text-slate-400 dark:text-slate-600 px-6 py-3 text-[10px] font-black uppercase tracking-widest hover:text-slate-600">I'm feeling better</button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyCalm;
