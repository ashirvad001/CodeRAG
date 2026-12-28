import type { ArchitectureGraphData, GraphNode, GraphEdge } from "../types/graph";

const rawNodes: GraphNode[] = [
  // Files
  {
    id: "file-app",
    data: {
      label: "application.py",
      type: "file",
      filePath: "application.py",
      language: "Python",
      callsCount: 3,
      calledByCount: 0,
      docstring: "Main Flask application serving HTTP API and web views.",
    },
    position: { x: 50, y: 150 },
  },
  {
    id: "file-pred-pipeline",
    data: {
      label: "predict_pipeline.py",
      type: "file",
      filePath: "src/pipeline/predict_pipeline.py",
      language: "Python",
      callsCount: 2,
      calledByCount: 1,
      docstring: "Inference pipeline orchestrating preprocessing and model scoring.",
    },
    position: { x: 400, y: 150 },
  },
  {
    id: "file-data-ingestion",
    data: {
      label: "data_ingestion.py",
      type: "file",
      filePath: "src/components/data_ingestion.py",
      language: "Python",
      callsCount: 3,
      calledByCount: 0,
      docstring: "Downloads raw dataset and performs 80/20 train/test split.",
    },
    position: { x: 50, y: 450 },
  },
  {
    id: "file-data-transform",
    data: {
      label: "data_transformation.py",
      type: "file",
      filePath: "src/components/data_transformation.py",
      language: "Python",
      callsCount: 2,
      calledByCount: 1,
      docstring: "Performs feature imputation, scaling, and saves preprocessor artifact.",
    },
    position: { x: 400, y: 450 },
  },
  {
    id: "file-model-trainer",
    data: {
      label: "model_trainer.py",
      type: "file",
      filePath: "src/components/model_trainer.py",
      language: "Python",
      callsCount: 2,
      calledByCount: 1,
      docstring: "Trains and evaluates candidate classifiers, exports winning model.pkl.",
    },
    position: { x: 750, y: 450 },
  },
  {
    id: "file-utils",
    data: {
      label: "utils.py",
      type: "file",
      filePath: "src/utils.py",
      language: "Python",
      callsCount: 0,
      calledByCount: 4,
      docstring: "Helper utilities for pickle serialization and evaluation.",
    },
    position: { x: 600, y: 300 },
  },

  // Classes
  {
    id: "class-predict-pipeline",
    data: {
      label: "PredictPipeline",
      type: "class",
      filePath: "src/pipeline/predict_pipeline.py",
      startLine: 7,
      endLine: 28,
      language: "Python",
      signature: "class PredictPipeline",
      docstring: "Loads model and preprocessor artifacts to execute batch predictions.",
    },
    position: { x: 450, y: 50 },
  },
  {
    id: "class-custom-data",
    data: {
      label: "CustomData",
      type: "class",
      filePath: "src/pipeline/predict_pipeline.py",
      startLine: 30,
      endLine: 52,
      language: "Python",
      signature: "class CustomData",
      docstring: "Data contract for mapping web form inputs to DataFrame.",
    },
    position: { x: 250, y: 20 },
  },
  {
    id: "class-data-ingestion",
    data: {
      label: "DataIngestion",
      type: "class",
      filePath: "src/components/data_ingestion.py",
      startLine: 16,
      endLine: 45,
      language: "Python",
      signature: "class DataIngestion",
    },
    position: { x: 100, y: 600 },
  },
  {
    id: "class-data-transformation",
    data: {
      label: "DataTransformation",
      type: "class",
      filePath: "src/components/data_transformation.py",
      startLine: 16,
      endLine: 72,
      language: "Python",
      signature: "class DataTransformation",
    },
    position: { x: 450, y: 600 },
  },
  {
    id: "class-model-trainer",
    data: {
      label: "ModelTrainer",
      type: "class",
      filePath: "src/components/model_trainer.py",
      startLine: 15,
      endLine: 58,
      language: "Python",
      signature: "class ModelTrainer",
    },
    position: { x: 800, y: 600 },
  },

  // Functions / Methods
  {
    id: "func-predict-datapoint",
    data: {
      label: "predict_datapoint()",
      type: "function",
      filePath: "application.py",
      startLine: 16,
      endLine: 41,
      language: "Python",
      signature: "def predict_datapoint() -> Response",
      docstring: "Flask route handler for GET/POST prediction requests.",
    },
    position: { x: 120, y: 250 },
  },
  {
    id: "method-predict",
    data: {
      label: "PredictPipeline.predict()",
      type: "method",
      filePath: "src/pipeline/predict_pipeline.py",
      startLine: 12,
      endLine: 28,
      language: "Python",
      signature: "def predict(self, features: pd.DataFrame) -> np.ndarray",
    },
    position: { x: 500, y: 220 },
  },
  {
    id: "method-initiate-ingestion",
    data: {
      label: "DataIngestion.initiate_data_ingestion()",
      type: "method",
      filePath: "src/components/data_ingestion.py",
      startLine: 20,
      endLine: 44,
      language: "Python",
      signature: "def initiate_data_ingestion(self) -> Tuple[str, str]",
    },
    position: { x: 150, y: 720 },
  },
  {
    id: "method-initiate-transformation",
    data: {
      label: "DataTransformation.initiate_data_transformation()",
      type: "method",
      filePath: "src/components/data_transformation.py",
      startLine: 41,
      endLine: 71,
      language: "Python",
      signature: "def initiate_data_transformation(self, train_path, test_path)",
    },
    position: { x: 500, y: 720 },
  },
  {
    id: "method-initiate-trainer",
    data: {
      label: "ModelTrainer.initiate_model_trainer()",
      type: "method",
      filePath: "src/components/model_trainer.py",
      startLine: 18,
      endLine: 56,
      language: "Python",
      signature: "def initiate_model_trainer(self, train_array, test_array)",
    },
    position: { x: 850, y: 720 },
  },
  {
    id: "func-load-object",
    data: {
      label: "load_object()",
      type: "function",
      filePath: "src/utils.py",
      startLine: 16,
      endLine: 25,
      language: "Python",
      signature: "def load_object(file_path: str) -> Any",
    },
    position: { x: 700, y: 220 },
  },
  {
    id: "func-save-object",
    data: {
      label: "save_object()",
      type: "function",
      filePath: "src/utils.py",
      startLine: 6,
      endLine: 14,
      language: "Python",
      signature: "def save_object(file_path: str, obj: Any) -> None",
    },
    position: { x: 700, y: 350 },
  },

  // Dependencies
  {
    id: "dep-flask",
    data: {
      label: "flask",
      type: "dependency",
      filePath: "requirements.txt",
      docstring: "Web application framework for route handling.",
    },
    position: { x: -100, y: 150 },
  },
  {
    id: "dep-sklearn",
    data: {
      label: "scikit-learn",
      type: "dependency",
      filePath: "requirements.txt",
      docstring: "Core ML estimators and preprocessing transformers.",
    },
    position: { x: 1000, y: 450 },
  },
  {
    id: "dep-pandas",
    data: {
      label: "pandas",
      type: "dependency",
      filePath: "requirements.txt",
      docstring: "DataFrame structures for feature ingestion and pipelines.",
    },
    position: { x: 250, y: -80 },
  },
];

