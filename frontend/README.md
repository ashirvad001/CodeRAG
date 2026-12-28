# CodeRAG Frontend

A developer-first, production-quality frontend for **CodeRAG** — a general-purpose Code Repository Retrieval-Augmented Generation (RAG) platform.

CodeRAG allows developers and engineers to connect any public GitHub repository, index its AST structure, embeddings, and relationship graphs into FAISS, and converse with an AI assistant that delivers repository-grounded, verified, and cited answers.

---

## 🚀 Key Highlights & Surfaces

1. **Repository Onboarding & Indexing Pipeline**: Connect any GitHub URL with real-time 9-stage pipeline telemetry (Validation, Clone, Language Detection, AST Chunking, Call Graph Extraction, 384-d Embedding, FAISS IndexFlatIP Indexing, Finalization).
2. **AI Code Assistant**: Streamed token-by-token responses, Markdown rendering with Shiki-highlighted syntax blocks, inline citation chips, and copy/regenerate/stop controls.
3. **Source Inspector Drawer**: Click any citation chip or source reference card to open the slide-out inspector with Shiki syntax highlighting, line numbers, and line-range focus.
4. **Interactive File Explorer**: VS Code-style split view with file tree, symbol breadcrumbs, and floating "Ask AI" context menu on text selection (Explain, Find Bugs, Improve, Find Usages, Find Dependencies, Generate Docs).
5. **Architecture Relationship Graph**: Interactive React Flow diagram showing `file`, `class`, `function`, `method`, and `dependency` nodes connected by `CALLS`, `IMPORTS`, `CONTAINS`, `USES`, and `DEPENDS_ON` edges with search and filters.
6. **Retrieval & Grounding Inspector (Advanced Mode)**: RAG-engineer observability surface featuring query intent analysis, 5-stage candidate pool funnel (Semantic 30 → Structural 20 → RRF 25 → Reranked 15 → Final Context 8), candidate score breakdown, and honest per-stage latency telemetry.
7. **System & Index Telemetry**: Technical specs dashboard displaying FAISS vector parameters, `all-MiniLM-L6-v2` embedding specs, active Groq LLM model name, and backend disk workspace cache structure.
8. **Settings & Customization**: Dynamic LLM model switching (`llama-3.3-70b-versatile`, `openai/gpt-oss-20b`), temperature slider, retrieval parameters, theme switcher (Dark, Light, System), and masked API key status.
9. **Global Command Palette (`⌘K` / `Ctrl+K`)**: Rapid debounced search across code symbols, classes, functions, and workspace files.
10. **Keyboard-First Navigation**: Documented shortcuts modal (`⌘/`), `⌘P` file navigation, `Enter`/`Shift+Enter` message controls.

---

