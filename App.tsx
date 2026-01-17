import React, { useState, useEffect, useCallback, useRef } from 'react';

// ==================== Constants ====================
const ZEN_QUOTES = [
  "观照呼吸，如雨落下。", "此刻即永恒。", "心如止水，映照万物。", "松影摇曳，尘劳自消。",
  "听雨入定，万籁俱寂。", "一念放下，万般自在。", "空山新雨，洗涤凡尘。", "静坐听蝉，觉察当下。",
  "风过林间，不留余响。", "雨滴松针，清净无染。", "行到水穷处，坐看云起时。", "本来无一物，何处惹尘埃。",
  "云自无心水自闲。", "片云点太虚，万事浮云散。", "看花开花落，宠辱不惊。", "无声胜有声，静中见真意。",
  "流水不争先，争的是滔滔不绝。", "一花一世界，一叶一菩提。", "心外无物，心即宇宙。", "深呼吸，感受生命的韵律。",
  "在喧嚣中寻找那一丝静谧。", "雨打芭蕉，心无旁骛。", "青松傲雪，志在坚韧。", "放下执着，遇见真实的自己。",
  "万物皆有灵，万事皆有时。", "心包太虚，量周沙界。", "定能生慧，静能安神。", "不畏浮云遮望眼，自缘身在最高层。",
  "此时、此地、此心。", "听！雨声正在诉说宁静。", "树动影随，心定神凝。", "松风水月，一尘不染。",
  "万法唯心造。", "处处是禅机，时时是道场。", "无挂碍故，无有恐怖。", "回归初心，见微知著。",
  "大智若愚，大巧若拙。", "让思绪如落叶般飘过。", "不做评判，只是观察。", "接纳当下的不完美。",
  "松针落处，岁月生香。", "借雨之名，洗去心头之尘。", "每一滴雨都是大地的恩泽。", "在呼吸的间隙，寻找永恒。",
  "松树不会因为风而改变灵魂。", "你即是雨，你即是松，你即是空。", "静默中，力量正在生长。", "天地有大美而不言。",
  "任凭风浪起，稳坐钓鱼台。", "孤松独立，也是一种圆满。"
];

const COLORS = {
  paper: '#F2EFE9',
  ink: '#2C2C2C',
  pineGreen: '#3A5A40',
  rain: 'rgba(100, 116, 139, 0.4)',
};

// ==================== Audio Service ====================
class ZenAudioService {
  private ctx: AudioContext | null = null;
  private rainNode: ScriptProcessorNode | null = null;
  private windNode: ScriptProcessorNode | null = null;
  private masterGain: GainNode | null = null;
  private isActive: boolean = false;

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
      this.createRain();
      this.createWind();
    }
  }

  private createRain() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = 4096;
    const rain = this.ctx.createScriptProcessor(bufferSize, 1, 1);
    rain.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.15;
      }
    };
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2500;
    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 6000;
    rain.connect(filter);
    filter.connect(lowpass);
    lowpass.connect(this.masterGain);
    this.rainNode = rain;
  }

  private createWind() {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = 4096;
    const wind = this.ctx.createScriptProcessor(bufferSize, 1, 1);
    let lastOut = 0;
    wind.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + (0.02 * white)) / 1.02;
        output[i] = lastOut * 0.2;
      }
    };
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.1;
    lfoGain.gain.value = 200;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    wind.connect(filter);
    filter.connect(this.masterGain);
    this.windNode = wind;
  }

  public toggle(active: boolean) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isActive = active;
    const now = this.ctx.currentTime;
    if (this.isActive) {
      this.masterGain.gain.setTargetAtTime(0.4, now, 2);
    } else {
      this.masterGain.gain.setTargetAtTime(0, now, 1.5);
    }
  }
}

const audioService = new ZenAudioService();

