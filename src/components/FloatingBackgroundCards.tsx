import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Zap, 
  Sparkles, 
  Radio, 
  Lock, 
  TrendingUp, 
  Globe 
} from 'lucide-react';

export const FloatingBackgroundCards: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 25;
      const y = (e.clientY / innerHeight - 0.5) * 25;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">

      {/* Cyber Ambient Lighting Gradients */}
      <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] rounded-full bg-pink-600/15 blur-[150px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[15%] w-[700px] h-[700px] rounded-full bg-cyan-500/15 blur-[160px] animate-pulse delay-1000"></div>
      <div className="absolute top-[40%] left-[-5%] w-[500px] h-[500px] rounded-full bg-violet-600/10 blur-[130px]"></div>

      {/* Futuristic Mesh Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#fe2c5510_1px,transparent_1px),linear-gradient(to_bottom,#25f4ee10_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>

      {/* FLOATING CARD 1: Euler Stream Real-Time Webhook Node (Top Left) */}
      <div 
        className="absolute top-[12%] left-[4%] transition-transform duration-700 ease-out hidden xl:block"
        style={{
          transform: `translate3d(${mousePos.x * 1.2}px, ${mousePos.y * 1.2}px, 0)`
        }}
      >
        <div className="w-64 p-3.5 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-pink-500/30 shadow-2xl shadow-pink-500/10 float-anim-1">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-pink-500/20 flex items-center justify-center text-pink-400">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1">
                <span>Euler Stream Node</span>
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping"></span>
              </div>
              <div className="text-xs font-extrabold text-white">TikTok LIVE Webhook Sync</div>
            </div>
          </div>
          <div className="mt-2 text-[10px] text-slate-400 font-mono flex items-center justify-between border-t border-slate-800/80 pt-1.5">
            <span>Status: AUTO-DETECT</span>
            <span className="text-cyan-400 font-bold">100% Verified</span>
          </div>
        </div>
      </div>

      {/* FLOATING CARD 2: Escrow Vault Guarantee (Top Right) */}
      <div 
        className="absolute top-[15%] right-[5%] transition-transform duration-700 ease-out hidden lg:block"
        style={{
          transform: `translate3d(${mousePos.x * -0.9}px, ${mousePos.y * -0.9}px, 0)`
        }}
      >
        <div className="w-72 p-4 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-emerald-500/30 shadow-2xl shadow-emerald-500/10 float-anim-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono text-slate-300">NovaBoost Safe Vault</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold font-mono">100% Escrow Protected</span>
          </div>
          <div className="mt-2 text-xs font-extrabold text-white truncate">TikTok LIVE Escrow Contract</div>
          <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Instant Stream Payout</span>
            <span className="text-emerald-400 font-bold">Zero Risk</span>
          </div>
        </div>
      </div>

      {/* FLOATING CARD 3: TikTok Spark Ads Radar (Mid Left) */}
      <div 
        className="absolute top-[48%] left-[2%] transition-transform duration-700 ease-out hidden md:block"
        style={{
          transform: `translate3d(${mousePos.x * 1.5}px, ${mousePos.y * 1.5}px, 0)`
        }}
      >
        <div className="p-3.5 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-cyan-500/30 shadow-xl float-anim-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-white">TikTok Spark Ads</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono font-bold">LIVE</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              Auto Authorization Code Sync
            </div>
          </div>
        </div>
      </div>

      {/* FLOATING CARD 4: Global TikTok LIVE Network (Bottom Right) */}
      <div 
        className="absolute bottom-[16%] right-[8%] transition-transform duration-700 ease-out hidden lg:block"
        style={{
          transform: `translate3d(${mousePos.x * -1.1}px, ${mousePos.y * -1.1}px, 0)`
        }}
      >
        <div className="px-4 py-3 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-violet-500/30 shadow-2xl float-anim-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-mono uppercase">TikTok LIVE Ecosystem</div>
            <div className="text-xs font-bold text-white flex items-center gap-1">
              <span>Verified Streamer Network</span>
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
