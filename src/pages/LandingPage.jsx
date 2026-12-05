import { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import {
  Sparkles,
  ArrowUpRight,
  Wand2,
  FileCheck2,
  X,
  Upload,
  Target,
  FileText,
  ChevronDown,
  Terminal,
  CheckCircle2,
} from 'lucide-react';
import useResumeStore from '../store/useResumeStore';
import useAdminStore from '../store/useAdminStore';
import { TEMPLATES_CATALOG, TEMPLATE_CATEGORIES } from '../data/templatesCatalog';
import ResumeOutput from '../components/resume/ResumeOutput';

const SAMPLE_RESUME_DATA = {
  personalInfo: {
    fullName: 'Aarav Sharma',
    role: 'Senior Full-Stack Engineer',
    email: 'aarav.sharma@example.com',
    phone: '+91-98100-45210',
    location: 'Bengaluru, India',
    linkedin: 'linkedin.com/in/aarav-sharma',
    github: 'github.com/aaravsharma',
    website: 'aaravsharma.dev',
    photo: '',
    logo: '',
  },
  summary: 'Full-Stack Software Engineer with 4+ years of experience building scalable React, Next.js, and Node.js cloud platforms serving 500K+ monthly active users.',
  education: [
    { id: 'e1', year: '2021', degree: 'B.Tech, Computer Science & Engineering', school: 'NIT Surathkal', grade: '8.9 CGPA' },
  ],
  experience: [
    {
      id: 'x1',
      role: 'Senior Software Engineer',
      company: 'NovaCloud Systems',
      dates: 'Jan 2023 - Present',
      bullets: [
        'Architected a distributed React + TypeScript analytics dashboard, cutting p95 page load latency by 42%.',
        'Led migration of 14 microservices to Node.js and PostgreSQL, supporting 3x traffic growth with 99.98% uptime.',
      ],
    },
    {
      id: 'x2',
      role: 'Software Engineer',
      company: 'FinEdge Labs',
      dates: 'Jul 2021 - Dec 2022',
      bullets: [
        'Built real-time KYC verification workflows integrated with REST APIs, reducing onboarding drop-off by 28%.',
        'Automated CI/CD test pipelines in GitHub Actions, lowering production regressions by 35%.',
      ],
    },
  ],
  projects: [
    {
      id: 'p1',
      name: 'PulseMetrics AI',
      technologies: 'Next.js, Tailwind CSS, Supabase, Python',
      bullets: [
        'Engineered an AI log anomaly detector processing 50K+ events/min with real-time Slack alerting.',
      ],
    },
  ],
  skills: {
    Languages: 'TypeScript, JavaScript, Python, SQL',
    Frontend: 'React, Next.js, Tailwind CSS, Zustand',
    'Backend & Cloud': 'Node.js, PostgreSQL, Supabase, AWS, Docker',
  },
  achievements: [
    'Winner, National FinTech Hackathon 2023 (1st among 420 teams).',
    'AWS Certified Solutions Architect – Associate.',
  ],
  sectionOrder: ['summary', 'education', 'experience', 'projects', 'skills', 'achievements'],
};

const ROLE_DATA = {
  'TECH & AI': {
    headline: 'SHORTLISTED',
    caption: 'Highlight GitHub projects, tech stacks, and latency metrics that pass engineering ATS filters.',
    atsStat: '98% ATS Match',
    atsSub: 'React • Python • System Design',
    tplName: 'Dense Academic',
  },
  DESIGN: {
    headline: 'NOTICED FIRST',
    caption: 'Showcase case studies, product metrics, and clean visual hierarchy without breaking margins.',
    atsStat: '96% Visual Clarity',
    atsSub: 'Figma • UX Research • Growth',
    tplName: 'Apex Modern',
  },
  EXECUTIVE: {
    headline: 'HIRED FASTER',
    caption: 'Lead with strategic impact, team scale, and revenue outcomes built for leadership roles.',
    atsStat: '99% Impact Score',
    atsSub: 'Strategy • P&L • Leadership',
    tplName: 'Executive Gold',
  },
  GRADUATE: {
    headline: 'INTERVIEW CALLS',
    caption: 'Spotlight your CGPA, coursework, hackathons, and internships in an ATS-ready format.',
    atsStat: '95% Grad ATS Fit',
    atsSub: 'Projects • Internships • CGPA',
    tplName: 'Oxford Scholar',
  },
};

const STUDIO_TABS = [
  {
    id: 'import',
    icon: Upload,
    title: 'Smart Resume Import',
    desc: 'Drop in any PDF, DOCX, or TXT resume and populate every section in seconds.',
  },
  {
    id: 'editor',
    icon: FileText,
    title: 'Master Content Editor',
    desc: 'Edit sections live with 1-page capacity tracking and AI bullet enhancement.',
  },
  {
    id: 'ats',
    icon: Target,
    title: 'ATS Diagnostics',
    desc: 'Benchmark your resume against any job description with a 0–100 score.',
  },
  {
    id: 'latex',
    icon: Terminal,
    title: 'AI & LaTeX Studio',
    desc: 'Generate resumes from rough notes or fine-tune raw LaTeX code live.',
  },
];

const TEMPLATE_CARDS = [
  {
    id: 'dense',
    name: 'Dense Academic',
    category: 'Tech / Research',
    backdrop: 'from-[#DCE6E8] to-[#EEF3F4]',
    headerStyle: 'center-line',
    accent: '#58828B',
  },
  {
    id: 'apex',
    name: 'Apex Modern',
    category: 'Engineering',
    backdrop: 'from-[#F6DCE1] to-[#FBF2F4]',
    headerStyle: 'bold-center',
    accent: '#1A1C1E',
  },
  {
    id: 'executive',
    name: 'Executive Gold',
    category: 'Management',
    backdrop: 'from-[#E5ECEE] to-[#F4F6F7]',
    headerStyle: 'left-bar',
    accent: '#D58577',
  },
  {
    id: 'academic',
    name: 'Oxford Scholar',
    category: 'Academic',
    backdrop: 'from-[#E4E7EA] to-[#F4F6F7]',
    headerStyle: 'double-rule',
    accent: '#466B73',
  },
  {
    id: 'classic',
    name: 'The Partner',
    category: 'Legal / Finance',
    backdrop: 'from-[#DCE6E8] to-[#F4F6F7]',
    headerStyle: 'left-clean',
    accent: '#3B4248',
  },
];

const ATS_PRESETS = {
  Frontend: {
    score: 92,
    matched: ['React', 'TypeScript', 'Tailwind', 'REST APIs', 'CI/CD'],
    missing: ['GraphQL', 'Web Vitals (%)'],
  },
  'AI / ML': {
    score: 95,
    matched: ['Python', 'RAG', 'FAISS', 'PyTorch', 'FastAPI'],
    missing: ['Kubernetes', 'Latency (ms)'],
  },
  Product: {
    score: 89,
    matched: ['Roadmaps', 'A/B Testing', 'SQL', 'Cross-Functional'],
    missing: ['ARR Impact ($)', 'Retention %'],
  },
};

const POLISH_EXAMPLES = [
  {
    label: 'Backend',
    before: 'Worked on backend APIs and helped the team optimize database queries for our web app.',
    after: 'Engineered Node.js & PostgreSQL APIs serving 2M+ daily requests, cutting p95 query latency by 42%.',
  },
  {
    label: 'AI / ML',
    before: 'Built a search feature using LLMs and vector databases for user queries.',
    after: 'Architected a FAISS RAG pipeline achieving sub-1.8s LLM responses and 40% fewer irrelevant results.',
  },
  {
    label: 'Product',
    before: 'Managed feature releases and worked with engineers on onboarding.',
    after: 'Led 3 major feature launches with a 5-person squad, lifting day-7 user activation by 28%.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'What file formats and sizes can I upload?',
    a: 'You can upload PDF, DOCX, or TXT resumes up to 5 MB in Smart Import or ATS Diagnostics. Your file is parsed directly in the browser.',
  },
  {
    q: 'How does ATS Diagnostics work?',
    a: 'Paste your target role and job description, then compare either your current studio resume or an uploaded file. Lexicon scores keyword coverage, phrase matches, impact metrics, and section completeness from 0 to 100.',
  },
  {
    q: 'What export formats are supported?',
    a: 'Export your resume as an ATS-readable PDF or an editable Microsoft Word (.docx) document in one click, and save Version History checkpoints anytime.',
  },
  {
    q: 'Can I switch templates without rewriting my resume?',
    a: 'Yes. All 110+ templates, accent colors, and font settings share the same underlying resume data, so switching designs updates your live preview instantaneously.',
  },
  {
    q: 'How does AI Bullet Polishing & LaTeX Studio work?',
    a: 'Inside Master Content, click the AI sparkle icon on any experience bullet to rewrite it into a quantified STAR achievement. Or use the AI & LaTeX tab to generate a full resume from rough notes.',
  },
  {
    q: 'Can I save different versions of my resume for different jobs?',
    a: 'Yes. Version History lets you save named snapshots of your resume, preview them side-by-side, and restore any previous version in one click.',
  },
];

const PerspectiveReveal = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 28, rotateX: 10, scale: 0.97 }}
    whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{
      duration: 0.65,
      delay,
      ease: [0.16, 1, 0.3, 1],
    }}
    style={{ transformPerspective: 1100 }}
    className={className}
  >
    {children}
  </motion.div>
);

