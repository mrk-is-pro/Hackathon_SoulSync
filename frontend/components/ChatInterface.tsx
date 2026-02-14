
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { getGeminiResponseStream } from '../services/gemini';

interface ChatInterfaceProps {
  onInteraction: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onInteraction }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: "You've entered a space of absolute safety. Take a deep breath. I'm SoulSync, your mirror and companion. What thoughts are flickering through your mind right now?",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isTyping, isStreaming]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    const userMsgId = Date.now().toString();
    const aiMsgId = (Date.now() + 1).toString();
    const currentInput = input;

    const userMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text: currentInput,
      timestamp: new Date(),
    };

    const aiPlaceholder: Message = {
      id: aiMsgId,
      sender: 'ai',
      text: '',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg, aiPlaceholder]);
    setInput('');
    setIsStreaming(true);
    onInteraction();

    const history = messages.slice(-10).map(m => ({
        role: m.sender === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: m.text }]
    }));

    try {
      setIsTyping(true);
      await getGeminiResponseStream(
        currentInput,
        history,
        (chunkText: string) => {
          setIsTyping(false);
          setMessages(prev => prev.map(msg =>
            msg.id === aiMsgId ? { ...msg, text: msg.text + chunkText } : msg
          ));
        }
      );
    } catch (error) {
      console.error("Gemini Stream Error:", error);
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId 
          ? { ...msg, text: "I'm still here, but my connection flickered. Please know I'm listening—could you try sharing that again?" } 
          : msg
      ));
    } finally {
      setIsTyping(false);
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full glass-surface shadow-2xl rounded-[2.5rem] overflow-hidden border-white/50 dark:border-white/5 reveal transition-all duration-700">
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-400 p-6 text-white flex items-center justify-between relative flex-shrink-0">
        <div className="absolute top-0 right-0 p-6 opacity-10">
            <svg width="80" height="80" viewBox="0 0 100 100" className="fill-current animate-spin-slow">
                <circle cx="50" cy="50" r="40" stroke="white" strokeWidth="2" fill="none" strokeDasharray="10 5" />
            </svg>
        </div>
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-[1.25rem] bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-lg border border-white/20">
            🕊️
          </div>
          <div>
            <h2 className="text-xl font-bold font-brand tracking-tight leading-none">AI Companion</h2>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-pulse"></span>
              <p className="text-[9px] text-indigo-50 font-black uppercase tracking-widest opacity-80">Sync Active</p>
            </div>
          </div>
        </div>
        
        <button 
          onClick={() => setMessages([messages[0]])}
          className="relative z-10 text-[8px] bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-all border border-white/20 font-black uppercase tracking-widest"
        >
          Reset Session
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 md:px-10 space-y-6 bg-white/30 dark:bg-dark-base/30 custom-scrollbar">
        {messages.map((msg, index) => (
          msg.text && (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} transition-all duration-500`}
            >
              <div
                className={`max-w-[85%] md:max-w-[70%] rounded-[2rem] px-6 py-4 shadow-sm group transition-all duration-500 ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-tr-none'
                    : 'bg-white dark:bg-dark-accent text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-white/5 rounded-tl-none'
                }`}
              >
                <p className="text-base md:text-lg leading-relaxed whitespace-pre-wrap font-medium tracking-tight">
                    {msg.text}
                </p>
                <div className={`mt-2 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <span className={`text-[7px] font-black uppercase tracking-widest opacity-40`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          )
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-dark-accent border border-slate-50 dark:border-white/5 rounded-[1.5rem] rounded-tl-none px-6 py-4 flex gap-1.5 items-center shadow-sm">
              <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 bg-white/60 dark:bg-dark-surface/60 border-t border-slate-200/50 dark:border-white/5 flex-shrink-0">
        <div className={`flex gap-3 bg-white dark:bg-dark-accent p-2 rounded-[2rem] shadow-inner transition-all border dark:border-white/5 ${isStreaming ? 'opacity-50 pointer-events-none' : 'focus-within:ring-4 ring-indigo-500/5'}`}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isStreaming ? "Listening..." : "Share what's on your heart..."}
            className="flex-1 bg-transparent border-none focus:outline-none px-5 py-3 text-base font-medium text-slate-700 dark:text-slate-100"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            className="bg-indigo-600 text-white w-12 h-12 rounded-[1.25rem] flex items-center justify-center hover:bg-indigo-700 transition-all shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            {isStreaming ? (
              <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
