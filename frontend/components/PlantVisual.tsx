
import React from 'react';

interface PlantVisualProps {
  points: number;
  className?: string;
  size?: 'sm' | 'lg' | 'full';
}

const PlantVisual: React.FC<PlantVisualProps> = ({ points, className = '', size = 'lg' }) => {
  const getStage = () => {
    if (points >= 1500) return 4; // Ancient
    if (points >= 700) return 3;  // Blooming
    if (points >= 300) return 2;  // Growing
    if (points >= 100) return 1;  // Sprout
    return 0; // Seed
  };

  const stage = getStage();
  const dimensions = size === 'sm' ? 'w-20 h-20' : size === 'lg' ? 'w-72 h-72' : 'w-full h-full';

  return (
    <div className={`relative flex items-center justify-center transition-all duration-1000 ${dimensions} ${className}`}>
      {/* Dynamic Background Glow */}
      <div className={`absolute inset-0 rounded-full blur-[80px] transition-all duration-1000 animate-soul-glow ${
        stage === 0 ? 'bg-indigo-500/20' : 
        stage === 1 ? 'bg-emerald-500/20' :
        stage === 2 ? 'bg-teal-500/20' :
        stage === 3 ? 'bg-rose-500/20' : 'bg-violet-500/20'
      }`} />

      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl relative z-10 transition-all duration-1000">
        {/* Ground / Base Line */}
        <path d="M60,180 Q100,175 140,180" stroke="currentColor" strokeWidth="2" fill="none" className="text-slate-300 dark:text-slate-700 opacity-30" />

        {/* Seed Stage */}
        {stage === 0 && (
          <g className="animate-gentle-breath origin-center">
            <defs>
              <radialGradient id="seedGradient">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#4f46e5" />
              </radialGradient>
            </defs>
            <circle cx="100" cy="170" r="10" fill="url(#seedGradient)" className="animate-pulse" />
            <circle cx="100" cy="170" r="15" fill="none" stroke="#818cf8" strokeWidth="1" strokeDasharray="4 4" className="animate-spin-slow opacity-40" />
          </g>
        )}

        {/* Sprout Stage */}
        {stage >= 1 && (
          <g className="animate-sway origin-bottom">
            {/* Main Stem */}
            <path 
              d="M100,180 Q100,140 105,120" 
              stroke="#059669" 
              strokeWidth="4" 
              fill="none" 
              strokeLinecap="round" 
              className="transition-all duration-1000"
            />
            {/* First Leaves */}
            <path 
              d="M105,120 Q125,110 140,120 Q125,135 105,120" 
              fill="#10b981" 
              className="animate-leaf-sway origin-left"
            />
            <path 
              d="M105,120 Q85,110 70,120 Q85,135 105,120" 
              fill="#34d399" 
              className="animate-leaf-sway origin-right [animation-delay:0.5s]"
            />
          </g>
        )}

        {/* Growing Stage additions */}
        {stage >= 2 && (
          <g className="animate-sway origin-bottom [animation-delay:-1.5s]">
            <path 
              d="M100,180 Q95,130 85,90" 
              stroke="#047857" 
              strokeWidth="5" 
              fill="none" 
              strokeLinecap="round" 
            />
            <path 
              d="M85,90 Q65,80 50,100 Q70,110 85,90" 
              fill="#059669" 
              className="animate-leaf-sway origin-right [animation-delay:1s]"
            />
          </g>
        )}

        {/* Blooming Stage additions */}
        {stage >= 3 && (
          <g className="animate-sway origin-bottom [animation-delay:-3s]">
            <path 
              d="M100,180 Q110,100 130,50" 
              stroke="#065f46" 
              strokeWidth="3" 
              fill="none" 
              strokeLinecap="round" 
            />
            {/* The Flower Petals */}
            <g transform="translate(130, 50)" className="animate-pulse">
              {[0, 72, 144, 216, 288].map(deg => (
                <path 
                  key={deg}
                  d="M0,0 Q15,-20 30,0 Q15,20 0,0" 
                  fill="#fb7185" 
                  transform={`rotate(${deg})`} 
                  className="opacity-80"
                />
              ))}
              <circle cx="0" cy="0" r="6" fill="#f43f5e" />
            </g>
          </g>
        )}

        {/* Ancient Stage additions */}
        {stage >= 4 && (
          <g className="opacity-80">
            <path d="M100,180 Q140,150 160,160" stroke="#064e3b" strokeWidth="2" fill="none" strokeDasharray="5 5" />
            <path d="M100,180 Q60,150 40,160" stroke="#064e3b" strokeWidth="2" fill="none" strokeDasharray="5 5" />
            {/* Soul Sparks */}
            {[...Array(8)].map((_, i) => (
              <circle 
                key={i}
                cx={40 + Math.random() * 120} 
                cy={40 + Math.random() * 120} 
                r="1.5" 
                fill="#818cf8" 
                className="animate-twinkle" 
                style={{ animationDelay: `${i * 0.4}s` }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
};

export default PlantVisual;