const SpotlightSurface = ({ children, className = '', onClick }) => {
  const ref = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(500px circle at ${coords.x}px ${coords.y}px, rgba(244,199,206,0.16), transparent 45%)`,
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};

const TiltTemplateCard = ({ tpl, onClick }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 12 });
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      style={{ transformPerspective: 900 }}
      onClick={onClick}
      className={`group rounded-[1.5rem] bg-gradient-to-b ${tpl.backdrop} p-4 pt-5 flex flex-col justify-between cursor-pointer hover:shadow-lg transition-shadow h-full`}
    >
      <div className="bg-white rounded-xl overflow-hidden h-44 shadow-xs relative group-hover:-translate-y-1 transition-transform border border-black/5">
        {tpl.visual ? (
          <div className="w-[794px] origin-top-left pointer-events-none" style={{ transform: 'scale(0.24)' }}>
            <ResumeOutput data={SAMPLE_RESUME_DATA} template={tpl.id} visual={tpl.visual} isMock />
          </div>
        ) : (
          <div className="p-3.5 h-full flex flex-col justify-between">
            <div className="h-2.5 w-20 bg-[#1A1C1E] rounded-full" />
            <div className="space-y-1.5">
              <div className="h-1.5 w-full bg-gray-200 rounded-full" />
              <div className="h-1.5 w-4/5 bg-gray-200 rounded-full" />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-2.5">
          <span className="bg-white text-[#1A1C1E] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
            Preview Template
          </span>
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between">
        <div>
          <h3 className="font-display-tight text-base uppercase text-[#1A1C1E]">{tpl.name}</h3>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6068]">{tpl.category}</p>
        </div>
        <span className="w-7 h-7 rounded-full bg-white text-[#1A1C1E] group-hover:bg-[#1A1C1E] group-hover:text-white flex items-center justify-center transition-colors">
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </motion.div>
  );
};

const LandingPage = ({ onStart = () => {}, onSignIn = () => {}, onSignUp = () => {}, isAuthenticated = false }) => {
  const [selectedRole, setSelectedRole] = useState('TECH & AI');
  const [activeStudioTab, setActiveStudioTab] = useState('import');
  const [atsPreset, setAtsPreset] = useState('Frontend');
  const [polishIdx, setPolishIdx] = useState(0);
  const [isPolished, setIsPolished] = useState(true);
  const [previewColor, setPreviewColor] = useState('#58828B');
  const [previewFont, setPreviewFont] = useState('Inter');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [landingTplCat, setLandingTplCat] = useState('All');
  const [landingTplCount, setLandingTplCount] = useState(10);

  const setVisual = useResumeStore((s) => s.setVisual);
  const setActiveTemplate = useResumeStore((s) => s.setActiveTemplate);
  const maxUploadMB = useAdminStore((s) => s.config.upload.maxUploadMB);
  const footerBranding = useAdminStore((s) => s.config.landing.footerBranding);

  // Scroll-linked top hairline progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  // Spring-loaded 3D parallax for Hero centerpiece
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 18, mass: 0.3 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 18, mass: 0.3 });

  const svgX = useTransform(springX, (v) => v * 0.9);
  const svgY = useTransform(springY, (v) => v * 0.9);
  const leftCardX = useTransform(springX, (v) => v * -0.55);
  const leftCardY = useTransform(springY, (v) => v * -0.55);
  const rightCardX = useTransform(springX, (v) => v * 0.55);
  const rightCardY = useTransform(springY, (v) => v * -0.55);

  const activeRoleData = ROLE_DATA[selectedRole] || ROLE_DATA['TECH & AI'];

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 24);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * 16);
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const openEditorModal = () => {
    if (!isAuthenticated) {
      onSignUp();
      return;
    }
    onStart();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-white text-[#1A1C1E] font-sans antialiased min-h-screen selection:bg-[#58828B] selection:text-white">
        <style>{`
          .font-display-tight {
            font-family: 'Anton', sans-serif;
            letter-spacing: 0.015em;
            line-height: 0.94;
          }
          @keyframes floatSlow {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-6px) rotate(1deg); }
          }
          .animate-float-slow {
            animation: floatSlow 6s ease-in-out infinite;
          }
        `}</style>

        {/* Scroll-Driven Top Progress Hairline */}
        <motion.div
          style={{ scaleX }}
          className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#58828B] via-[#F4C7CE] to-[#1A1C1E] origin-left z-50 pointer-events-none"
        />

        <main className="w-full px-3 sm:px-5 pt-3 pb-8">
          {/* HERO SECTION WITH INTEGRATED NOTCHED NAVBAR & BOTTOM-LEFT CUTOUT */}
          <section id="home" className="relative w-full">
            {/* Top Navigation Overlay Bar */}
            <div className="relative z-30 flex flex-wrap items-center justify-between gap-3 pb-3 lg:pb-0 lg:mb-[-54px]">
              <div className="bg-white rounded-full lg:rounded-none lg:rounded-br-[1.75rem] pr-3 py-1.5 lg:pr-5 lg:pb-3 lg:pt-1 flex items-center gap-1.5 sm:gap-2">
                <a href="#home" className="flex items-center gap-2 pr-2 mr-1 group" aria-label="Lexicon Home">
                  <div className="w-9 h-9 rounded-full bg-[#1A1C1E] text-white flex items-center justify-center group-hover:bg-[#58828B] transition-colors shadow-xs">
                    <span className="font-serif italic text-base leading-none pr-0.5">L</span>
                  </div>
                  <span className="font-bold text-sm tracking-tight text-[#1A1C1E]">Lexicon.</span>
                </a>

                <nav className="flex items-center gap-1 sm:gap-2 text-xs sm:text-[13px] font-medium">
                  <a href="#home" className="bg-[#1A1C1E] text-white px-4 py-1.5 rounded-full transition">
                    Home
                  </a>
                  <a href="#features" className="text-[#1A1C1E] hover:bg-[#F4F6F7] px-3 py-1.5 rounded-full transition">
                    Studio
                  </a>
                  <a href="#templates" className="text-[#1A1C1E] hover:bg-[#F4F6F7] px-3 py-1.5 rounded-full transition">
                    Templates
                  </a>
                  <a href="#how-it-works" className="hidden sm:inline-block text-[#1A1C1E] hover:bg-[#F4F6F7] px-3 py-1.5 rounded-full transition">
                    How it works
                  </a>
                  <a href="#faq" className="hidden sm:inline-block text-[#1A1C1E] hover:bg-[#F4F6F7] px-3 py-1.5 rounded-full transition">
                    FAQ
                  </a>
                </nav>
              </div>

              <div className="bg-white rounded-full lg:rounded-none lg:rounded-bl-[1.75rem] pl-3 py-1.5 lg:pl-5 lg:pb-3 lg:pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSignIn}
                  className="hidden sm:inline-block text-xs sm:text-[13px] font-semibold text-[#1A1C1E] hover:bg-[#F4F6F7] px-3.5 py-2 rounded-full transition cursor-pointer"
                >
                  Sign in
                </button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => openEditorModal()}
                  className="flex items-center gap-2 bg-[#F4F6F7] hover:bg-[#E8ECEF] text-[#1A1C1E] text-xs sm:text-[13px] font-semibold px-4 py-2 rounded-full transition cursor-pointer group"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#58828B] group-hover:rotate-12 transition-transform" />
                  <span>Build resume with Lexicon</span>
                </motion.button>
              </div>
            </div>

            {/* Teal-Slate 3D Stylized Hero Banner */}
            <div
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              className="relative w-full min-h-[560px] sm:min-h-[600px] lg:min-h-[640px] rounded-[1.75rem] bg-gradient-to-b from-[#658E97] via-[#58828B] to-[#6E939B] overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-12"
            >
              {/* 3D Clay-Style Visual Art Scene */}
              <div className="absolute inset-0 select-none overflow-hidden">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-[640px] h-[360px] bg-[#F4C7CE]/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute top-12 right-[16%] sm:right-[22%] w-6 h-6 rounded-full bg-gradient-to-br from-white via-[#F3ECEE] to-[#C8BEC4] shadow-lg animate-float-slow pointer-events-none"></div>

                {/* Left Floating Interactive Glass Metric Card */}
                <motion.button
                  type="button"
                  onClick={onStart}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ scale: 1.05 }}
                  style={{ x: leftCardX, y: leftCardY }}
                  className="hidden lg:flex items-center gap-3 absolute top-28 left-12 z-20 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 rounded-2xl px-4 py-3 shadow-lg transition-colors cursor-pointer text-left"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeRoleData.atsStat}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="text-white text-xs font-bold leading-none">{activeRoleData.atsStat}</p>
                      <p className="text-white/80 text-[10px] mt-1">{activeRoleData.atsSub}</p>
                    </motion.div>
                  </AnimatePresence>
                </motion.button>

                {/* Right Floating Interactive Glass Template Card */}
                <motion.button
                  type="button"
                  onClick={() => openEditorModal(activeRoleData.tplName)}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ scale: 1.05 }}
                  style={{ x: rightCardX, y: rightCardY }}
                  className="hidden lg:flex items-center gap-3 absolute top-28 right-12 z-20 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 rounded-2xl px-4 py-3 shadow-lg transition-colors cursor-pointer text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/95 text-[#1A1C1E] flex items-center justify-center font-display-tight text-xs shrink-0">
                    PDF
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeRoleData.tplName}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="text-white text-xs font-bold leading-none">{activeRoleData.tplName}</p>
                      <p className="text-white/80 text-[10px] mt-1">Click to try this template ↗</p>
                    </motion.div>
                  </AnimatePresence>
                </motion.button>

                <motion.svg
                  initial={{ opacity: 0, scale: 0.92, y: 18 }}
                  animate={{ opacity: 0.95, scale: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  style={{ x: svgX, y: svgY }}
                  className="absolute -top-6 sm:-top-4 left-1/2 -translate-x-1/2 w-[540px] sm:w-[680px] lg:w-[740px] h-auto pointer-events-none"
                  viewBox="0 0 800 500"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <radialGradient id="pinkCloudMain" cx="42%" cy="32%" r="65%">
                      <stop offset="0%" stopColor="#FFF5F7" />
                      <stop offset="45%" stopColor="#F6CDD3" />
                      <stop offset="82%" stopColor="#DDA6AF" />
                      <stop offset="100%" stopColor="#B9838D" />
                    </radialGradient>
                    <radialGradient id="pinkCloudShadow" cx="35%" cy="30%" r="68%">
                      <stop offset="0%" stopColor="#FCE3E7" />
                      <stop offset="55%" stopColor="#E7B3BC" />
                      <stop offset="100%" stopColor="#B07A84" />
                    </radialGradient>
                    <linearGradient id="resumeCard3D" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#E4E9EC" />
                    </linearGradient>
                    <linearGradient id="terracottaAccent" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#D98B7C" />
                      <stop offset="100%" stopColor="#A85D50" />
                    </linearGradient>
                    <filter id="softClayShadow" x="-15%" y="-15%" width="130%" height="130%">
                      <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#2D464C" floodOpacity="0.28" />
                    </filter>
                  </defs>

                  <g filter="url(#softClayShadow)">
                    <circle cx="245" cy="215" r="42" fill="url(#pinkCloudShadow)" />
                    <circle cx="272" cy="202" r="34" fill="url(#pinkCloudMain)" />
                    <rect x="256" y="245" width="12" height="45" rx="6" fill="#C48F98" />
                  </g>

                  <g filter="url(#softClayShadow)">
                    <circle cx="535" cy="185" r="46" fill="url(#pinkCloudMain)" />
                    <circle cx="566" cy="204" r="34" fill="url(#pinkCloudShadow)" />
                    <circle cx="512" cy="208" r="30" fill="url(#pinkCloudShadow)" />
                    <rect x="536" y="225" width="13" height="55" rx="6" fill="#BA8690" />
                  </g>

                  <g filter="url(#softClayShadow)">
                    <circle cx="385" cy="150" r="88" fill="url(#pinkCloudMain)" />
                    <circle cx="315" cy="195" r="68" fill="url(#pinkCloudShadow)" />
                    <circle cx="458" cy="188" r="74" fill="url(#pinkCloudMain)" />
                    <circle cx="385" cy="210" r="82" fill="url(#pinkCloudMain)" />
                    <circle cx="345" cy="135" r="55" fill="url(#pinkCloudMain)" />
                    <circle cx="430" cy="132" r="52" fill="url(#pinkCloudMain)" />
                  </g>

                  <g filter="url(#softClayShadow)" transform="translate(275, 225)">
                    <rect x="10" y="95" width="230" height="24" rx="12" fill="#D5DEE2" />
                    <rect x="22" y="28" width="76" height="72" rx="10" fill="url(#resumeCard3D)" />
                    <rect x="22" y="22" width="76" height="14" rx="7" fill="url(#terracottaAccent)" />
                    <rect x="33" y="46" width="32" height="6" rx="3" fill="#58828B" />
                    <rect x="33" y="58" width="54" height="5" rx="2.5" fill="#B7C4C9" />
                    <rect x="33" y="68" width="46" height="5" rx="2.5" fill="#B7C4C9" />
                    <rect x="33" y="78" width="50" height="5" rx="2.5" fill="#B7C4C9" />

                    <rect x="86" y="4" width="94" height="98" rx="12" fill="url(#resumeCard3D)" />
                    <path
                      d="M86 16C86 9.37258 91.3726 4 98 4H168C174.627 4 180 9.37258 180 16V24H86V16Z"
                      fill="url(#terracottaAccent)"
                    />
                    <circle cx="110" cy="44" r="11" fill="#F4C7CE" />
                    <rect x="128" y="37" width="38" height="6" rx="3" fill="#466B73" />
                    <rect x="128" y="47" width="28" height="5" rx="2.5" fill="#9EB0B7" />
                    <rect x="99" y="64" width="20" height="14" rx="4" fill="#69929B" />
                    <rect x="123" y="64" width="20" height="14" rx="4" fill="#69929B" />
                    <rect x="147" y="64" width="20" height="14" rx="4" fill="#69929B" />
                    <rect x="99" y="82" width="68" height="8" rx="4" fill="#CBD5D9" />

                    <rect x="168" y="34" width="64" height="66" rx="10" fill="url(#resumeCard3D)" />
                    <circle cx="200" cy="54" r="10" fill="#58828B" />
                    <path
                      d="M196 54L199 57L205 51"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect x="180" y="72" width="40" height="5" rx="2.5" fill="#B7C4C9" />
                    <rect x="180" y="82" width="30" height="5" rx="2.5" fill="#B7C4C9" />
                  </g>
                </motion.svg>

                <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-[#3F636B]/80 via-[#4E767F]/35 to-transparent pointer-events-none"></div>
              </div>

              <div className="h-24 lg:h-36"></div>

              {/* Center-Bottom Hero Typography & Interactive Template Category Pills */}
              <div className="relative z-20 mt-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-4 lg:gap-8 lg:mb-6">
                  <div className="lg:col-span-5 lg:pb-6 overflow-hidden">
                    <motion.h1
                      initial={{ y: 50, opacity: 0, filter: 'blur(8px)' }}
                      animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                      className="font-display-tight text-white text-[3.4rem] sm:text-[4.6rem] xl:text-[5.5rem] uppercase tracking-tight"
                    >
                      CRAFTED TO GET
                    </motion.h1>
                  </div>

                  <div className="lg:col-span-7 flex flex-col items-start justify-end">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={activeRoleData.caption}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="text-white/95 text-xs sm:text-[13px] leading-relaxed max-w-[420px] mb-3.5 font-normal"
                      >
                        {activeRoleData.caption}
                      </motion.p>
                    </AnimatePresence>

                    <div className="flex flex-wrap items-center gap-2">
                      {Object.keys(ROLE_DATA).map((roleKey) => {
                        const active = selectedRole === roleKey;
                        return (
                          <button
                            key={roleKey}
                            type="button"
                            onClick={() => setSelectedRole(roleKey)}
                            className={`relative text-[10px] sm:text-[11px] tracking-wider uppercase px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                              active ? 'text-[#1A1C1E] font-bold' : 'text-white font-semibold hover:bg-white/20 bg-white/10 backdrop-blur-xs'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="heroRolePill"
                                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                className="absolute inset-0 bg-white rounded-full shadow-xs"
                              />
                            )}
                            <span className="relative z-10">{roleKey}</span>
                          </button>
                        );
                      })}
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={onStart}
                        className="bg-[#1A1C1E] hover:bg-black text-white text-[10px] sm:text-[11px] font-bold tracking-wider uppercase px-4 py-1.5 rounded-full shadow-sm transition cursor-pointer inline-flex items-center gap-1"
                      >
                        Start Building Free <ArrowUpRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  </div>
                </div>

                {/* Slot-Machine Kinetic Second Line */}
                <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-4 lg:gap-8 mt-2 lg:mt-0">
                  <div className="hidden lg:block lg:col-span-5"></div>
                  <div className="lg:col-span-7 pb-2 overflow-hidden" style={{ perspective: 900 }}>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeRoleData.headline}
                        initial={{ y: 40, opacity: 0, rotateX: 35, filter: 'blur(6px)' }}
                        animate={{ y: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)' }}
                        exit={{ y: -35, opacity: 0, rotateX: -35, filter: 'blur(6px)' }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        className="font-display-tight text-white text-[3.4rem] sm:text-[4.6rem] xl:text-[5.5rem] uppercase tracking-tight"
                      >
                        {activeRoleData.headline}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            {/* Signature Bottom-Left White Cutout Box Overlapping the Hero Banner */}
            <div className="relative lg:absolute lg:bottom-0 lg:left-0 z-30 mt-5 lg:mt-0 bg-white lg:rounded-tr-[2.25rem] lg:pt-6 lg:pr-8 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-start justify-between gap-4 lg:w-[340px]">
              <div>
                <h2 className="font-display-tight text-[#1A1C1E] text-[2rem] sm:text-[2.25rem] uppercase leading-[0.95]">
                  RESUMES FOR
                  <br />
                  ANY CAREER
                  <br />
                  MILESTONES
                </h2>
                <p className="text-[#5A6068] text-[13px] leading-relaxed mt-2.5 max-w-[280px]">
                  110+ free templates &amp; live editing. Choose according to your career goals and target role.
                </p>
              </div>

              <div className="flex items-center gap-2 lg:absolute lg:bottom-4 lg:-right-22 bg-white/95 lg:bg-transparent p-1.5 lg:p-0 rounded-full">
                <div
                  className="w-9 h-9 rounded-full overflow-hidden shadow-md bg-[#E6D5D8] flex items-center justify-center"
                  title="AI Career Coach"
                >
                  <svg className="w-full h-full" viewBox="0 0 40 40" fill="none">
                    <rect width="40" height="40" fill="#E8D2D5" />
                    <circle cx="20" cy="15" r="7" fill="#58828B" />
                    <path d="M8 36C8 29.3726 13.3726 24 20 24C26.6274 24 32 29.3726 32 36" fill="#3B5B63" />
                  </svg>
                </div>
                <div
                  className="w-9 h-9 rounded-full overflow-hidden shadow-md bg-[#D3E0E3] flex items-center justify-center -ml-1"
                  title="ATS Diagnostics Engine"
                >
                  <svg className="w-full h-full" viewBox="0 0 40 40" fill="none">
                    <rect width="40" height="40" fill="#CBDCE0" />
                    <circle cx="20" cy="15" r="7" fill="#C97A6D" />
                    <path d="M8 36C8 29.3726 13.3726 24 20 24C26.6274 24 32 29.3726 32 36" fill="#23272A" />
                  </svg>
                </div>
              </div>
            </div>
          </section>

          {/* LOWER 3-COLUMN ASYMMETRIC BENTO SECTION (EQUAL HEIGHT) */}
          <section className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <PerspectiveReveal delay={0.05} className="md:col-span-4 flex">
              <div
                onClick={() => openEditorModal('Minimalist Executive')}
                className="group relative w-full min-h-[265px] rounded-[1.5rem] bg-gradient-to-b from-[#779CA4] via-[#8EAAB1] to-[#C8D4D8] overflow-hidden cursor-pointer hover:shadow-lg transition-all p-5 flex items-end justify-center"
              >
                <div className="absolute -left-6 bottom-6 w-24 h-24 rounded-full bg-[#F4C7CE] opacity-90 blur-[1px] group-hover:scale-105 transition-transform"></div>
                <div className="absolute -left-2 bottom-16 w-16 h-16 rounded-full bg-[#FADCE1] opacity-95"></div>
                <div className="absolute -right-5 bottom-8 w-24 h-24 rounded-full bg-[#EBB6BF] opacity-90 group-hover:scale-105 transition-transform"></div>
                <div className="absolute right-2 bottom-20 w-14 h-14 rounded-full bg-[#F8D5DB] opacity-95"></div>

                <button
                  type="button"
                  aria-label="Open Template"
                  className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white text-[#1A1C1E] flex items-center justify-center shadow-sm group-hover:scale-110 group-hover:bg-[#1A1C1E] group-hover:text-white transition-all"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <div className="relative z-10 w-[142px] h-[178px] bg-white rounded-t-xl shadow-[0_12px_30px_rgba(0,0,0,0.16)] p-3.5 flex flex-col justify-between group-hover:-translate-y-1.5 transition-transform duration-300">
                  <div>
                    <div className="flex items-center gap-2 pb-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#D58577] flex items-center justify-center text-white font-display text-xs">
                        LX
                      </div>
                      <div className="space-y-1 flex-1">
                        <div className="h-2 w-16 bg-[#1A1C1E] rounded-full"></div>
                        <div className="h-1.5 w-11 bg-[#58828B] rounded-full"></div>
                      </div>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <div className="h-1.5 w-full bg-gray-200 rounded-full"></div>
                      <div className="h-1.5 w-5/6 bg-gray-200 rounded-full"></div>
                      <div className="h-1.5 w-4/6 bg-gray-200 rounded-full"></div>
                    </div>
                  </div>
                  <div className="bg-[#F3F6F7] rounded-lg p-1.5 flex items-center justify-between">
                    <span className="text-[8px] font-bold text-[#466B73] uppercase tracking-wider">ATS Score</span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">99%</span>
                  </div>
                </div>
              </div>
            </PerspectiveReveal>

            <PerspectiveReveal delay={0.12} className="md:col-span-4 bg-[#F4F6F7] rounded-[1.5rem] p-6 sm:p-7 flex flex-col justify-between min-h-[265px]">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] mb-2">
                  Why Lexicon
                </span>
                <h2 className="font-display-tight text-[#1A1C1E] text-[2rem] sm:text-[2.3rem] uppercase leading-[0.97]">
                  BENEFITS YOU
                  <br />
                  CAN GET BY USING
                  <br />
                  OUR EDITOR
                </h2>
                <p className="text-[#5A6068] text-xs leading-relaxed mt-3">
                  Built for speed: import your existing CV, tailor every bullet for ATS, and export cleanly in seconds.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onStart}
                  className="inline-flex items-center justify-center bg-[#1A1C1E] hover:bg-[#58828B] text-white text-[11px] font-bold uppercase tracking-wider px-6 py-3 rounded-full transition-colors cursor-pointer"
                >
                  TRY LEXICON FREE
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onSignUp}
                  className="inline-flex items-center justify-center bg-white hover:bg-[#E8ECEF] text-[#1A1C1E] text-[11px] font-bold uppercase tracking-wider px-6 py-3 rounded-full transition-colors cursor-pointer"
                >
                  SIGN UP
                </motion.button>
              </div>
            </PerspectiveReveal>

            <PerspectiveReveal delay={0.18} className="md:col-span-4 flex flex-col justify-between gap-3 min-h-[265px]">
              <motion.div
                whileHover={{ x: 4 }}
                className="flex-1 bg-[#F4F6F7] hover:bg-[#EEF2F3] rounded-2xl p-4 flex items-center gap-3.5 group cursor-pointer transition-colors"
                onClick={() => openEditorModal('ATS Keyword Engine')}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F4C7CE] to-[#D99BA5] shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <div className="w-7 h-8 bg-white rounded-md flex flex-col items-center justify-center p-1">
                    <div className="w-4 h-1 bg-[#D58577] rounded-full mb-1"></div>
                    <div className="w-4 h-0.5 bg-gray-300 rounded-full mb-0.5"></div>
                    <div className="w-3 h-0.5 bg-gray-300 rounded-full"></div>
                  </div>
                </div>
                <div>
                  <h3 className="font-display-tight text-[#1A1C1E] text-[15px] tracking-wide uppercase">
                    ATS KEYWORD ENGINE
                  </h3>
                  <p className="text-[#5A6068] text-[11.5px] leading-snug mt-0.5">
                    Aligns bullet points with job descriptions to pass automated screening.
                  </p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ x: 4 }}
                className="flex-1 bg-[#F4F6F7] hover:bg-[#EEF2F3] rounded-2xl p-4 flex items-center gap-3.5 group cursor-pointer transition-colors"
                onClick={() => openEditorModal('AI Bullet Polishing')}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#69929B] to-[#4A7078] shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#4A7078]">
                    <Wand2 className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display-tight text-[#1A1C1E] text-[15px] tracking-wide uppercase">
                    AI BULLET POLISHING
                  </h3>
                  <p className="text-[#5A6068] text-[11.5px] leading-snug mt-0.5">
                    Transforms passive duties into quantified achievements in one click.
                  </p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ x: 4 }}
                className="flex-1 bg-[#F4F6F7] hover:bg-[#EEF2F3] rounded-2xl p-4 flex items-center gap-3.5 group cursor-pointer transition-colors"
                onClick={() => openEditorModal('Instant PDF & DOCX')}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F6D5DA] via-[#E8EFF1] to-[#87ABB3] shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-[#D58577]">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display-tight text-[#1A1C1E] text-[15px] tracking-wide uppercase">
                    INSTANT PDF &amp; DOCX
                  </h3>
                  <p className="text-[#5A6068] text-[11.5px] leading-snug mt-0.5">
                    Pixel-perfect formatting that never breaks margins or spacing.
                  </p>
                </div>
              </motion.div>
            </PerspectiveReveal>
          </section>

          {/* SECTION 2: INTERACTIVE STUDIO SHOWCASE */}
          <PerspectiveReveal className="mt-10">
            <section id="features" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 bg-[#F4F6F7] rounded-[1.75rem] p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-white px-3 py-1 rounded-full mb-3">
                    Inside The Studio
                  </span>
                  <h2 className="font-display-tight text-[#1A1C1E] text-[2rem] sm:text-[2.4rem] uppercase leading-[0.95] mb-5">
                    EVERY TOOL IN ONE WORKSPACE
                  </h2>

                  <div className="space-y-2.5">
                    {STUDIO_TABS.map((tab) => {
                      const Icon = tab.icon;
                      const active = activeStudioTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveStudioTab(tab.id)}
                          className={`relative w-full text-left p-4 rounded-2xl transition-colors flex items-start gap-3.5 cursor-pointer ${
                            active ? 'text-white' : 'bg-white hover:bg-[#EEF3F4] text-[#1A1C1E]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="studioTabPill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                              className="absolute inset-0 bg-[#1A1C1E] rounded-2xl shadow-md"
                            />
                          )}
                          <div
                            className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              active ? 'bg-[#58828B] text-white' : 'bg-[#F4F6F7] text-[#58828B]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="relative z-10">
                            <p className="text-sm font-bold">{tab.title}</p>
                            <p className={`text-xs mt-0.5 leading-relaxed ${active ? 'text-white/75' : 'text-[#5A6068]'}`}>
                              {tab.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <SpotlightSurface className="lg:col-span-7 bg-gradient-to-br from-[#EEF3F4] to-[#FBF2F4] rounded-[1.75rem] p-6 sm:p-8">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D58577]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#58828B]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1A1C1E]" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#58828B] bg-white px-3 py-1 rounded-full">
                    Live Workspace Preview
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {activeStudioTab === 'import' && (
                    <motion.div
                      key="import"
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm flex-1 flex flex-col justify-center items-center text-center"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-[#FBF2F4] text-[#D58577] flex items-center justify-center mb-4">
                        <Upload className="w-7 h-7" />
                      </div>
                      <h3 className="font-display-tight text-2xl uppercase text-[#1A1C1E]">DROP YOUR RESUME HERE</h3>
                      <p className="text-xs text-[#5A6068] mt-1.5 max-w-sm">
                        Supports PDF, DOCX, and TXT up to {maxUploadMB} MB. AI structures your data cleanly in seconds.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2 mt-5">
                        {['Personal Info ✓', 'Experience ✓', 'Projects ✓', 'Skills ✓', 'Education ✓'].map((chip) => (
                          <span key={chip} className="text-[11px] font-semibold bg-[#EEF3F4] text-[#466B73] px-3 py-1 rounded-full">
                            {chip}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeStudioTab === 'editor' && (
                    <motion.div
                      key="editor"
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch"
                    >
                      <div className="bg-[#F4F6F7] rounded-xl p-4 space-y-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#58828B]">Master Content</p>
                        <div className="bg-white rounded-lg p-2.5">
                          <p className="text-[10px] text-[#5A6068]">Role</p>
                          <p className="text-xs font-bold text-[#1A1C1E]">Senior Product Engineer</p>
                        </div>
                        <div className="bg-white rounded-lg p-2.5">
                          <p className="text-[10px] text-[#5A6068]">AI Bullet Enhance</p>
                          <p className="text-[11px] text-[#1A1C1E] mt-0.5">
                            Reduced API latency by 42% across 3M+ daily requests...
                          </p>
                        </div>
                      </div>
                      <div className="border border-gray-100 rounded-xl p-4 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-bold uppercase text-[#1A1C1E]">A4 Live Sheet</span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              Capacity: 84%
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="h-3 w-2/3 bg-[#1A1C1E] rounded-full" />
                            <div className="h-2 w-full bg-gray-200 rounded-full" />
                            <div className="h-2 w-5/6 bg-gray-200 rounded-full" />
                            <div className="h-2 w-4/5 bg-gray-200 rounded-full" />
                          </div>
                        </div>
                        <div className="text-[10px] font-semibold text-[#58828B] pt-3">1-Page Auto-Fit Active</div>
                      </div>
                    </motion.div>
                  )}

                  {activeStudioTab === 'ats' && (
                    <motion.div
                      key="ats"
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm flex-1 flex flex-col justify-between"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#58828B]">
                            Live ATS Preset Tester
                          </p>
                          <h3 className="font-display-tight text-2xl uppercase text-[#1A1C1E]">
                            {ATS_PRESETS[atsPreset].score} / 100 MATCH SCORE
                          </h3>
                        </div>
                        <div className="flex items-center gap-1.5 bg-[#F4F6F7] p-1 rounded-full">
                          {Object.keys(ATS_PRESETS).map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setAtsPreset(preset)}
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                                atsPreset === preset ? 'bg-[#1A1C1E] text-white' : 'text-[#5A6068] hover:text-[#1A1C1E]'
                              }`}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="bg-[#F4F6F7] rounded-xl p-3.5">
                          <p className="text-[10px] font-bold uppercase text-emerald-700 mb-2">Matched Keywords</p>
                          <div className="flex flex-wrap gap-1.5">
                            {ATS_PRESETS[atsPreset].matched.map((kw) => (
                              <span key={kw} className="text-[11px] font-semibold bg-white text-[#1A1C1E] px-2.5 py-1 rounded-full">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="bg-[#FBF2F4] rounded-xl p-3.5">
                          <p className="text-[10px] font-bold uppercase text-[#A85D50] mb-2">Recommended Additions</p>
                          <div className="flex flex-wrap gap-1.5">
                            {ATS_PRESETS[atsPreset].missing.map((kw) => (
                              <span key={kw} className="text-[11px] font-semibold bg-white text-[#A85D50] px-2.5 py-1 rounded-full">
                                + {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStudioTab === 'latex' && (
                    <motion.div
                      key="latex"
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="bg-[#1A1C1E] text-white rounded-2xl p-5 sm:p-6 shadow-sm flex-1 font-mono text-xs flex flex-col justify-between"
                    >
                      <div className="space-y-2 leading-relaxed">
                        <p className="text-[#F4C7CE]">% AI-Generated LaTeX Resume</p>
                        <p>
                          <span className="text-[#87ABB3]">\section</span>&#123;Experience&#125;
                        </p>
                        <p className="pl-3">
                          <span className="text-[#D58577]">\resumeSubheading</span>&#123;Tech Lead&#125;&#123;2024 – Present&#125;
                        </p>
                        <p className="pl-6 text-white/80">
                          \item Architected RAG pipeline cutting response latency by 40%...
                        </p>
                      </div>
                      <div className="pt-4 flex items-center justify-between text-[11px] font-sans">
                        <span className="text-white/60">Fullscreen Syntax-Highlighted Editor</span>
                        <span className="bg-[#58828B] text-white px-3 py-1 rounded-full font-bold">Sync to Editor ✓</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-5 flex items-center justify-between">
                  <p className="text-xs text-[#5A6068]">Click any tab on the left to preview the workflow.</p>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={onStart}
                    className="bg-[#1A1C1E] hover:bg-[#58828B] text-white text-[11px] font-bold uppercase tracking-wider px-5 py-2.5 rounded-full transition-colors cursor-pointer"
                  >
                    Open Studio ↗
                  </motion.button>
                </div>
              </SpotlightSurface>
            </section>
          </PerspectiveReveal>

          {/* SECTION 3: VISUAL 110+ TEMPLATE SHOWCASE */}
          <section id="templates" className="mt-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2">
                  {TEMPLATES_CATALOG.length} Free Templates
                </span>
                <h2 className="font-display-tight text-[#1A1C1E] text-[2rem] sm:text-[2.5rem] uppercase leading-[0.95]">
                  SWITCH LAYOUTS IN ONE CLICK
                </h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onStart}
                className="self-start md:self-auto bg-[#1A1C1E] hover:bg-[#58828B] text-white text-[11px] font-bold uppercase tracking-wider px-5 py-2.5 rounded-full transition-colors cursor-pointer"
              >
                Explore All {TEMPLATES_CATALOG.length} Templates
              </motion.button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setLandingTplCat(cat);
                    setLandingTplCount(10);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    landingTplCat === cat
                      ? 'bg-[#1A1C1E] text-white shadow-xs'
                      : 'bg-white text-[#5A6068] border border-[#E8ECEF] hover:border-[#58828B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {(() => {
              const filtered = TEMPLATES_CATALOG.filter(
                (t) => landingTplCat === 'All' || t.categories.includes(landingTplCat)
              );
              const backdrops = [
                'from-[#DCE6E8] to-[#EEF3F4]',
                'from-[#F6DCE1] to-[#FBF2F4]',
                'from-[#E5ECEE] to-[#F4F6F7]',
                'from-[#E4E7EA] to-[#F4F6F7]',
                'from-[#DCE6E8] to-[#F4F6F7]',
              ];
              return (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {filtered.slice(0, landingTplCount).map((tpl, idx) => {
                      const cardTpl = {
                        id: tpl.id,
                        name: tpl.name,
                        category: tpl.variant,
                        backdrop: backdrops[idx % backdrops.length],
                        accent: tpl.accentColor,
                        visual: {
                          accentColor: tpl.accentColor,
                          fontFamily: tpl.fontFamily,
                          fontSize: tpl.fontSize,
                        },
                      };
                      return (
                        <PerspectiveReveal key={tpl.id} delay={(idx % 5) * 0.04}>
                          <TiltTemplateCard
                            tpl={cardTpl}
                            onClick={() => setPreviewTemplate(tpl)}
                          />
                        </PerspectiveReveal>
                      );
                    })}
                  </div>
                  {landingTplCount < filtered.length && (
                    <div className="flex justify-center mt-5">
                      <button
                        type="button"
                        onClick={() => setLandingTplCount((c) => c + 15)}
                        className="px-6 py-2.5 rounded-full bg-white border border-[#E8ECEF] hover:border-[#58828B] text-[#1A1C1E] text-xs font-bold cursor-pointer transition-colors shadow-xs"
                      >
                        Show More Templates ({filtered.length - landingTplCount} more available)
                      </button>
                    </div>
                  )}
                </>
              );
            })()}
          </section>

          {/* SECTION 3.5: STUDIO SPECS & COMPARISON */}
          <section className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <PerspectiveReveal delay={0.05} className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { value: `${maxUploadMB} MB`, label: 'Max Upload', sub: 'PDF, DOCX & TXT' },
                { value: '110+', label: 'Templates', sub: 'Instant layout switch' },
                { value: '0–100', label: 'ATS Score', sub: 'Keyword & metric audit' },
                { value: '1-PAGE', label: 'Auto-Fit', sub: 'PDF & DOCX export' },
              ].map((stat) => (
                <motion.div
                  key={stat.label}
                  whileHover={{ y: -3 }}
                  className="bg-[#F4F6F7] rounded-[1.5rem] p-5 flex flex-col justify-between"
                >
                  <div className="font-display-tight text-3xl text-[#58828B]">{stat.value}</div>
                  <div className="mt-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1A1C1E]">{stat.label}</p>
                    <p className="text-[11px] text-[#5A6068] mt-0.5">{stat.sub}</p>
                  </div>
                </motion.div>
              ))}
            </PerspectiveReveal>

            <PerspectiveReveal delay={0.12} className="lg:col-span-7 flex">
              <SpotlightSurface className="w-full bg-[#1A1C1E] text-white rounded-[1.75rem] p-6 sm:p-8">
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#F4C7CE] mb-2">
                    Why Switch From Word &amp; Docs
                  </span>
                  <h2 className="font-display-tight text-2xl sm:text-3xl uppercase text-white mb-4">
                    NO MORE BROKEN MARGINS OR GUESSWORK
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-white/85">
                    {[
                      'Browser-side PDF, DOCX & TXT parsing',
                      'Real-time 1-page capacity indicator',
                      'AI STAR bullet rewriting in one click',
                      'Job-description keyword gap analysis',
                      '8 accent colors & 6 font families',
                      'Named Version History restore points',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2.5 bg-white/10 rounded-xl px-3.5 py-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#F4C7CE] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightSurface>
            </PerspectiveReveal>
          </section>

          {/* SECTION 3.6: INTERACTIVE AI POLISH + LIVE STYLE PLAYGROUND */}
          <section className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <PerspectiveReveal delay={0.05} className="lg:col-span-7 bg-[#FBF2F4] rounded-[1.75rem] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#A85D50] bg-white px-3 py-1 rounded-full">
                    Interactive AI Bullet Polishing
                  </span>
                  <div className="flex items-center gap-1 bg-white/80 p-1 rounded-full">
                    {POLISH_EXAMPLES.map((ex, i) => (
                      <button
                        key={ex.label}
                        type="button"
                        onClick={() => setPolishIdx(i)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          polishIdx === i ? 'bg-[#1A1C1E] text-white' : 'text-[#5A6068] hover:text-[#1A1C1E]'
                        }`}
                      >
                        {ex.label}
                      </button>
                    ))}
                  </div>
                </div>

                <h2 className="font-display-tight text-[#1A1C1E] text-2xl sm:text-3xl uppercase leading-[0.96] mb-5">
                  TURN PASSIVE DUTIES INTO QUANTIFIED IMPACT
                </h2>

                <div className="bg-white rounded-2xl p-5 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isPolished ? 'bg-emerald-50 text-emerald-700' : 'bg-[#FBF2F4] text-[#A85D50]'
                      }`}
                    >
                      {isPolished ? 'After Lexicon AI (STAR Format)' : 'Before (Weak Bullet)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPolished((p) => !p)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1A1C1E] bg-[#F4F6F7] hover:bg-[#E8ECEF] px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-[#58828B]" />
                      {isPolished ? 'Show Original' : 'Polish with AI ✨'}
                    </button>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`${polishIdx}-${isPolished}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isPolished ? 'font-semibold text-[#1A1C1E]' : 'text-[#5A6068]'
                      }`}
                    >
                      “{isPolished ? POLISH_EXAMPLES[polishIdx].after : POLISH_EXAMPLES[polishIdx].before}”
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs text-[#5A6068]">Click Polish with AI or switch role examples above.</span>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onStart}
                  className="bg-[#1A1C1E] hover:bg-[#58828B] text-white text-[11px] font-bold uppercase tracking-wider px-5 py-2.5 rounded-full transition-colors cursor-pointer"
                >
                  Try AI Polish ↗
                </motion.button>
              </div>
            </PerspectiveReveal>

            <PerspectiveReveal delay={0.12} className="lg:col-span-5 bg-[#EEF3F4] rounded-[1.75rem] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#466B73] bg-white px-3 py-1 rounded-full mb-3">
                  Live Style Playground
                </span>
                <h3 className="font-display-tight text-[#1A1C1E] text-2xl uppercase leading-[0.96]">
                  COLORS, FONTS &amp; DENSITY
                </h3>

                {/* Live Mini Preview Card */}
                <div className="mt-4 bg-white rounded-2xl p-4 shadow-xs" style={{ fontFamily: previewFont }}>
                  <div className="flex items-center justify-between pb-2 border-b-2" style={{ borderColor: previewColor }}>
                    <div>
                      <p className="text-sm font-bold text-[#1A1C1E]">ALEX MORGAN</p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: previewColor }}>
                        Senior Product Engineer
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVisual('accentColor', previewColor);
                        setVisual('fontFamily', previewFont);
                        onStart();
                      }}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full text-white cursor-pointer"
                      style={{ backgroundColor: previewColor }}
                    >
                      Use Style ↗
                    </button>
                  </div>
                  <p className="text-[11px] text-[#5A6068] mt-2 leading-snug">
                    Click any color or font below to preview and carry it into the studio.
                  </p>
                </div>

                <div className="mt-3 bg-white rounded-2xl p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6068] mb-2">Accent Palettes</p>
                  <div className="flex items-center gap-2">
                    {['#58828B', '#18181b', '#4f46e5', '#059669', '#d97706', '#e11d48', '#7c3aed', '#0891b2'].map((hex) => (
                      <motion.button
                        type="button"
                        key={hex}
                        whileHover={{ scale: 1.25 }}
                        onClick={() => setPreviewColor(hex)}
                        className={`w-5 h-5 rounded-full shadow-xs cursor-pointer ${
                          previewColor === hex ? 'ring-2 ring-offset-2 ring-[#1A1C1E]' : ''
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Select color ${hex}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-3 bg-white rounded-2xl p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A6068] mb-2">Included Fonts</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Inter', 'Georgia', 'Playfair Display', 'JetBrains Mono', 'Roboto', 'Merriweather'].map((f) => (
                      <button
                        type="button"
                        key={f}
                        onClick={() => setPreviewFont(f)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          previewFont === f ? 'bg-[#1A1C1E] text-white' : 'bg-[#F4F6F7] text-[#1A1C1E] hover:bg-[#E8ECEF]'
                        }`}
                        style={{ fontFamily: f }}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </PerspectiveReveal>
          </section>

          {/* SECTION 3.7: BUILT FOR EVERY CAREER STAGE */}
          <section className="mt-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] bg-[#EEF3F4] px-3 py-1 rounded-full mb-2">
                  Who Uses Lexicon
                </span>
                <h2 className="font-display-tight text-[#1A1C1E] text-[2rem] sm:text-[2.5rem] uppercase leading-[0.95]">
                  BUILT FOR EVERY CAREER PATH
                </h2>
              </div>
              <p className="text-[#5A6068] text-xs sm:text-sm max-w-md leading-relaxed">
                Every role highlights different strengths. Pick a starting path tailored to your industry.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  role: 'SOFTWARE & AI',
                  tpl: 'Dense Academic',
                  tags: ['GitHub', 'Tech Stack', 'Scale %'],
                  bg: 'bg-[#F4F6F7]',
                },
                {
                  role: 'PRODUCT & DESIGN',
                  tpl: 'Apex Modern',
                  tags: ['Portfolio', 'Metrics', 'Launches'],
                  bg: 'bg-[#FBF2F4]',
                },
                {
                  role: 'STUDENTS & GRADS',
                  tpl: 'Oxford Scholar',
                  tags: ['CGPA Table', 'Projects', 'Awards'],
                  bg: 'bg-[#EEF3F4]',
                },
                {
                  role: 'EXECUTIVES & LEADS',
                  tpl: 'Executive Gold',
                  tags: ['Summary', 'Team Size', 'Revenue'],
                  bg: 'bg-[#F4F6F7]',
                },
              ].map((item, idx) => (
                <PerspectiveReveal key={item.role} delay={idx * 0.06}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    onClick={() => openEditorModal(item.tpl)}
                    className={`${item.bg} hover:shadow-md rounded-[1.5rem] p-5 sm:p-6 flex flex-col justify-between cursor-pointer transition-shadow h-full`}
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#58828B]">{item.tpl}</span>
                      <h3 className="font-display-tight text-xl uppercase text-[#1A1C1E] mt-1">{item.role}</h3>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {item.tags.map((t) => (
                          <span key={t} className="text-[10px] font-semibold bg-white text-[#1A1C1E] px-2.5 py-1 rounded-full">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1 text-[11px] font-bold text-[#1A1C1E]">
                      Start with {item.tpl} <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </motion.div>
                </PerspectiveReveal>
              ))}
            </div>
          </section>

          {/* SECTION 4: HOW IT WORKS */}
          <PerspectiveReveal className="mt-10">
            <section id="how-it-works">
              <div className="rounded-[1.75rem] bg-gradient-to-br from-[#58828B] to-[#466B73] text-white p-6 sm:p-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#F4C7CE] mb-2">How It Works</p>
                    <h2 className="font-display-tight text-white text-[2rem] sm:text-[2.6rem] uppercase leading-[0.95]">
                      FROM UPLOAD TO INTERVIEW-READY
                    </h2>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={onStart}
                    className="self-start md:self-auto bg-white text-[#1A1C1E] hover:bg-[#F4C7CE] text-[11px] font-bold uppercase tracking-wider px-6 py-3 rounded-full transition-colors cursor-pointer"
                  >
                    OPEN STUDIO NOW
                  </motion.button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      step: '01',
                      title: 'IMPORT OR PROMPT',
                      desc: 'Upload your current PDF/DOCX resume or paste rough notes into the AI builder.',
                    },
                    {
                      step: '02',
                      title: 'EDIT & RUN ATS CHECK',
                      desc: 'Refine bullets in Master Content and benchmark against your target job description.',
                    },
                    {
                      step: '03',
                      title: 'EXPORT PDF & DOCX',
                      desc: 'Pick your template, save a version checkpoint, and download a clean PDF or DOCX.',
                    },
                  ].map((item) => (
                    <motion.div
                      key={item.step}
                      whileHover={{ y: -4 }}
                      className="bg-white/10 backdrop-blur-xs rounded-2xl p-5 sm:p-6"
                    >
                      <span className="font-display-tight text-3xl text-[#F4C7CE]">{item.step}</span>
                      <h3 className="font-display-tight text-lg uppercase tracking-wide text-white mt-2">{item.title}</h3>
                      <p className="text-white/85 text-xs leading-relaxed mt-1.5">{item.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          </PerspectiveReveal>

          {/* SECTION 5: FAQ */}
          <section id="faq" className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-4 bg-[#F4F6F7] rounded-[1.5rem] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#58828B] mb-2">
                  Questions
                </span>
                <h2 className="font-display-tight text-[#1A1C1E] text-[2rem] sm:text-[2.4rem] uppercase leading-[0.96]">
                  FREQUENTLY ASKED
                </h2>
                <p className="text-[#5A6068] text-xs sm:text-sm mt-2.5 leading-relaxed">
                  Quick answers on uploading, ATS scoring, templates, and exporting.
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onStart}
                className="mt-6 self-start bg-[#1A1C1E] hover:bg-[#58828B] text-white text-[11px] font-bold uppercase tracking-wider px-5 py-2.5 rounded-full transition-colors cursor-pointer"
              >
                Launch Studio
              </motion.button>
            </div>

            <div className="lg:col-span-8 space-y-2.5">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="rounded-2xl bg-[#F4F6F7] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#1A1C1E]">{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#58828B] transition-transform duration-300 shrink-0 ml-3 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-4 text-xs sm:text-[13px] text-[#5A6068] leading-relaxed">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {/* FINAL CTA BANNER */}
          <PerspectiveReveal className="mt-10">
            <div className="rounded-[1.75rem] bg-[#FBF2F4] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-full bg-[#1A1C1E] text-white flex items-center justify-center font-serif italic text-xs">
                    L
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#58828B]">Lexicon Studio</span>
                </div>
                <h2 className="font-display-tight text-[#1A1C1E] text-[2rem] sm:text-[2.75rem] uppercase leading-[0.95]">
                  READY TO BUILD A SHARPER RESUME?
                </h2>
                <p className="text-[#5A6068] text-xs sm:text-sm mt-2 max-w-xl leading-relaxed">
                  Upload your existing resume or start fresh with AI, check your ATS score, and download your PDF or DOCX in minutes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onStart}
                  className="bg-[#1A1C1E] hover:bg-[#58828B] text-white text-[11px] font-bold uppercase tracking-wider px-7 py-3.5 rounded-full transition-colors cursor-pointer"
                >
                  START BUILDING FREE
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onSignUp}
                  className="bg-white hover:bg-[#EEF3F4] text-[#1A1C1E] text-[11px] font-bold uppercase tracking-wider px-7 py-3.5 rounded-full transition-colors cursor-pointer"
                >
                  CREATE ACCOUNT
                </motion.button>
              </div>
            </div>
          </PerspectiveReveal>

          {/* FOOTER */}
          <footer className="mt-10 rounded-[1.75rem] bg-[#1A1C1E] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <span className="font-display-tight text-sm text-[#F4C7CE]">L</span>
              </div>
              <span className="text-white/75">
                © {new Date().getFullYear()} Lexicon Systems.{' '}
                <strong className="text-white">{footerBranding}</strong>
              </span>
            </div>

            <div className="flex items-center gap-4 font-semibold">
              <button type="button" onClick={onSignIn} className="text-white/80 hover:text-white transition-colors cursor-pointer">
                Sign in
              </button>
              <button type="button" onClick={onSignUp} className="text-white/80 hover:text-white transition-colors cursor-pointer">
                Sign up
              </button>
              <button
                type="button"
                onClick={onStart}
                className="bg-white text-[#1A1C1E] px-4 py-2 rounded-full hover:bg-[#F4C7CE] transition-colors cursor-pointer"
              >
                Open Studio
              </button>
            </div>
          </footer>
        </main>

        {/* Read-Only Sample Template Preview Modal (No direct dashboard bypass) */}
        <AnimatePresence>
          {previewTemplate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
              onClick={() => setPreviewTemplate(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="bg-[#F4F6F7] w-full max-w-4xl max-h-[90vh] rounded-[1.75rem] shadow-2xl relative flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-white border-b border-[#E8ECEF] px-6 py-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#58828B]">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: previewTemplate.accentColor }} />
                      {previewTemplate.variant} • {previewTemplate.fontFamily}
                    </div>
                    <h3 className="font-display-tight text-2xl text-[#1A1C1E] uppercase leading-none mt-1">
                      {previewTemplate.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTemplate(previewTemplate.id);
                        setVisual('accentColor', previewTemplate.accentColor);
                        setVisual('fontFamily', previewTemplate.fontFamily);
                        setVisual('fontSize', previewTemplate.fontSize);
                        setPreviewTemplate(null);
                        onStart();
                      }}
                      className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#1A1C1E] hover:bg-[#58828B] text-white transition cursor-pointer"
                    >
                      {isAuthenticated ? 'Use This Template' : 'Sign Up to Use Template'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(null)}
                      className="w-9 h-9 rounded-full bg-[#F4F6F7] hover:bg-[#E8ECEF] flex items-center justify-center text-gray-700 transition cursor-pointer"
                      aria-label="Close preview"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 flex justify-center">
                  <div className="w-full max-w-[794px] bg-white shadow-xl rounded-xl overflow-hidden border border-zinc-200">
                    <ResumeOutput
                      data={SAMPLE_RESUME_DATA}
                      template={previewTemplate.id}
                      visual={{
                        accentColor: previewTemplate.accentColor,
                        fontFamily: previewTemplate.fontFamily,
                        fontSize: previewTemplate.fontSize,
                      }}
                      isMock
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};

export default LandingPage;
