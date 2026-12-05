# Lexicon. Resume Studio

An AI-powered, ATS-optimized resume builder and editor built with React, Vite, Tailwind CSS, Zustand, and `@react-pdf/renderer`.

---

## Features

- **Smart Resume Import (PDF, DOCX, TXT, JSON, LaTeX)**
  - Coordinate-aware local PDF/DOCX parser (`localResumeParser.js` & `fileParser.js`) that preserves visual section order, multi-line bullets, education tables, categorized skills, and embedded profile photos/logos.
  - SHA-256 import caching and optional AI refinement via NVIDIA API.
- **Master Content Editor & Photo/Logo Studio**
  - Edit personal details, clickable short links (`LinkedIn | GitHub | Website`), summary, education, experience, projects, skills, and achievements with live A4 preview.
  - Adjust profile photo size, zoom, shape (`Square`, `Rounded`, `Circle`), header position (`Left` / `Right`), crop focus, and optional header logo.
- **Visual Engine — 110+ Free Resume Templates**
  - Categorized, searchable template gallery (`src/data/templatesCatalog.js`) across 10 structural layouts (*Dense Academic*, *Two-Column Left/Right Sidebar*, *Top Banner*, *Minimalist Swiss*, *Tech Grid*, *Executive*, *Oxford Academic*, *Apex*, *Classic*) and 11 color/typography presets.
- **AI Copilot & LaTeX Suite**
  - **AI Suggestions Copilot:** Analyzes your resume for a target role and provides improvement cards with **1-click Auto-Apply** or **Edit Manually**.
  - **AI Prompt & LaTeX Editor:** Separate prompt-to-LaTeX generator alongside a syntax-highlighted LaTeX editor with fullscreen mode and two-way sync.
- **ATS Diagnostics & Version History**
  - Local + AI ATS scoring against target job descriptions and local version snapshots.
- **A4 Auto-Fit & PDF Export**
  - Live A4 scaling and clean PDF export with clickable hyperlinks (`@react-pdf/renderer` + full-style Print-to-PDF support).
- **Dedicated Profile & Admin Pages**
  - `/profile` page for account details and `.json` resume backup/restore; `/admin` panel for feature toggles and maintenance mode.

---

## Project Structure

```text
src/
├── components/
│   ├── resume/        # DenseResumeTemplate, ResumeOutput, PDFDocument
│   ├── tabs/          # SmartImport, MasterContent, VisualEngine, ATSDiagnostics, VersionHistory, AIPrecision, LaTeXEditorModal
│   └── ui/            # GlassCard, InputWrapper, PremiumButton, SecurityWrapper, SidebarItem
├── constants/         # App constants & endpoints
├── data/              # 110+ templates catalog (templatesCatalog.js)
├── pages/             # LandingPage, AuthPage, ProfilePage, AdminPage
├── store/             # Zustand stores (useResumeStore, useAdminStore)
└── utils/             # aiClient, atsScoring, fileParser, latexParser, localResumeParser
api/
└── ai.js              # Serverless AI proxy endpoint (Vercel)
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the project root:
   ```env
   VITE_NVIDIA_API_KEYS=nvapi-your-key-here
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```
