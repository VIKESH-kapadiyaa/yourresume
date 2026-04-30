import React from 'react';
import { Sparkles, ArrowRight, Zap } from 'lucide-react';
import Lexicon3DScene from '../components/3d/Lexicon3DScene';

const LandingPage = ({ onStart }) => {
  return (
    <div className="relative h-screen w-full bg-[#09090b] text-white flex flex-col overflow-hidden">
      <Lexicon3DScene />
      
      {/* Navbar */}
      <header className="relative z-10 p-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center rotate-3 shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            <Zap className="text-black w-6 h-6" />
          </div>
          <h1 className="text-xl font-black tracking-tighter">LEXICON</h1>
        </div>
        <div className="flex gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
          <a href="#" className="hover:text-white transition-colors">Architecture</a>
          <a href="#" className="hover:text-white transition-colors">Technology</a>
          <a href="#" className="hover:text-white transition-colors">Pricing</a>
        </div>
      </header>

      {/* Hero Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-4xl space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
            <Sparkles className="w-3 h-3 text-indigo-400" /> Powered by Gemini 2.5 Precision
          </div>
          
          <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-600">
            THE ARCHITECT'S <br />RESUME ENGINE.
          </h2>
          
          <p className="max-w-xl mx-auto text-zinc-400 text-lg md:text-xl font-medium leading-relaxed">
            Harness the power of pdflatex and cinematic typography to construct resumes that land at world-tier tech organizations.
          </p>

          <div className="flex flex-col md:flex-row gap-4 justify-center pt-8">
            <button 
              onClick={onStart}
              className="group relative px-10 py-5 bg-white text-black font-black uppercase tracking-widest text-sm rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              <span className="relative z-10 flex items-center gap-2">
                Initiate Design <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-200 via-white to-white translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500"></div>
            </button>
            <button className="px-10 py-5 bg-transparent border border-white/10 hover:bg-white/5 rounded-full font-black uppercase tracking-widest text-sm transition-all">
              View Blueprint
            </button>
          </div>
        </div>
      </main>

      {/* Trust Footer */}
      <footer className="relative z-10 p-12 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-7xl mx-auto w-full opacity-40">
        {[
          { label: "LATEX BACKEND", val: "Pdflatex / XeTeX" },
          { label: "TYPOGRAPHY", val: "OFL Licensed" },
          { label: "ATS SCORING", val: "99.2% Fidelity" },
          { label: "SECURITY", val: "AES-256 Encrypted" }
        ].map(item => (
          <div key={item.label}>
            <p className="text-[10px] font-black tracking-widest mb-1">{item.label}</p>
            <p className="text-xs font-medium text-zinc-500">{item.val}</p>
          </div>
        ))}
      </footer>
    </div>
  );
};

export default LandingPage;
