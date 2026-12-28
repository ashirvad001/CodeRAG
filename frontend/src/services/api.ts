import type {
  Repository,
  ProcessingStep,
  RepositoryFile,
  SystemIndexStatus,
} from "../types/repository";
import type { SourceReference } from "../types/chat";
import type { RetrievalTrace } from "../types/retrieval";
import type { ArchitectureGraphData } from "../types/graph";
import {
  DEMO_REPOSITORY,
  INITIAL_PROCESSING_STEPS,
  MOCK_FILES,
  SYSTEM_INDEX_STATUS,
} from "../mock/repository";
import { DEMO_CONVERSATIONS } from "../mock/chat";
import { MOCK_GRAPH_DATA } from "../mock/graph";
import { MOCK_RETRIEVAL_TRACE } from "../mock/retrieval";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === "true" || true;

export interface AskRepositoryParams {
  repositoryId: string;
  query: string;
  onToken?: (token: string) => void;
  signal?: AbortSignal;
}

export interface AskRepositoryResponse {
  answer: string;
  sources: SourceReference[];
  confidence: {
    score: number;
    level: "high" | "medium" | "low";
    reasoning: string;
    supporting_sources_count: number;
  };
  timing: {
    retrieval: number;
    generation: number;
    validation: number;
    total: number;
  };
}

