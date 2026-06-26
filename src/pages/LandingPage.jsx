import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  ArrowRight, 
  Terminal, 
  CheckCircle2,
  PenTool,
  AlignLeft,
  Gauge,
  Quote,
  Zap
} from 'lucide-react';

const Reveal = ({ children, delay = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={ref} 
      className={`transition-all duration-1000 ease-out will-change-transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`} 
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

const SpotlightCard = ({ children, className = "", dark = false }) => {
  const divRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div 
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden ${className}`}
    >
      <div 
        className={`pointer-events-none absolute -inset-px opacity-0 transition duration-300 ${isHovered ? 'opacity-100' : ''}`}
        style={{
           background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.03)'}, transparent 40%)`,
           zIndex: 0
        }}
      />
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </div>
  );
};

const MagneticButton = ({ children, onClick, className }) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const ref = useRef(null);
  
  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.2; // The multiplier controls the "pull" strength
    const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
    setPos({ x, y });
  };

  return (
    <button 
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
      className={className}
      style={{ 
        transform: `translate(${pos.x}px, ${pos.y}px)`, 
        transition: pos.x === 0 ? 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)' : 'none' 
      }}
    >
      {children}
    </button>
  );
};

const LandingPage = ({ onStart = () => console.log("Started") }) => {
  const [scrolled, setScrolled] = useState(false);
  const [typedCode, setTypedCode] = useState("");
  
  // Interactive States
  const [atsScore, setAtsScore] = useState(0);
  const [buildTime, setBuildTime] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHoveringPreview, setIsHoveringPreview] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const codeSnippet = "\\item Engineered distributed systems processing 5M+ daily events...";

  // Detect touch device
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  // Nav scroll listener
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Typing effect for the code editor
  useEffect(() => {
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < codeSnippet.length) {
        setTypedCode(codeSnippet.substring(0, i + 1));
        i++;
      } else {
        setTimeout(() => { i = 0; setTypedCode(""); }, 3000); 
      }
    }, 50);
    return () => clearInterval(typingInterval);
  }, []);

  // Dynamic Number Counter Animation
  useEffect(() => {
    let startTime;
    const duration = 2500; // 2.5 seconds
    
    const animate = (time) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4); // Quartic ease out curve
      
      setAtsScore(Math.floor(ease * 98));
      setBuildTime((ease * 0.42).toFixed(2));
      
      if (progress < 1) requestAnimationFrame(animate);
    };
    
    requestAnimationFrame(animate);
  }, []);

  // 3D Tilt Logic for the PDF preview (disabled on touch)
  const handleTilt = (e) => {
    if (isTouchDevice) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -4; // Max rotation angle
    const rotateY = ((x - centerX) / centerX) * 4;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-slate-900 font-sans antialiased selection:bg-slate-200 selection:text-slate-900 overflow-hidden relative">
      
      {/* Background grain */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none mix-blend-overlay"></div>
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-slate-100/50 to-transparent pointer-events-none" />

      {/* Glassmorphic Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200/50 py-3 md:py-4' : 'bg-transparent py-4 md:py-6'}`}>
        <div className="max-w-[88rem] mx-auto px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3 cursor-pointer group">
            <div className="w-7 h-7 md:w-8 md:h-8 rounded bg-slate-900 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <span className="text-white font-serif italic text-base md:text-lg leading-none pr-0.5">L</span>
            </div>
            <span className="font-semibold text-base md:text-lg tracking-tight text-slate-900">Lexicon.</span>
          </div>

          <div className="hidden md:flex items-center gap-10 text-sm font-medium text-slate-500">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors">Workflow</a>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <button className="hidden md:block text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
              Sign in
            </button>
            <MagneticButton 
              onClick={onStart}
              className="bg-slate-900 hover:bg-slate-800 text-white px-4 md:px-5 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-medium transition-all flex items-center gap-1.5 md:gap-2 shadow-[0_4px_14px_0_rgb(0,0,0,0.1)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
            >
              Start building <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
            </MagneticButton>
          </div>
        </div>
      </nav>

      <main className="pt-28 md:pt-40 pb-16 md:pb-20 relative z-10">
        
        <section className="px-4 md:px-6 max-w-5xl mx-auto text-center flex flex-col items-center">
          <h1 className="text-[2.75rem] sm:text-[3.5rem] md:text-[6.5rem] font-medium tracking-tighter text-slate-900 mb-4 md:mb-6 leading-[1.05]">
            Compile your <br className="hidden sm:block" />
            <span className="font-serif italic text-slate-600 pr-2 md:pr-4">career legacy.</span>
          </h1>
          
          <p className="text-base md:text-xl text-slate-500 mb-8 md:mb-10 max-w-2xl leading-relaxed font-normal px-2">
            The developer's standard for crafting impeccable resumes. Write in Markdown, compile to mathematically perfect LaTeX.
          </p>
          
          <Reveal delay={100}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 w-full sm:w-auto px-2">
              <MagneticButton 
                onClick={onStart}
                className="w-full sm:w-auto px-6 md:px-8 py-3.5 md:py-4 bg-slate-900 text-white rounded-full font-medium text-sm md:text-base transition-all shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] flex items-center justify-center gap-2"
              >
                Start Building Free <ArrowRight className="w-4 h-4" />
              </MagneticButton>
              <button className="w-full sm:w-auto px-6 md:px-8 py-3.5 md:py-4 bg-white text-slate-700 rounded-full font-medium text-sm md:text-base border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2 group">
                <Play className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" fill="currentColor" />
                Watch Demo
              </button>
            </div>
          </Reveal>
        </section>

        <section className="relative max-w-6xl mx-auto px-4 md:px-6 mt-16 md:mt-32">
          <Reveal delay={200}>
          <div className="absolute inset-0 bg-slate-100 rounded-2xl md:rounded-[2.5rem] transform -rotate-1 scale-[1.02] -z-10 blur-sm"></div>
          
          <div className="relative rounded-xl md:rounded-2xl bg-white shadow-[0_20px_80px_-20px_rgba(0,0,0,0.1)] overflow-hidden ring-1 ring-slate-900/5">
            
            <div className="flex items-center justify-between px-3 md:px-4 py-2.5 md:py-3 bg-white border-b border-slate-100">
              <div className="flex items-center gap-1.5 md:gap-2">
                <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-slate-200"></div>
                <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-slate-200"></div>
                <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-slate-200"></div>
              </div>
              <div className="text-[10px] md:text-xs font-medium text-slate-400 flex items-center gap-1.5 md:gap-2 bg-slate-50 px-2 md:px-3 py-1 md:py-1.5 rounded-md border border-slate-100">
                <Terminal className="w-3 h-3 md:w-3.5 md:h-3.5" /> <span className="hidden sm:inline">experience.</span>tex
              </div>
              <div className="flex gap-2">
                 <div className="text-[9px] md:text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100 flex items-center gap-1 shadow-sm transition-all">
                   <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div> ATS: {atsScore}%
                 </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row h-[350px] sm:h-[400px] md:h-[600px] bg-slate-50/50">
              {/* Left Side: Dark Code Editor */}
              <div className="flex-1 bg-[#09090b] border-b md:border-b-0 md:border-r border-slate-800/50 p-4 md:p-6 font-mono text-[11px] md:text-[13px] overflow-hidden relative shadow-inner">
                <div className="flex">
                  <div className="text-slate-700 text-right pr-3 md:pr-4 select-none flex flex-col gap-1.5 md:gap-2 font-medium">
                    {[...Array(15)].map((_, i) => <span key={i}>{i+1}</span>)}
                  </div>
                  <div className="text-slate-300 flex flex-col gap-1.5 md:gap-2 w-full font-medium leading-relaxed tracking-tight overflow-hidden">
                    <div><span className="text-blue-400">\section</span><span className="text-yellow-300">&#123;</span><span className="text-white">Experience</span><span className="text-yellow-300">&#125;</span></div>
                    <br />
                    <div><span className="text-pink-400">\resumeSubheading</span></div>
                    <div className="pl-2 md:pl-4 truncate"><span className="text-yellow-300">&#123;</span><span className="text-green-300">Vertex Systems</span><span className="text-yellow-300">&#125;&#123;</span>San Francisco, CA<span className="text-yellow-300">&#125;</span></div>
                    <div className="pl-2 md:pl-4 truncate"><span className="text-yellow-300">&#123;</span><span className="text-green-300">Senior Software Engineer</span><span className="text-yellow-300">&#125;&#123;</span>2021 -- Present<span className="text-yellow-300">&#125;</span></div>
                    <div><span className="text-pink-400">\resumeItemListStart</span></div>
                    
                    {/* Animated Typing Area */}
                    <div className="pl-2 md:pl-4 flex items-center text-slate-100 truncate">
                      <span className="text-pink-400 mr-1">\item</span> <span className="hidden sm:inline">Architected highly scalable microservices...</span><span className="sm:hidden">Architected microservices...</span>
                    </div>
                    <div className="pl-2 md:pl-4 flex items-center text-slate-100 truncate">
                      <span className="text-pink-400 mr-1">\item</span> <span className="hidden sm:inline">Reduced database query latency by 45\%...</span><span className="sm:hidden">Reduced latency 45\%...</span>
                    </div>
                    <div className="pl-2 md:pl-4 flex items-center text-amber-200 truncate">
                      {typedCode}
                      <span className="inline-block w-2 h-4 bg-amber-400/80 animate-pulse ml-0.5 align-middle"></span>
                    </div>
                    
                    <div><span className="text-pink-400">\resumeItemListEnd</span></div>
                  </div>
                </div>
              </div>

              {/* Right Side: High-Fidelity PDF Preview with 3D Tilt */}
              <div 
                className="hidden md:flex flex-[1.2] bg-slate-50 p-8 items-center justify-center relative overflow-hidden [perspective:1000px]"
                onMouseMove={(e) => {
                  if (!isTouchDevice) {
                    setIsHoveringPreview(true);
                    handleTilt(e);
                  }
                }}
                onMouseLeave={() => {
                  setIsHoveringPreview(false);
                  setTilt({ x: 0, y: 0 });
                }}
              >
                <div 
                  className="w-[85%] h-full bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)] ring-1 ring-slate-200/60 flex flex-col p-8 transition-transform will-change-transform"
                  style={{
                    transform: isHoveringPreview 
                      ? `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.02, 1.02, 1.02)` 
                      : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
                    transition: isHoveringPreview ? 'none' : 'transform 0.7s cubic-bezier(0.23, 1, 0.32, 1)'
                  }}
                >
                  <div className="border-b-[1.5px] border-slate-900 pb-2 mb-4">
                    <div className="text-2xl font-serif font-bold text-slate-900 tracking-tight">ALEXANDER CHEN</div>
                    <div className="text-[9px] text-slate-500 font-sans tracking-widest uppercase mt-1">Software Engineer • alex@example.com • github.com/alexchen</div>
                  </div>
                  
                  <div className="mb-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase">Experience</div>
                  <div className="mb-4">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <div className="font-bold text-[12px] text-slate-900">Senior Software Engineer</div>
                      <div className="text-[10px] text-slate-500 font-medium">2021 — Present</div>
                    </div>
                    <div className="text-[11px] text-slate-600 font-medium italic mb-2">Vertex Systems</div>
                    <ul className="list-disc pl-4 text-[10.5px] text-slate-700 space-y-1.5 leading-relaxed">
                      <li>Architected highly scalable microservices infrastructure serving 2M+ daily active users.</li>
                      <li>Reduced database query latency by 45% through aggressive caching and indexing.</li>
                      <li className="bg-slate-100/80 transition-all duration-300">Engineered distributed systems processing 5M+ daily events...</li>
                    </ul>
                  </div>
                </div>
                
                {/* Floating Output Indicator */}
                <div className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-sm border border-slate-200/60 shadow-lg px-4 py-3 rounded-xl flex items-center gap-3 transform transition-transform hover:scale-105 cursor-default">
                   <div className="bg-slate-100 p-1.5 rounded-lg">
                     <CheckCircle2 className="w-4 h-4 text-slate-700" />
                   </div>
                   <div>
                     <p className="text-[11px] font-semibold text-slate-900">Render Successful</p>
                     <p className="text-[10px] text-slate-500">Built in {buildTime}s</p>
                   </div>
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        <section className="py-16 md:py-24">
          <Reveal>
          <div className="max-w-7xl mx-auto px-4 md:px-6 text-center">
            <p className="text-xs font-medium tracking-widest text-slate-400 mb-6 md:mb-8 uppercase">
              Trusted by engineers at
            </p>
            <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10 md:gap-20 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
               <div className="flex items-center gap-2 font-bold text-lg md:text-xl tracking-tighter text-slate-800">
                 <div className="w-4 h-4 md:w-5 md:h-5 border-[2.5px] md:border-[3px] border-slate-800 border-t-transparent rounded-full rotate-45"></div> VERTEX
               </div>
               <div className="flex items-center gap-2 font-semibold text-lg md:text-xl tracking-tight text-slate-800">
                 <div className="grid grid-cols-2 gap-px w-3.5 h-3.5 md:w-4 md:h-4">
                   <div className="bg-slate-800 rounded-sm"></div><div className="bg-slate-400 rounded-sm"></div>
                   <div className="bg-slate-400 rounded-sm"></div><div className="bg-slate-800 rounded-sm"></div>
                 </div> 
                 SquareStone
               </div>
               <div className="flex items-center font-serif italic text-xl md:text-2xl tracking-tight text-slate-800">
                 martino.
               </div>
            </div>
          </div>
          </Reveal>
        </section>

        <section id="features" className="py-16 md:py-24 px-4 md:px-6 max-w-[80rem] mx-auto border-t border-slate-100">
          <Reveal>
          <div className="mb-10 md:mb-16 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-medium tracking-tighter text-slate-900 mb-3 md:mb-4">
              Designed for clarity.
            </h2>
            <p className="text-slate-500 text-base md:text-lg font-normal">
              We abstracted away the complex LaTeX configuration so you can focus strictly on writing high-impact content.
            </p>
          </div>
          </Reveal>

          <Reveal delay={100}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-6xl">
            
            <SpotlightCard className="md:col-span-2 bg-white rounded-2xl p-6 md:p-10 border border-slate-200/50 shadow-sm transition-shadow hover:shadow-md">
              <PenTool className="w-5 h-5 md:w-6 md:h-6 text-slate-400 mb-4 md:mb-6" />
              <h3 className="text-xl md:text-2xl font-medium text-slate-900 mb-2 md:mb-3 tracking-tight">Flawless Typesetting</h3>
              <p className="text-slate-500 font-normal leading-relaxed max-w-md text-sm md:text-base">
                Powered by a custom LaTeX compiler, every margin, kerning pair, and ligature is mathematically calculated for absolute visual perfection. Your resume, treated as a structural work of art.
              </p>
              <div className="mt-6 md:mt-10 bg-slate-50 rounded-xl border border-slate-100 p-4 md:p-5 mt-auto">
                <div className="flex justify-between items-center text-xs font-mono text-slate-500 mb-3">
                  <span>Typography Engine</span> <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded">Active</span>
                </div>
                <div className="flex gap-2">
                   <div className="h-6 md:h-8 flex-1 bg-slate-200 rounded-md"></div>
                   <div className="h-6 md:h-8 flex-[2] bg-slate-300 rounded-md"></div>
                   <div className="h-6 md:h-8 flex-[1.5] bg-slate-900 rounded-md"></div>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="bg-white rounded-2xl p-6 md:p-10 border border-slate-200/50 shadow-sm transition-shadow hover:shadow-md">
              <Zap className="w-5 h-5 md:w-6 md:h-6 text-slate-400 mb-4 md:mb-6" />
              <h3 className="text-lg md:text-xl font-medium text-slate-900 mb-2 md:mb-3 tracking-tight">ATS Optimized</h3>
              <p className="text-slate-500 font-normal leading-relaxed text-sm">
                Under the hood, we use specifically mapped fonts and metadata to ensure parsing algorithms read your data with absolute accuracy.
              </p>
            </SpotlightCard>

            <SpotlightCard className="bg-white rounded-2xl p-6 md:p-10 border border-slate-200/50 shadow-sm transition-shadow hover:shadow-md">
              <AlignLeft className="w-5 h-5 md:w-6 md:h-6 text-slate-400 mb-4 md:mb-6" />
              <h3 className="text-lg md:text-xl font-medium text-slate-900 mb-2 md:mb-3 tracking-tight">Markdown Native</h3>
              <p className="text-slate-500 font-normal leading-relaxed text-sm">
                Skip the verbose LaTeX syntax. Write in clean, standard Markdown and let our engine handle the complex translation automatically.
              </p>
            </SpotlightCard>

            <SpotlightCard dark className="md:col-span-2 bg-slate-900 rounded-2xl p-6 md:p-10 shadow-lg flex flex-col justify-center relative">
              <div className="absolute top-0 right-0 p-6 md:p-10 opacity-10">
                <Gauge className="w-32 h-32 md:w-48 md:h-48 text-white" />
              </div>
              <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 md:gap-6">
                <div>
                  <h3 className="text-xl md:text-2xl font-medium text-white mb-2 tracking-tight">Real-Time Compilation</h3>
                  <p className="text-slate-400 font-normal text-sm md:text-base">Experience sub-second PDF generation. See your changes instantly as you type.</p>
                </div>
                <MagneticButton onClick={onStart} className="whitespace-nowrap px-5 md:px-6 py-2.5 md:py-3 bg-white text-slate-900 font-medium rounded-full hover:bg-slate-50 transition-colors shadow-sm text-sm md:text-base">
                  Start Writing
                </MagneticButton>
              </div>
            </SpotlightCard>

          </div>
          </Reveal>
        </section>

        <section id="workflow" className="py-16 md:py-24 border-t border-slate-100 bg-white relative z-10">
           <Reveal>
           <div className="max-w-[80rem] mx-auto px-4 md:px-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-8">
                 {[
                   { step: "01", title: "Draft in Markdown", desc: "Write naturally without worrying about formatting, margins, or page breaks." },
                   { step: "02", title: "Engine Compiles", desc: "Our custom LaTeX engine mathematically calculates the perfect layout in milliseconds." },
                   { step: "03", title: "Export & Apply", desc: "Download an ATS-optimized, visually flawless PDF ready to land your dream role." }
                 ].map((item, i) => (
                    <div key={i} className="flex flex-col group cursor-default">
                       <span className="text-3xl md:text-4xl font-serif italic text-slate-200 mb-3 md:mb-4 transition-colors duration-500 group-hover:text-slate-900">{item.step}</span>
                       <h4 className="text-lg md:text-xl font-medium text-slate-900 mb-2 tracking-tight">{item.title}</h4>
                       <p className="text-slate-500 leading-relaxed font-normal text-sm md:text-base">{item.desc}</p>
                    </div>
                 ))}
              </div>
           </div>
           </Reveal>
        </section>

        <section className="py-20 md:py-32 bg-slate-50 border-y border-slate-100 relative overflow-hidden z-10">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
              <Quote className="w-[15rem] h-[15rem] md:w-[30rem] md:h-[30rem]" />
           </div>
           <Reveal>
           <div className="max-w-4xl mx-auto px-4 md:px-6 text-center relative z-10">
              <h2 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-serif italic text-slate-900 mb-8 md:mb-10 leading-tight">
                "Lexicon entirely changed how I present my experience. It bypassed the ATS black hole instantly, and the hiring manager specifically complimented the typography of my resume during the interview."
              </h2>
              <div className="flex items-center justify-center gap-3 md:gap-4">
                 <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-200 rounded-full flex items-center justify-center overflow-hidden">
                    <span className="font-serif italic text-slate-500 text-sm md:text-base">SJ</span>
                 </div>
                 <div className="text-left">
                    <p className="font-medium text-slate-900 tracking-tight text-sm md:text-base">Sarah Jenkins</p>
                    <p className="text-xs md:text-sm text-slate-500">Senior Staff Engineer, Stripe</p>
                 </div>
              </div>
           </div>
           </Reveal>
        </section>

      </main>

      <footer className="bg-[#FDFDFD] border-t border-slate-200/50 pt-12 md:pt-16 pb-6 md:pb-8">
        <div className="max-w-[88rem] mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 md:gap-10 mb-12 md:mb-16">
            <div>
              <div className="flex items-center gap-2 mb-3 md:mb-4">
                <div className="w-6 h-6 rounded bg-slate-900 flex items-center justify-center">
                  <span className="text-white font-serif italic text-xs leading-none pr-0.5">L</span>
                </div>
                <span className="font-semibold tracking-tight text-slate-900">Lexicon.</span>
              </div>
              <p className="text-slate-500 text-sm font-normal max-w-xs leading-relaxed">
                The professional typesetting engine for modern software engineers.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-10 md:gap-16 text-sm">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3 md:mb-4 tracking-tight">Product</h4>
                <ul className="space-y-2 md:space-y-3 text-slate-500">
                  <li><a href="#features" className="hover:text-slate-900 transition-colors">Features</a></li>
                  <li><a href="#workflow" className="hover:text-slate-900 transition-colors">Workflow</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-3 md:mb-4 tracking-tight">Legal</h4>
                <ul className="space-y-2 md:space-y-3 text-slate-500">
                  <li><a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="hover:text-slate-900 transition-colors">Terms of Service</a></li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="border-t border-slate-200/50 pt-6 md:pt-8 flex flex-col-reverse md:flex-row justify-between items-center gap-3 md:gap-4">
            <div className="text-slate-400 text-xs md:text-sm">
              © {new Date().getFullYear()} Lexicon Systems.
            </div>
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-slate-400 text-xs md:text-sm">All systems operational</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
