
import React, { useState, useEffect, useCallback } from 'react';
import ZenCanvas from './components/ZenCanvas';
import Donation from './components/Donation';
import { ZEN_QUOTES, COLORS } from './constants';
import { audioService } from './services/audioService';

const Seal: React.FC = () => (
  <div className="absolute top-10 left-10 w-16 h-16 pointer-events-none drop-shadow-sm group">
    {/* The Seal Background - Irregular "Hand-carved" shape */}
    <svg viewBox="0 0 100 100" className="w-full h-full opacity-60 transition-opacity duration-1000">
      <defs>
        <filter id="erosion">
          <feTurbulence type="fractalNoise" baseFrequency="0.2" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" />
        </filter>
      </defs>
      <path 
        d="M15,12 C25,10 75,12 85,15 C90,30 88,70 85,85 C70,90 20,88 15,85 C10,70 12,30 15,12 Z" 
        fill="#A52A2A" 
        filter="url(#erosion)"
      />
      {/* Decorative inner border */}
      <path 
        d="M22,20 L78,20 L78,80 L22,80 Z" 
        fill="none" 
        stroke="#F2EFE9" 
        strokeWidth="1.5" 
        strokeOpacity="0.3"
        filter="url(#erosion)"
      />
      {/* Traditional Vertical Text */}
      <text 
        x="50" 
        y="42" 
        textAnchor="middle" 
        fill="#F2EFE9" 
        fontSize="24" 
        fontWeight="bold" 
        style={{ fontFamily: 'serif' }}
        filter="url(#erosion)"
      >
        禅
      </text>
      <text 
        x="50" 
        y="72" 
        textAnchor="middle" 
        fill="#F2EFE9" 
        fontSize="24" 
        fontWeight="bold" 
        style={{ fontFamily: 'serif' }}
        filter="url(#erosion)"
      >
        定
      </text>
    </svg>
    {/* Subtle weathered texture overlay for the seal */}
    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dust.png')] opacity-20 mix-blend-overlay" />
  </div>
);

const App: React.FC = () => {
  const [isMeditating, setIsMeditating] = useState(false);
  const [currentQuote, setCurrentQuote] = useState("孤松听雨 · 点击古松开启冥想");
  const [fadeKey, setFadeKey] = useState(0);

  const toggleMeditation = useCallback(() => {
    const newState = !isMeditating;
    setIsMeditating(newState);
    audioService.toggle(newState);
    
    if (newState) {
      const randomIndex = Math.floor(Math.random() * ZEN_QUOTES.length);
      setCurrentQuote(ZEN_QUOTES[randomIndex]);
      setFadeKey(prev => prev + 1);
    }
  }, [isMeditating]);

  return (
    <div 
      className="relative flex flex-col w-full h-screen overflow-hidden select-none"
      style={{ backgroundColor: COLORS.paper }}
    >
      {/* Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-10 mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/handmade-paper.png')]" />

      {/* Top Margin (15%) */}
      <div className="h-[15vh] w-full flex items-end justify-center">
        <h1 className="text-2xl font-serif tracking-widest text-slate-800 opacity-60">
          孤 松 听 雨
        </h1>
      </div>

      {/* Main Canvas Area (60%) */}
      <div className="h-[60vh] w-full relative">
        <ZenCanvas isMeditating={isMeditating} onTreeClick={toggleMeditation} />
      </div>

      {/* Bottom Text Area (25%) */}
      <div className="h-[25vh] w-full flex flex-col items-center justify-start p-8">
        <div 
          key={fadeKey}
          className={`text-center transition-opacity duration-[3000ms] ease-in-out ${isMeditating ? 'opacity-80' : 'opacity-40'}`}
        >
          <p className="text-xl md:text-2xl font-serif text-slate-900 leading-relaxed max-w-2xl px-4">
            {currentQuote}
          </p>
        </div>
        
        {!isMeditating && (
          <div className="mt-8 animate-pulse text-xs uppercase tracking-tighter text-slate-400">
            Click the tree to begin
          </div>
        )}
      </div>

      {/* Control Hint */}
      {isMeditating && (
        <button 
          onClick={toggleMeditation}
          className="absolute bottom-6 right-6 px-4 py-2 border border-slate-300 rounded-full text-xs text-slate-500 hover:bg-slate-100 transition-all opacity-40 hover:opacity-100"
        >
          结束冥想
        </button>
      )}

      {/* Ancient Seal - Now more exquisite */}
      <Seal />

      {/* Donation Component - 随缘结缘 */}
      <Donation />
    </div>
  );
};

export default App;