## 🛠 Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) with dark-first theme tokens and CSS variables
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Server State / Cache**: [TanStack Query v5](https://tanstack.com/query)
- **Client State**: [Zustand](https://github.com/pmndrs/zustand) (split stores by concern)
- **Syntax Highlighting**: [Shiki](https://shiki.style/) (read-only code highlighting across inspector, viewer, and chat)
- **Architecture Graph**: [React Flow / @xyflow/react](https://reactflow.dev/)
- **Charts**: [Recharts](https://recharts.org/) (language distribution progress and breakdown)
- **Markdown**: [React Markdown](https://github.com/remarkjs/react-markdown) + `remark-gfm`
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 📂 Project Structure

```
src/
├── app/
│   ├── router.tsx           # Route tree with route-level code splitting (lazy React Flow/Charts)
│   └── providers.tsx        # TanStack Query & application providers
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx     # Master IDE layout
│   │   ├── TopBar.tsx       # Repo metadata, branch picker, search trigger, Advanced toggle
│   │   ├── Sidebar.tsx      # Collapsible navigation & mobile drawer
│   │   ├── StatusBar.tsx    # Bottom status bar with model & FAISS specs
│   │   ├── CommandPalette.tsx # ⌘K symbol & file search palette
│   │   └── ShortcutsModal.tsx # Keyboard shortcuts modal (⌘/)
│   ├── chat/
│   │   ├── ChatMessageItem.tsx # Markdown renderer, citations, feedback, confidence
│   │   ├── RAGProcessStrip.tsx # Collapsible RAG pipeline stage trace
│   │   └── SuggestedQuestions.tsx # Empty-state suggested prompts
│   ├── code/
│   │   ├── CodeHighlighter.tsx # Shiki syntax highlighter with line numbers & range focus
│   │   └── SourceInspector.tsx # Slide-out code inspection drawer
│   ├── repository/
│   │   └── ProcessingPipeline.tsx # 9-stage indexing progress & ready state
│   └── ui/                  # Canonical reusable primitives
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Badge.tsx
│       ├── Skeleton.tsx
│       ├── Tooltip.tsx
│       ├── Modal.tsx
│       ├── Toast.tsx
│       ├── LoadingState.tsx
│       ├── ErrorState.tsx
│       ├── EmptyState.tsx
│       └── Icons.tsx
├── pages/
│   ├── Landing.tsx          # Repository connect & onboarding
│   ├── Overview.tsx         # Repository dashboard, language breakdown, health
│   ├── Assistant.tsx        # AI Assistant chat window & streaming input
│   ├── Files.tsx            # Split file explorer with selection "Ask AI" menu
│   ├── Architecture.tsx     # React Flow relationship graph
│   ├── Retrieval.tsx        # Advanced mode retrieval & grounding inspector
│   ├── IndexStatus.tsx      # System telemetry & FAISS cache layout
│   └── Settings.tsx         # AI model, retrieval parameters, theme configuration
├── services/
│   └── api.ts               # Unified API service layer with mock-vs-real adapter switch
├── store/
│   ├── repositoryStore.ts   # Active repository, branches, indexing state
│   ├── chatStore.ts         # Messages, active citation, streaming status
│   ├── fileStore.ts         # File tree, active file, selected line ranges
│   ├── graphStore.ts        # Graph search and node/edge type filters
│   ├── uiStore.ts           # Advanced Mode, sidebar collapse, modal visibility
│   ├── settingsStore.ts     # User settings and theme persistence
│   └── toastStore.ts        # Notification queue
├── types/
│   ├── repository.ts
│   ├── chat.ts
│   ├── retrieval.ts
│   ├── graph.ts
│   └── settings.ts
└── mock/
    ├── repository.ts        # Realistic pvats2006/Image-Classification-ML dataset
    ├── chat.ts              # Pre-indexed demo queries with grounding validation
    ├── graph.ts             # 128 AST relationship graph edges
    └── retrieval.ts         # Full RRF retrieval candidate pool and latency trace
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Target URL for the Python/FastAPI backend |
| `VITE_USE_MOCK_API` | `true` | When `true`, all requests run against mock data without backend |

---

## 🔌 Mock vs. Real API Mode (Zero-Rewrite Adapter Architecture)

All HTTP calls and streaming interactions are centralized inside [`src/services/api.ts`](src/services/api.ts).

- **Mock Mode (`VITE_USE_MOCK_API=true`)**:
  - Pre-seeded with the `pvats2006/Image-Classification-ML` demo dataset (17 files, 55 chunks, 128 relationships, FAISS index).
  - Answers questions regarding the prediction workflow, model training, and data transformation with real code citations.
  - Simulates streaming token generation and honest grounding validation latencies (~42.8s).
- **Real Backend Mode (`VITE_USE_MOCK_API=false`)**:
  - Connects to the CodeRAG backend server via `VITE_API_BASE_URL`.
  - Maps to backend endpoints:
    - `POST /api/repositories/connect`
    - `GET  /api/repositories/:id/status`
    - `GET  /api/repositories/:id/overview`
    - `POST /api/repositories/:id/chat`
    - `GET  /api/repositories/:id/files`
    - `GET  /api/repositories/:id/graph`
    - `POST /api/repositories/:id/search`
    - `POST /api/repositories/:id/retrieval/debug`
    - `GET  /api/repositories/:id/index/status`

> **Zero Rewrite Guarantee**: Switching between mock and live backend requires changing only `VITE_USE_MOCK_API` in `.env`. No component, store, or route code requires modification.

---

## 💻 Installation & Development

### 1. Install dependencies
```bash
npm install
```

### 2. Start development server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for production
```bash
npm run build
```

### 4. Lint code
```bash
npm run lint
```

---

## ⌨️ Global Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `⌘ K` / `Ctrl+K` | Global search command palette |
| `⌘ /` / `Ctrl+/` | Open keyboard shortcuts cheat sheet |
| `Enter` | Send question in AI Assistant |
| `Shift + Enter` | Insert newline in question input |
| `Esc` | Close modal, drawer, or inspector |
