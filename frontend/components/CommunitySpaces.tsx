
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Mood, CommunityMessage } from '../types';
import { MOOD_CONFIG, COUNSELORS } from '../constants';
import { SoulSyncAPI } from '../services/api';

interface CommunitySpacesProps {
  onShare: () => void;
}

const GUIDE_WISDOM: Record<string, { counselorId: string; tip: string; action: string; toolId: string }> = {
  [Mood.SAD]: { counselorId: 'c1', tip: "Grief is love with nowhere to go. Let it flow without judgment today. Be gentle with your own heart.", action: "Soothe with Sound", toolId: '4' },
  [Mood.ANXIOUS]: { counselorId: 'c2', tip: "Anxiety is a messenger, often shouting too loudly. Your breath is the anchor that brings you home.", action: "Breathe with Us", toolId: '1' },
  [Mood.STRESSED]: { counselorId: 'c3', tip: "Stress is your body trying to protect you. Acknowledge the protection, then grant yourself permission to pause.", action: "Release in Journal", toolId: '2' },
  [Mood.LONELY]: { counselorId: 'c1', tip: "You are a part of a vast, breathing tapestry. Even in silence, you are seen and valued in this space.", action: "Find Affirmation", toolId: '3' },
  [Mood.ANGRY]: { counselorId: 'c2', tip: "Anger is energy asking for boundaries. Listen to what it's protecting before you decide how to act.", action: "Write it Out", toolId: '2' },
  [Mood.LOVE]: { counselorId: 'c1', tip: "Love is the ultimate frequency of healing. Whether for yourself or others, let it radiate today.", action: "Practice Affirmations", toolId: '3' },
  [Mood.HAPPY]: { counselorId: 'c2', tip: "Happiness is a garden that thrives on attention. Savor the warmth of this moment—you deserve it.", action: "Celebrate with Sound", toolId: '4' },
  [Mood.EXCITED]: { counselorId: 'c3', tip: "This spark is your inner fire. Channel this energy into something that reflects your authentic self.", action: "Journal the Vision", toolId: '2' },
  [Mood.MOTIVATED]: { counselorId: 'c2', tip: "Action is the antidote to stagnant thoughts. Follow your drive, but remember to breathe through the effort.", action: "Manifest in Journal", toolId: '2' }
};

