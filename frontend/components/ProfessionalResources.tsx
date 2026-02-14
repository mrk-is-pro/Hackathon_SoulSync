
import React, { useState, useMemo } from 'react';
import { COUNSELORS } from '../constants';
import { Counselor } from '../types';

const ProfessionalResources: React.FC = () => {
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);
  const [bookingStep, setBookingStep] = useState<'browse' | 'schedule' | 'success'>('browse');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [modality, setModality] = useState<'video' | 'audio' | 'chat'>('video');

  const timeSlots = ['09:00 AM', '10:30 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:30 PM'];

  const nextSevenDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return {
        full: d.toISOString().split('T')[0],
        display: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        num: d.getDate()
      };
    });
  }, []);

  const handleBook = () => {
    if (selectedSlot && selectedCounselor) {
      setBookingStep('success');
      if ((window as any).triggerBurst) {
        (window as any).triggerBurst(undefined, undefined, '#10b981');
      }
    }
  };

  const resetBooking = () => {
    setBookingStep('browse');
    setSelectedCounselor(null);
    setSelectedSlot(null);
  };

  return (
    <div className="space-y-10 pb-24 transition-all duration-1000">
      {/* Emergency Guidance Header */}
      <div className="bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-100 dark:border-rose-900/20 p-8 rounded-[3rem] flex flex-col md:flex-row items-center gap-8 group transition-all duration-500 reveal reveal-visible">
        <div className="text-7xl group-hover:scale-110 transition-transform animate-pulse">🚨</div>
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-rose-800 dark:text-rose-400 font-black font-brand text-2xl mb-2 uppercase tracking-tight">Direct Support Required?</h3>
          <p className="text-rose-600/80 dark:text-rose-300/60 text-base mb-6 leading-relaxed font-medium">
            You are deeply valued. If your path feels too steep right now, these professional hands are ready to reach back.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <a href="tel:988" className="flex items-center justify-between bg-white dark:bg-dark-accent px-6 py-5 rounded-[2rem] border border-rose-200 dark:border-rose-900/40 hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all group/btn">
              <div>
                <p className="font-black text-rose-800 dark:text-rose-400 uppercase tracking-widest text-xs">988 Lifeline</p>
                <p className="text-[10px] text-rose-500 dark:text-rose-500/60 font-bold">AVAILABLE 24/7</p>
              </div>
              <span className="text-2xl group-hover/btn:scale-125 transition-transform">📞</span>
            </a>
            <div className="flex items-center justify-between bg-white dark:bg-dark-accent px-6 py-5 rounded-[2rem] border border-rose-200 dark:border-rose-900/40 group/btn">
              <div>
                <p className="font-black text-rose-800 dark:text-rose-400 uppercase tracking-widest text-xs">Crisis Text</p>
                <p className="text-[10px] text-rose-500 dark:text-rose-500/60 font-bold">TEXT HOME TO 741741</p>
              </div>
              <span className="text-2xl group-hover/btn:scale-125 transition-transform">📱</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Flow */}
      <div className="glass-surface p-12 rounded-[4rem] min-h-[600px] flex flex-col relative overflow-hidden transition-all duration-700 reveal reveal-visible">
        {bookingStep === 'browse' && (
          <div className="animate-popIn">
            <h2 className="text-3xl font-bold font-brand text-slate-800 dark:text-slate-100 mb-10 tracking-tight">Expert Guides</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {COUNSELORS.map((c) => (
                <div key={c.id} className="bg-white dark:bg-dark-accent p-8 rounded-[3rem] group flex flex-col h-full border border-slate-50 dark:border-white/5 shadow-sm hover:shadow-xl transition-all duration-500">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="relative">
                      <img src={c.imageUrl} alt={c.name} className="w-20 h-20 rounded-[2rem] object-cover border-4 border-white dark:border-white/10 shadow-xl group-hover:scale-105 transition-transform" />
                      <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 border-white dark:border-dark-accent shadow-md ${c.status === 'online' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                    </div>
                    <div>
                      <h4 className="font-bold text-xl font-brand text-slate-800 dark:text-slate-100 tracking-tight">{c.name}</h4>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-black uppercase tracking-widest mt-1">{c.specialty}</p>
                    </div>
                  </div>
                  <p className="text-base text-slate-500 dark:text-slate-400 mb-10 font-medium leading-relaxed italic flex-1">
                    "{c.bio}"
                  </p>
                  <button 
                    onClick={() => { setSelectedCounselor(c); setBookingStep('schedule'); }}
                    className="w-full bg-slate-50 dark:bg-dark-surface/50 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-indigo-700 dark:text-indigo-400 hover:text-white font-black py-5 rounded-[2.25rem] border border-slate-100 dark:border-white/5 transition-all text-xs uppercase tracking-widest shadow-sm hover:shadow-xl ripple-btn"
                  >
                    Schedule Resonance
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {bookingStep === 'schedule' && selectedCounselor && (
          <div className="animate-popIn flex flex-col h-full">
            <div className="flex items-center justify-between mb-12">
              <button 
                onClick={() => setBookingStep('browse')}
                className="text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-2 font-black uppercase tracking-widest text-[10px] transition-colors"
              >
                ← Back to Guides
              </button>
              <h2 className="text-2xl font-bold font-brand text-slate-800 dark:text-slate-100">Reserve a Session</h2>
              <div className="w-20"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 flex-1">
              <div className="space-y-12">
                <div className="flex items-center gap-8 p-8 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-[3rem] border border-indigo-100/50 dark:border-indigo-900/30">
                  <img src={selectedCounselor.imageUrl} className="w-24 h-24 rounded-[2rem] object-cover shadow-xl" alt="" />
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white font-brand">{selectedCounselor.name}</h3>
                    <p className="text-indigo-600 dark:text-indigo-400 font-black text-[10px] uppercase tracking-[0.2em]">{selectedCounselor.specialty}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Modality</p>
                  <div className="grid grid-cols-3 gap-4">
                    {(['video', 'audio', 'chat'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setModality(m)}
                        className={`py-6 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3 ${
                          modality === m 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl' 
                            : 'bg-white dark:bg-dark-accent text-slate-500 border-slate-100 dark:border-white/5 hover:border-indigo-100'
                        }`}
                      >
                        <span className="text-2xl">{m === 'video' ? '📹' : m === 'audio' ? '📞' : '💬'}</span>
                        <span className="text-[9px] font-black uppercase tracking-widest">{m}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-12">
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Choose Date</p>
                  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    {nextSevenDays.map((d) => (
                      <button
                        key={d.full}
                        onClick={() => setSelectedDate(d.full)}
                        className={`flex-shrink-0 w-20 h-28 rounded-[2rem] border-2 flex flex-col items-center justify-center transition-all ${
                          selectedDate === d.full 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl' 
                            : 'bg-white dark:bg-dark-accent text-slate-500 border-slate-100 dark:border-white/5'
                        }`}
                      >
                        <span className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60">{d.day}</span>
                        <span className="text-2xl font-bold font-brand">{d.num}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Available Slots</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-5 rounded-[1.75rem] border-2 text-xs font-black transition-all ${
                          selectedSlot === slot 
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl' 
                            : 'bg-white dark:bg-dark-accent text-slate-500 border-slate-100 dark:border-white/5 hover:border-indigo-100'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  disabled={!selectedSlot}
                  onClick={handleBook}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-6 rounded-[2.5rem] font-black uppercase tracking-[0.2em] shadow-2xl disabled:opacity-50 disabled:grayscale transition-all hover:scale-[1.02] active:scale-95 ripple-btn"
                >
                  Confirm Appointment
                </button>
              </div>
            </div>
          </div>
        )}

        {bookingStep === 'success' && selectedCounselor && (
          <div className="animate-popIn flex flex-col items-center justify-center text-center py-20">
            <div className="w-40 h-40 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center text-8xl mb-12 shadow-inner animate-float">
              🌱
            </div>
            <h3 className="text-5xl font-bold font-brand text-slate-800 dark:text-white mb-6">Resonance Scheduled</h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto text-xl leading-relaxed mb-12 font-medium">
              You've taken a beautiful step toward healing. Your session with <span className="text-indigo-600 dark:text-indigo-400 font-bold">{selectedCounselor.name}</span> is confirmed.
            </p>
            
            <div className="bg-slate-50 dark:bg-dark-accent p-10 rounded-[3.5rem] border border-slate-100 dark:border-white/5 w-full max-w-md shadow-sm mb-12">
              <div className="flex justify-between mb-4">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Time</span>
                <span className="text-sm font-bold text-slate-800 dark:text-white">{new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} @ {selectedSlot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Modality</span>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{modality} Session</span>
              </div>
            </div>

            <button 
              onClick={resetBooking}
              className="px-16 py-6 bg-indigo-600 text-white rounded-[2.5rem] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all ripple-btn"
            >
              Return to Sanctuary
            </button>
            <p className="mt-8 text-[10px] text-slate-300 dark:text-slate-600 font-black uppercase tracking-[0.3em]">Encrypted • Verified • Private</p>
          </div>
        )}

        {/* Dynamic Glow Background Decorations */}
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-rose-500/5 rounded-full blur-[100px] pointer-events-none"></div>
      </div>

      {/* Safety & Ethics Banner */}
      <div className="p-10 text-center opacity-60">
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium italic">
          SoulSync verified partners are licensed professionals bound by HIPAA and ethical guidelines. <br/>
          Your journey is strictly confidential and protected by high-level encryption.
        </p>
      </div>
    </div>
  );
};

export default ProfessionalResources;