// ==================== ZenCanvas Component ====================
const ZenCanvas: React.FC<{ isMeditating: boolean; onTreeClick: () => void }> = ({ isMeditating, onTreeClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const p5Instance = useRef<any>(null);

  useEffect(() => {
    const sketch = (p: any) => {
      let rain: any[] = [];
      let swayAngle = 0;
      let pixelSize = 4;
      let pineTree: any[] = [];

      p.setup = () => {
        const container = containerRef.current!;
        p.createCanvas(container.clientWidth, container.clientHeight);
        p.noSmooth();
        p.frameRate(30);
        generatePineTree();
        for (let i = 0; i < 100; i++) {
          rain.push(createRainDrop());
        }
      };

      p.windowResized = () => {
        const container = containerRef.current!;
        p.resizeCanvas(container.clientWidth, container.clientHeight);
        generatePineTree();
      };

      const generatePineTree = () => {
        pineTree = [];
        const centerX = p.width / 2;
        const baseY = p.height * 0.75;
        const treeHeight = p.height * 0.5;
        for (let y = 0; y < treeHeight * 0.4; y += pixelSize) {
          const w = (1 - y / (treeHeight * 0.4)) * 20 + 10;
          pineTree.push({ x: centerX - w/2, y: baseY - y, w: w, h: pixelSize, type: 'trunk' });
        }
        for (let i = 0; i < 6; i++) {
          const layerY = baseY - (treeHeight * 0.3) - (i * treeHeight * 0.12);
          const layerWidth = (1 - i / 7) * (p.width * 0.3);
          const layerHeight = 30;
          for (let x = -layerWidth / 2; x < layerWidth / 2; x += pixelSize) {
            for (let y = 0; y < layerHeight; y += pixelSize) {
              if (Math.random() > 0.2) {
                pineTree.push({ relX: x, relY: y, layerY: layerY, type: 'needle' });
              }
            }
          }
        }
      };

      const createRainDrop = () => ({
        x: Math.random() * p.width,
        y: Math.random() * -p.height,
        speed: 8 + Math.random() * 10,
        len: 10 + Math.random() * 15
      });

      p.draw = () => {
        p.background(COLORS.paper);
        if (isMeditating) {
          swayAngle = Math.sin(p.frameCount * 0.03) * 0.02;
        } else {
          swayAngle *= 0.95;
        }
        p.push();
        const centerX = p.width / 2;
        const baseY = p.height * 0.75;
        pineTree.forEach(part => {
          if (part.type === 'trunk') {
            p.fill(60, 40, 30);
            p.noStroke();
            p.rect(part.x, part.y, part.h, part.h);
            p.rect(part.x + pixelSize, part.y, part.w - pixelSize, part.h);
          } else {
            const swayX = Math.sin((baseY - part.layerY) * 0.01 + p.frameCount * 0.03) * (isMeditating ? 15 : 0);
            p.fill(COLORS.pineGreen);
            p.noStroke();
            p.rect(centerX + part.relX + swayX, part.layerY + part.relY, pixelSize, pixelSize);
          }
        });
        p.pop();
        if (isMeditating) {
          p.stroke(COLORS.rain);
          p.strokeWeight(pixelSize / 2);
          rain.forEach(drop => {
            p.line(drop.x, drop.y, drop.x, drop.y + drop.len);
            drop.y += drop.speed;
            if (drop.y > p.height) {
              drop.y = -drop.len;
              drop.x = Math.random() * p.width;
            }
          });
        }
        p.noFill();
        for (let i = 0; i < 50; i++) {
          p.stroke(40, 40, 40, 1);
          p.strokeWeight(i * 2);
          p.rect(0, 0, p.width, p.height);
        }
      };

      p.mouseClicked = () => {
        const treeX = p.width / 2;
        const treeY = p.height * 0.45;
        const d = p.dist(p.mouseX, p.mouseY, treeX, treeY);
        if (d < p.width * 0.2) {
          onTreeClick();
        }
      };
    };

    p5Instance.current = new (window as any).p5(sketch, containerRef.current);
    return () => {
      if (p5Instance.current) {
        p5Instance.current.remove();
      }
    };
  }, [isMeditating, onTreeClick]);

  return <div ref={containerRef} className="w-full h-full cursor-pointer" />;
};

// ==================== Donation Component ====================
const Donation: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="fixed top-6 right-6 z-50 group" aria-label="随缘打赏">
        <div className="relative w-24 h-28 rounded-2xl bg-slate-800/85 backdrop-blur-md border-2 border-slate-600/50 shadow-2xl shadow-slate-900/40 flex items-center justify-center transition-all duration-500 hover:bg-slate-700/90 hover:scale-105 hover:shadow-2xl hover:shadow-slate-900/60 hover:border-slate-500 animate-breathe">
          <span className="text-xl font-medium tracking-widest text-slate-200 group-hover:text-white transition-colors duration-300" style={{ writingMode: 'vertical-rl', letterSpacing: '0.3em' }}>随缘打赏</span>
          <svg className="absolute -top-2 -right-2 w-7 h-7 opacity-50 group-hover:opacity-80 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" className="text-amber-400" strokeDasharray="60 3" />
          </svg>
        </div>
      </button>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xl animate-fadeIn" onClick={() => setIsOpen(false)}>
          <div className="relative max-w-4xl w-full mx-4 animate-scaleIn" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-8 animate-slideDown">
              <h3 className="text-2xl md:text-3xl text-white/90 font-light tracking-widest mb-2">万物随缘，皆是圆满</h3>
              <p className="text-sm text-white/60 tracking-wide">以此功德，普及于一切</p>
            </div>
            <div className="flex flex-col md:flex-row gap-8 justify-center items-center mb-8">
              <div className="group">
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl shadow-black/20 transition-all duration-500 hover:scale-105 hover:shadow-white/10">
                  <img src="/asset/alipay.jpg" alt="支付宝结缘" className="w-64 h-64 object-cover rounded-xl" />
                  <p className="text-center mt-4 text-gray-700 text-sm tracking-wider">支付宝</p>
                </div>
              </div>
              <div className="group">
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl shadow-black/20 transition-all duration-500 hover:scale-105 hover:shadow-white/10">
                  <img src="/asset/wechat.jpg" alt="微信结缘" className="w-64 h-64 object-cover rounded-xl" />
                  <p className="text-center mt-4 text-gray-700 text-sm tracking-wider">微信</p>
                </div>
              </div>
            </div>
            <div className="text-center">
              <button onClick={() => setIsOpen(false)} className="group inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/70 hover:text-white/90 hover:bg-white/15 transition-all duration-300">
                <span className="text-sm tracking-widest">合十礼谢</span>
                <svg className="w-4 h-4 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-center mt-6 text-white/40 text-xs tracking-wide animate-pulse">点击空白处亦可退出</p>
          </div>
        </div>
      )}
      <style>{`
        @keyframes breathe { 0%, 100% { opacity: 0.8; transform: scale(1); } 50% { opacity: 1; transform: scale(1.02); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-breathe { animation: breathe 4s ease-in-out infinite; }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.5s ease-out; }
        .animate-slideDown { animation: slideDown 0.6s ease-out; }
      `}</style>
    </>
  );
};