const CommunitySpaces: React.FC<CommunitySpacesProps> = ({ onShare }) => {
  const availableMoods = useMemo(() => Object.values(Mood), []);
  const [selectedMood, setSelectedMood] = useState<Mood>(Mood.HAPPY);
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newMsg, setNewMsg] = useState('');
  const [echoes, setEchoes] = useState<Record<string, number>>({});

  // Sync with Backend on mood change
  useEffect(() => {
    const fetchMessages = async () => {
      setIsLoading(true);
      try {
        const data = await SoulSyncAPI.getCommunityMessages(selectedMood);
        setMessages(data);
      } catch (err) {
        console.error("Community fetch error", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMessages();
  }, [selectedMood]);

  const proMessage = useMemo(() => {
    const wisdom = GUIDE_WISDOM[selectedMood];
    const counselor = COUNSELORS.find(c => c.id === wisdom.counselorId);
    return {
      id: `pro-${selectedMood}`,
      user: counselor?.name || 'SoulSync Guide',
      text: wisdom.tip,
      mood: selectedMood,
      timestamp: new Date(),
      isProfessional: true,
      imageUrl: counselor?.imageUrl
    };
  }, [selectedMood]);

  const filteredMessages = useMemo(() => {
    return [proMessage, ...messages];
  }, [proMessage, messages]);

  const handleSend = useCallback(async () => {
    if (!newMsg.trim()) return;
    const msg: CommunityMessage = {
      id: Date.now().toString(),
      user: 'AnonymousSoul',
      text: newMsg,
      mood: selectedMood,
      timestamp: new Date(),
    };
    
    // Optimistic Update
    setMessages(prev => [msg, ...prev]);
    setNewMsg('');
    
    try {
      await SoulSyncAPI.postCommunityMessage(msg);
      onShare();
    } catch (err) {
      console.error("Failed to post message", err);
    }
  }, [newMsg, selectedMood, onShare]);

  const toggleEcho = (id: string, e: React.MouseEvent) => {
    setEchoes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    if ((window as any).triggerBurst) {
      (window as any).triggerBurst(e.clientX, e.clientY, MOOD_CONFIG[selectedMood].color.replace('text-', '').replace('600', '500'));
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex-shrink-0 flex items-center justify-center flex-wrap gap-2 p-3 bg-slate-100/50 dark:bg-dark-accent/40 rounded-[2.5rem] border border-slate-200/50 dark:border-white/5 backdrop-blur-md max-w-full">
        {availableMoods.map((mood) => (
          <button
            key={mood}
            onClick={() => setSelectedMood(mood as Mood)}
            className={`flex items-center gap-2 px-5 py-2 rounded-full transition-all duration-300 ${
              selectedMood === mood
                ? 'bg-white dark:bg-indigo-600 shadow-sm text-indigo-700 dark:text-white font-bold'
                : 'text-slate-500 dark:text-slate-400 hover:text-indigo-500'
            }`}
          >
            <span className="text-base">{MOOD_CONFIG[mood].icon}</span>
            <span className="text-[9px] font-black uppercase tracking-widest">{mood}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 flex flex-col bg-white dark:bg-dark-surface rounded-[3rem] shadow-2xl border border-slate-100 dark:border-white/5 overflow-hidden relative">
         <div className="absolute inset-0 opacity-5 pointer-events-none transition-all duration-1000" style={{ background: MOOD_CONFIG[selectedMood].aura }}></div>

        <div className="px-8 py-6 border-b border-slate-100 dark:border-white/5 bg-white/60 dark:bg-dark-surface/60 backdrop-blur-xl flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${MOOD_CONFIG[selectedMood].bg}`}>
              {MOOD_CONFIG[selectedMood].icon}
            </div>
            <div>
              <h2 className="text-xl font-bold font-brand text-slate-800 dark:text-slate-100">{selectedMood} Space</h2>
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Global Sanctuary Connection</p>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all ${isLoading ? 'bg-indigo-50 dark:bg-indigo-950 opacity-100' : 'bg-transparent opacity-0'}`}>
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
                <span className="text-[8px] font-black text-indigo-600 uppercase tracking-widest">Syncing</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-6 relative z-10 scrollbar-thin">
          {isLoading && messages.length === 0 ? (
            <div className="space-y-6">
                {[1,2,3].map(i => (
                    <div key={i} className="h-32 bg-slate-50 dark:bg-dark-accent/40 rounded-[2.5rem] animate-pulse"></div>
                ))}
            </div>
          ) : (
            filteredMessages.map((msg) => (
                <div key={msg.id} className="animate-pop-in">
                  <div className={`p-6 rounded-[2.5rem] transition-all duration-500 ${msg.isProfessional ? 'bg-indigo-50/50 dark:bg-indigo-900/20 border-2 border-indigo-100 dark:border-indigo-800/20 relative overflow-hidden group' : 'bg-slate-50 dark:bg-dark-accent/40 border border-transparent'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-dark-surface flex items-center justify-center overflow-hidden border border-slate-100 dark:border-white/5 shadow-sm">
                          {(msg as any).imageUrl ? (
                            <img src={(msg as any).imageUrl} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <span className="text-xs font-bold text-slate-400">{msg.isProfessional ? '✦' : msg.user.charAt(0)}</span>
                          )}
                        </div>
                        <div>
                          <span className={`text-[10px] font-black uppercase tracking-widest block ${msg.isProfessional ? 'text-indigo-600' : 'text-slate-500'}`}>
                            {msg.user}
                          </span>
                        </div>
                      </div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className={`leading-relaxed font-medium ${msg.isProfessional ? 'text-slate-800 dark:text-slate-100 text-lg italic border-l-4 border-indigo-400 pl-4 py-1' : 'text-slate-700 dark:text-slate-200'}`}>
                      {msg.text}
                    </p>
                    <div className="mt-4 flex justify-end">
                       <button 
                        onClick={(e) => toggleEcho(msg.id, e)}
                        className={`px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${echoes[msg.id] ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-indigo-600'}`}
                       >
                         ✨ {msg.isProfessional ? 'Deep Resonance' : 'Send Light'} {echoes[msg.id] > 0 && `(${echoes[msg.id]})`}
                       </button>
                    </div>
                  </div>
                </div>
              ))
          )}
        </div>

        <div className="p-8 border-t border-slate-100 dark:border-white/5 bg-white/80 dark:bg-dark-surface/80 backdrop-blur-2xl z-20">
          <div className="max-w-4xl mx-auto flex gap-4">
            <input
              type="text"
              value={newMsg}
              onChange={(e) => setNewMsg(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={`Share your heart in the ${selectedMood} Space...`}
              className="flex-1 bg-white dark:bg-dark-accent border border-slate-200 dark:border-white/10 rounded-2xl px-6 py-4 text-slate-700 dark:text-white focus:outline-none focus:ring-4 ring-indigo-500/10 shadow-inner"
            />
            <button
              onClick={handleSend}
              disabled={!newMsg.trim()}
              className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl disabled:opacity-50 hover:scale-105 active:scale-95 transition-all"
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunitySpaces;
