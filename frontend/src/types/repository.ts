export type RepositoryStatus = "idle" | "indexing" | "ready" | "error";

export interface Repository {
  id: string;
  url: string;
  owner: string;
  name: string;
  branch: string;
  status: RepositoryStatus;
  files: number;
  chunks: number;
  languages: Record<string, number>; // e.g. { Python: 72, HTML: 12, CSS: 9, Markdown: 7 }
  embeddingModel: string;
  embeddingDimension: number;
  vectorDb: string;
  llmModel: string;
  indexedAt?: string;
  error?: string;
}

export interface ProcessingStep {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "running" | "completed" | "failed";
  progress?: number; // 0-100
  duration?: number; // seconds
  details?: string;
}

export interface RepositoryFile {
  path: string;
  name: string;
  type: "file" | "directory";
  size?: number;
  language?: string;
  children?: RepositoryFile[];
  content?: string;
  chunksCount?: number;
}

export interface SystemIndexStatus {
  repositoryId: string;
  repoName: string;
  status: RepositoryStatus;
  totalFiles: number;
  totalChunks: number;
  vectorCount: number;
  vectorDimension: number;
  vectorIndexType: string;
  embeddingModel: string;
  embeddingDimension: number;
  llmProvider: string;
  llmModel: string;
  relationshipNodes: number;
  relationshipEdges: number;
  diskCachePath: string;
  lastIndexedAt: string;
}
