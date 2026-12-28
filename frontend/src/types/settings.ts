export interface SettingsState {
  // Repository
  autoRefresh: boolean;
  branch: string;

  // AI Model
  llmProvider: "groq" | "openai" | "custom";
  llmModel: string;
  temperature: number;
  maxTokens: number;

  // Retrieval & Indexing
  topK: number;
  candidateK: number;
  semanticWeight: number;
  structuralWeight: number;
  rerankingEnabled: boolean;
  groundingValidationEnabled: boolean;

  // Appearance
  theme: "dark" | "light" | "system";
  codeFontSize: number;
}