export const api = {
  /**
   * Connect and start indexing a GitHub repository
   */
  async connectRepository(
    url: string,
    onProgress?: (step: ProcessingStep) => void
  ): Promise<Repository> {
    if (USE_MOCK_API) {
      // Simulate real step-by-step pipeline execution
      const steps = [...INITIAL_PROCESSING_STEPS];
      for (const step of steps) {
        if (onProgress) {
          onProgress({ ...step, status: "running", progress: 50 });
        }
        await new Promise((r) => setTimeout(r, 200));
        if (onProgress) {
          onProgress({ ...step, status: "completed", progress: 100 });
        }
      }
      return { ...DEMO_REPOSITORY, url };
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/connect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) throw new Error(`Failed to connect repository: ${res.statusText}`);
    return res.json();
  },

  /**
   * Get indexing progress and status for a repository
   */
  async getRepositoryStatus(repositoryId: string): Promise<{
    repository: Repository;
    steps: ProcessingStep[];
  }> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 150));
      return {
        repository: DEMO_REPOSITORY,
        steps: INITIAL_PROCESSING_STEPS,
      };
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/${repositoryId}/status`);
    if (!res.ok) throw new Error(`Failed to fetch status: ${res.statusText}`);
    return res.json();
  },

  /**
   * Get repository overview data (stats, languages, activity)
   */
  async getRepositoryOverview(repositoryId: string): Promise<Repository> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 100));
      return DEMO_REPOSITORY;
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/${repositoryId}/overview`);
    if (!res.ok) throw new Error(`Failed to fetch overview: ${res.statusText}`);
    return res.json();
  },

  /**
   * Ask repository questions with streaming response
   */
  async askRepository({
    query,
    onToken,
    signal,
  }: AskRepositoryParams): Promise<AskRepositoryResponse> {
    if (USE_MOCK_API) {
      const normalized = query.trim().toLowerCase();
      let match = DEMO_CONVERSATIONS[normalized];

      if (!match) {
        // Find fuzzy or default to the architecture answer
        const key = Object.keys(DEMO_CONVERSATIONS).find(
          (k) => normalized.includes(k) || k.includes(normalized)
        );
        match = key
          ? DEMO_CONVERSATIONS[key]
          : {
              answer: `Based on the repository index for \`${DEMO_REPOSITORY.name}\`, your query regarding "${query}" touches upon the core modular pipeline components:\n\n1. **Component Ingestion & Extraction**: \`src/components/data_ingestion.py\` reads incoming datasets.\n2. **Transformation**: \`src/components/data_transformation.py\` prepares feature matrices.\n3. **Model & Inference**: \`src/pipeline/predict_pipeline.py\` and \`application.py\` execute the required logic.`,
              sources: [
                {
                  filePath: "application.py",
                  symbol: "predict_datapoint()",
                  symbolType: "function",
                  startLine: 16,
                  endLine: 41,
                  score: 0.92,
                  github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/application.py#L16-L41",
                },
                {
                  filePath: "src/pipeline/predict_pipeline.py",
                  symbol: "PredictPipeline.predict()",
                  symbolType: "method",
                  startLine: 7,
                  endLine: 28,
                  score: 0.88,
                  github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/pipeline/predict_pipeline.py#L7-L28",
                },
              ],
            };
      }

      // Simulate streaming tokens chunk-by-chunk
      const words = match.answer.split(" ");
      for (let i = 0; i < words.length; i++) {
        if (signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }
        const chunk = (i === 0 ? "" : " ") + words[i];
        if (onToken) {
          onToken(chunk);
        }
        await new Promise((r) => setTimeout(r, 20));
      }

      return {
        answer: match.answer,
        sources: match.sources,
        confidence: {
          score: 0.94,
          level: "high",
          reasoning: `Supported by ${match.sources.length} repository source chunks verified by GroundingValidator.`,
          supporting_sources_count: match.sources.length,
        },
        timing: {
          retrieval: 0.218,
          generation: 1.892,
          validation: 42.851,
          total: 44.961,
        },
      };
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/default/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal,
    });
    if (!res.ok) throw new Error(`Chat error: ${res.statusText}`);
    return res.json();
  },

  /**
   * Search files and symbols across repository
   */
  async searchRepository(
    _repositoryId: string,
    query: string
  ): Promise<
    Array<{
      symbol: string;
      filePath: string;
      startLine?: number;
      endLine?: number;
      type: string;
    }>
  > {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 80));
      const q = query.toLowerCase();
      const results: Array<{
        symbol: string;
        filePath: string;
        startLine?: number;
        endLine?: number;
        type: string;
      }> = [];

      // Symbols
      const symbols = [
        { symbol: "predict_datapoint()", filePath: "application.py", startLine: 16, endLine: 41, type: "function" },
        { symbol: "PredictPipeline", filePath: "src/pipeline/predict_pipeline.py", startLine: 7, endLine: 28, type: "class" },
        { symbol: "PredictPipeline.predict()", filePath: "src/pipeline/predict_pipeline.py", startLine: 12, endLine: 28, type: "method" },
        { symbol: "CustomData", filePath: "src/pipeline/predict_pipeline.py", startLine: 30, endLine: 52, type: "class" },
        { symbol: "DataTransformation", filePath: "src/components/data_transformation.py", startLine: 16, endLine: 72, type: "class" },
        { symbol: "DataTransformation.initiate_data_transformation()", filePath: "src/components/data_transformation.py", startLine: 41, endLine: 71, type: "method" },
        { symbol: "DataIngestion", filePath: "src/components/data_ingestion.py", startLine: 16, endLine: 45, type: "class" },
        { symbol: "DataIngestion.initiate_data_ingestion()", filePath: "src/components/data_ingestion.py", startLine: 20, endLine: 44, type: "method" },
        { symbol: "ModelTrainer", filePath: "src/components/model_trainer.py", startLine: 15, endLine: 58, type: "class" },
        { symbol: "ModelTrainer.initiate_model_trainer()", filePath: "src/components/model_trainer.py", startLine: 18, endLine: 56, type: "method" },
        { symbol: "load_object()", filePath: "src/utils.py", startLine: 16, endLine: 25, type: "function" },
        { symbol: "save_object()", filePath: "src/utils.py", startLine: 6, endLine: 14, type: "function" },
      ];

      for (const item of symbols) {
        if (item.symbol.toLowerCase().includes(q) || item.filePath.toLowerCase().includes(q)) {
          results.push(item);
        }
      }

      for (const file of MOCK_FILES) {
        if (file.path.toLowerCase().includes(q) && !results.some((r) => r.filePath === file.path)) {
          results.push({
            symbol: file.name,
            filePath: file.path,
            startLine: 1,
            endLine: 50,
            type: "file",
          });
        }
      }

      return results;
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/default/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error(`Search failed: ${res.statusText}`);
    return res.json();
  },

  /**
   * Get file tree and file contents
   */
  async getFiles(_repositoryId: string): Promise<RepositoryFile[]> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 100));
      return MOCK_FILES;
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/default/files`);
    if (!res.ok) throw new Error(`Failed to fetch files: ${res.statusText}`);
    return res.json();
  },

  /**
   * Get content of a specific file
   */
  async getFile(_repositoryId: string, path: string): Promise<RepositoryFile> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 50));
      const file = MOCK_FILES.find((f) => f.path === path) || MOCK_FILES[0];
      return file;
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/default/files/${encodeURIComponent(path)}`);
    if (!res.ok) throw new Error(`Failed to fetch file: ${res.statusText}`);
    return res.json();
  },

  /**
   * Get architecture relationship graph
   */
  async getGraph(_repositoryId: string): Promise<ArchitectureGraphData> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 120));
      return MOCK_GRAPH_DATA;
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/default/graph`);
    if (!res.ok) throw new Error(`Failed to fetch graph: ${res.statusText}`);
    return res.json();
  },

  /**
   * Get retrieval debug trace for a query
   */
  async getRetrievalTrace(
    _repositoryId: string,
    query?: string
  ): Promise<RetrievalTrace> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 150));
      if (query) {
        return {
          ...MOCK_RETRIEVAL_TRACE,
          query,
        };
      }
      return MOCK_RETRIEVAL_TRACE;
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/default/retrieval/debug`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error(`Failed to fetch retrieval trace: ${res.statusText}`);
    return res.json();
  },

  /**
   * Get technical status for FAISS index, embeddings, LLM
   */
  async getIndexStatus(_repositoryId: string): Promise<SystemIndexStatus> {
    if (USE_MOCK_API) {
      await new Promise((r) => setTimeout(r, 80));
      return SYSTEM_INDEX_STATUS;
    }

    const res = await fetch(`${API_BASE_URL}/api/repositories/default/index/status`);
    if (!res.ok) throw new Error(`Failed to fetch index status: ${res.statusText}`);
    return res.json();
  },
};
