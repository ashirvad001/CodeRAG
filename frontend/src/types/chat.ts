export interface SourceReference {
  filePath: string;
  symbol?: string;
  symbolType?: string;
  startLine?: number;
  endLine?: number;
  score?: number; // 0 - 1 match score
  snippet?: string;
  github?: string;
}

export interface GroundingValidation {
  passed: boolean;
  supported_claims?: string[];
  unsupported_claims?: string[];
  notes?: string;
}

export interface CitationValidation {
  valid: boolean;
  citations_found: number[];
  invalid_citations: number[];
}

export interface ConfidenceReport {
  score: number; // 0-1
  level: "high" | "medium" | "low";
  reasoning: string;
  supporting_sources_count: number;
}

export interface PipelineTiming {
  retrieval: number;
  generation: number;
  validation: number;
  total: number;
}

export interface RAGProcessStep {
  name: string;
  status: "pending" | "running" | "completed" | "skipped";
  detail?: string;
  latency?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  isStreaming?: boolean;
  sources?: SourceReference[];
  confidence?: ConfidenceReport;
  citationValidation?: CitationValidation;
  groundingValidation?: GroundingValidation;
  repairAttempted?: boolean;
  repairPassed?: boolean;
  timing?: PipelineTiming;
  ragStages?: RAGProcessStep[];
}

export interface Conversation {
  id: string;
  repositoryId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}