// ==================== Seal Component ====================
const Seal: React.FC = () => (
  <div className="absolute top-10 left-10 w-16 h-16 pointer-events-none drop-shadow-sm group">
    <svg viewBox="0 0 100 100" className="w-full h-full opacity-60 transition-opacity duration-1000">
      <defs>
        <filter id="erosion">
          <feTurbulence type="fractalNoise" baseFrequency="0.2" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" />
        </filter>
      </defs>
      <path d="M15,12 C25,10 75,12 85,15 C90,30 88,70 85,85 C70,90 20,88 15,85 C10,70 12,30 15,12 Z" fill="#A52A2A" filter="url(#erosion)" />
      <path d="M22,20 L78,20 L78,80 L22,80 Z" fill="none" stroke="#F2EFE9" strokeWidth="1.5" strokeOpacity="0.3" filter="url(#erosion)" />
      <text x="50" y="42" textAnchor="middle" fill="#F2EFE9" fontSize="24" fontWeight="bold" style={{ fontFamily: 'serif' }} filter="url(#erosion)">禅</text>
      <text x="50" y="72" textAnchor="middle" fill="#F2EFE9" fontSize="24" fontWeight="bold" style={{ fontFamily: 'serif' }} filter="url(#erosion)">定</text>
    </svg>
    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dust.png')] opacity-20 mix-blend-overlay" />
  </div>
);

// ==================== Main App Component ====================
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
    <div className="relative flex flex-col w-full h-screen overflow-hidden select-none" style={{ backgroundColor: COLORS.paper }}>
      <div className="absolute inset-0 pointer-events-none opacity-10 mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/handmade-paper.png')]" />
      <div className="h-[15vh] w-full flex items-end justify-center">
        <h1 className="text-2xl font-serif tracking-widest text-slate-800 opacity-60">孤 松 听 雨</h1>
      </div>
      <div className="h-[60vh] w-full relative">
        <ZenCanvas isMeditating={isMeditating} onTreeClick={toggleMeditation} />
      </div>
      <div className="h-[25vh] w-full flex flex-col items-center justify-start p-8">
        <div key={fadeKey} className={`text-center transition-opacity duration-[3000ms] ease-in-out ${isMeditating ? 'opacity-80' : 'opacity-40'}`}>
          <p className="text-xl md:text-2xl font-serif text-slate-900 leading-relaxed max-w-2xl px-4">{currentQuote}</p>
        </div>
        {!isMeditating && (
          <div className="mt-8 animate-pulse text-xs uppercase tracking-tighter text-slate-400">Click the tree to begin</div>
        )}
      </div>
      {isMeditating && (
        <button onClick={toggleMeditation} className="absolute bottom-6 right-6 px-4 py-2 border border-slate-300 rounded-full text-xs text-slate-500 hover:bg-slate-100 transition-all opacity-40 hover:opacity-100">结束冥想</button>
      )}
      <Seal />
      <Donation />
    </div>
  );
};

export default App;