const rawEdges: GraphEdge[] = [
  // File contains
  { id: "e1", source: "file-app", target: "func-predict-datapoint", type: "smoothstep", label: "CONTAINS" },
  { id: "e2", source: "file-pred-pipeline", target: "class-predict-pipeline", type: "smoothstep", label: "CONTAINS" },
  { id: "e3", source: "file-pred-pipeline", target: "class-custom-data", type: "smoothstep", label: "CONTAINS" },
  { id: "e4", source: "class-predict-pipeline", target: "method-predict", type: "smoothstep", label: "CONTAINS" },
  { id: "e5", source: "file-data-ingestion", target: "class-data-ingestion", type: "smoothstep", label: "CONTAINS" },
  { id: "e6", source: "class-data-ingestion", target: "method-initiate-ingestion", type: "smoothstep", label: "CONTAINS" },
  { id: "e7", source: "file-data-transform", target: "class-data-transformation", type: "smoothstep", label: "CONTAINS" },
  { id: "e8", source: "class-data-transformation", target: "method-initiate-transformation", type: "smoothstep", label: "CONTAINS" },
  { id: "e9", source: "file-model-trainer", target: "class-model-trainer", type: "smoothstep", label: "CONTAINS" },
  { id: "e10", source: "class-model-trainer", target: "method-initiate-trainer", type: "smoothstep", label: "CONTAINS" },
  { id: "e11", source: "file-utils", target: "func-load-object", type: "smoothstep", label: "CONTAINS" },
  { id: "e12", source: "file-utils", target: "func-save-object", type: "smoothstep", label: "CONTAINS" },

  // Calls
  { id: "e13", source: "func-predict-datapoint", target: "class-custom-data", type: "default", label: "USES" },
  { id: "e14", source: "func-predict-datapoint", target: "method-predict", type: "default", label: "CALLS", animated: true },
  { id: "e15", source: "method-predict", target: "func-load-object", type: "default", label: "CALLS" },
  { id: "e16", source: "method-initiate-transformation", target: "func-save-object", type: "default", label: "CALLS" },
  { id: "e17", source: "method-initiate-trainer", target: "func-save-object", type: "default", label: "CALLS" },

  // Sequential pipeline execution
  { id: "e18", source: "method-initiate-ingestion", target: "method-initiate-transformation", type: "smoothstep", label: "CALLS" },
  { id: "e19", source: "method-initiate-transformation", target: "method-initiate-trainer", type: "smoothstep", label: "CALLS" },

  // Imports
  { id: "e20", source: "file-app", target: "file-pred-pipeline", type: "default", label: "IMPORTS" },
  { id: "e21", source: "file-pred-pipeline", target: "file-utils", type: "default", label: "IMPORTS" },
  { id: "e22", source: "file-data-transform", target: "file-utils", type: "default", label: "IMPORTS" },
  { id: "e23", source: "file-model-trainer", target: "file-utils", type: "default", label: "IMPORTS" },

  // Dependencies
  { id: "e24", source: "file-app", target: "dep-flask", type: "default", label: "DEPENDS_ON" },
  { id: "e25", source: "file-model-trainer", target: "dep-sklearn", type: "default", label: "DEPENDS_ON" },
  { id: "e26", source: "class-custom-data", target: "dep-pandas", type: "default", label: "DEPENDS_ON" },
];

export const MOCK_GRAPH_DATA: ArchitectureGraphData = {
  nodes: rawNodes,
  edges: rawEdges,
  stats: {
    totalNodes: rawNodes.length,
    totalEdges: rawEdges.length,
    classesCount: 5,
    functionsCount: 3,
    methodsCount: 4,
    filesCount: 6,
  },
};
