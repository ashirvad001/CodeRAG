import type { CitationValidation, GroundingValidation, ConfidenceReport, PipelineTiming } from "./chat";

export interface RetrievalCandidate {
  chunkId: string;
  filePath: string;
  symbol: string;
  symbolType: string;
  parentSymbol?: string;
  startLine: number;
  endLine: number;
  content: string;
  semanticScore: number;
  structuralScore: number;
  rrfScore: number;
  rerankerScore: number;
  finalRank?: number;
  inFinalContext: boolean;
}

export interface QueryAnalysis {
  intent: string;
  detectedSymbols: string[];
  detectedFiles: string[];
  codeLanguageTarget?: string;
}

export interface RetrievalStageCounts {
  semanticSearchCount: number;
  structuralSearchCount: number;
  rrfFusionCount: number;
  rerankedCount: number;
  finalContextCount: number;
}

export interface RetrievalTrace {
  id: string;
  query: string;
  timestamp: string;
  queryAnalysis: QueryAnalysis;
  stageCounts: RetrievalStageCounts;
  candidates: RetrievalCandidate[];
  finalContext: RetrievalCandidate[];
  citationValidation: CitationValidation;
  groundingValidation: GroundingValidation;
  confidence: ConfidenceReport;
  timing: PipelineTiming;
}
