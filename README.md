# CodeRAG

Ask questions about a public GitHub repository and inspect the code behind each answer. CodeRAG uses retrieval-augmented generation (RAG) to find relevant source snippets and send them to Groq with your question.

**Current status** — Use the Python CLI for live repository analysis. The React app is a standalone demo with sample data. It does not display answers from the CLI.

## How a question gets answered

1. The [indexer](backend/app/repo_indexer.py) clones the repository, splits files into searchable chunks, and builds a FAISS vector index using Sentence Transformers.
2. The [retrieval layer](backend/app/retrieval/) combines keyword and semantic matches, then reranks the candidates.
3. The [RAG pipeline](backend/app/rag_pipeline.py) generates an answer and checks its citations and grounding. Inspect the referenced files and line numbers to verify the result.

## Run the CLI

Install Git and Python 3.10 or later. You need a Groq API key and network access for cloning, the initial embedding model download, and answer generation. Only use repositories whose contents you can share with Groq.

From the repository root in PowerShell, run the following commands.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Create `backend/.env` with the following line, replacing the placeholder. Keep the key out of the frontend and version control.

```dotenv
GROQ_API_KEY=your_key_here
```

Start the CLI from the same backend directory.

```powershell
.\.venv\Scripts\python.exe -m app.main
```

At the repository prompt, enter `https://github.com/pallets/flask`. After indexing, try asking **Where does Flask match an incoming URL to a view function?** Follow the citations and ask another question using the same index. Type `exit` to return to repository selection and again to quit.

## Preview the web interface

Use Node.js 22.12+ and npm. In a new PowerShell terminal at the repository root, run the following commands.

```powershell
cd frontend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Open the local URL printed by Vite. Explore the chat, file search, and repository graph using the demo data.

### Connecting the two components

The [API client](frontend/src/services/api.ts) forces mock mode with `|| true`, so setting `VITE_USE_MOCK_API=false` alone has no effect. The Python backend exposes a CLI and a Python interface. Live browser queries require an HTTP service implementing the client routes, a working mock switch, and the selected repository ID in place of the hardcoded `default` used by chat and search.

## Development checks

| Directory | Command | Purpose |
| --- | --- | --- |
| `backend` | `.\.venv\Scripts\python.exe -m pytest -q` | Run the Python tests |
| `frontend` | `npm run lint` | Check the UI source with Oxlint |
| `frontend` | `npm run build` | Type-check and build the Vite app |

Generated indexes and evaluation outputs are currently tracked in [backend/data](backend/data/). Review changes there before committing local runs.

## Team project

This repository combines two snapshots of our team's work. The original commits and contributor history are available in [Github-RAG](https://github.com/pvats2006/Github-RAG/tree/193b437d92e34fc44c5c4faa534b9f8270ca3dbd) and [CodeRAG-frontend](https://github.com/pvats2006/CodeRAG-frontend/tree/f26011b76755190a36b5f0888ec5bf422e9f3220).
