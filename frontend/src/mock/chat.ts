import type { ChatMessage, SourceReference } from "../types/chat";

export const SUGGESTED_QUESTIONS = [
  "Explain the complete prediction workflow",
  "Where is model training implemented?",
  "How does data transformation work?",
  "Explain the architecture of this repository",
  "What dependencies and frameworks are used?",
  "How are model artifacts saved and loaded?",
  "What is the input schema for prediction?",
  "How does data ingestion handle train-test splits?",
];

export const DEMO_CONVERSATIONS: Record<string, { answer: string; sources: SourceReference[] }> = {
  "explain the complete prediction workflow": {
    answer: `The prediction workflow in this repository follows a clean 3-tier sequence connecting HTTP requests, feature encapsulation, artifact loading, and inference:

1. **HTTP Endpoint Ingestion** [\`application.py:16-41\`](#):
   Incoming requests hit the \`predict_datapoint()\` route in \`application.py\`. When a POST request arrives, form values (\`sepal_length\`, \`sepal_width\`, \`petal_length\`, \`petal_width\`) are extracted.

2. **Feature Encapsulation** [\`src/pipeline/predict_pipeline.py:30-52\`](#):
   The raw parameters are passed into the \`CustomData\` dataclass. Calling \`CustomData.get_data_as_data_frame()\` converts the inputs into a structured \`pandas.DataFrame\` matching the model training schema.

3. **Inference Pipeline Execution** [\`src/pipeline/predict_pipeline.py:7-28\`](#):
   An instance of \`PredictPipeline\` invokes \`PredictPipeline.predict(features)\`. Inside:
   - \`load_object()\` retrieves the serialized preprocessor from \`artifacts/preprocessor.pkl\`.
   - \`load_object()\` retrieves the trained classifier model from \`artifacts/model.pkl\`.
   - The input features are scaled via \`preprocessor.transform(features)\`.
   - \`model.predict(data_scaled)\` generates the predicted class array.

4. **Rendering Response** [\`application.py:38-41\`](#):
   The prediction result index is unpacked and passed to \`render_template('home.html', results=results[0])\` to render the outcome back to the user.`,
    sources: [
      {
        filePath: "application.py",
        symbol: "predict_datapoint()",
        symbolType: "function",
        startLine: 16,
        endLine: 41,
        score: 0.96,
        snippet: `@app.route('/predictdata', methods=['GET', 'POST'])\ndef predict_datapoint():\n    if request.method == 'GET':\n        return render_template('home.html')\n    else:\n        data = CustomData(...)`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/application.py#L16-L41",
      },
      {
        filePath: "src/pipeline/predict_pipeline.py",
        symbol: "PredictPipeline.predict()",
        symbolType: "method",
        startLine: 7,
        endLine: 28,
        score: 0.94,
        snippet: `class PredictPipeline:\n    def predict(self, features: pd.DataFrame):\n        preprocessor = load_object(file_path=self.preprocessor_path)\n        model = load_object(file_path=self.model_path)\n        data_scaled = preprocessor.transform(features)\n        return model.predict(data_scaled)`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/pipeline/predict_pipeline.py#L7-L28",
      },
      {
        filePath: "src/pipeline/predict_pipeline.py",
        symbol: "CustomData.get_data_as_data_frame()",
        symbolType: "method",
        startLine: 30,
        endLine: 52,
        score: 0.89,
        snippet: `class CustomData:\n    def get_data_as_data_frame(self) -> pd.DataFrame:\n        custom_data_input_dict = {...}\n        return pd.DataFrame(custom_data_input_dict)`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/pipeline/predict_pipeline.py#L30-L52",
      },
      {
        filePath: "src/utils.py",
        symbol: "load_object()",
        symbolType: "function",
        startLine: 16,
        endLine: 25,
        score: 0.87,
        snippet: `def load_object(file_path: str):\n    with open(file_path, "rb") as file_obj:\n        return pickle.load(file_obj)`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/utils.py#L16-L25",
      },
    ],
  },
  "where is model training implemented?": {
    answer: `Model training is implemented in the component module [\`src/components/model_trainer.py\`](#) within the \`ModelTrainer\` class:

1. **Configuration Definition** [\`src/components/model_trainer.py:10-14\`](#):
   \`ModelTrainerConfig\` sets the target artifact destination to \`artifacts/model.pkl\`.

2. **Core Training Routine** [\`src/components/model_trainer.py:16-56\`](#):
   The \`ModelTrainer.initiate_model_trainer(train_array, test_array)\` method executes:
   - Data splitting: separates feature columns and label vectors (\`X_train, y_train, X_test, y_test\`).
   - Candidate model pool: instantiates \`RandomForestClassifier\` and \`GradientBoostingClassifier\`.
   - Grid evaluation: invokes \`evaluate_models()\` from \`src.utils\` to score candidate accuracy.
   - Threshold validation: verifies the top score exceeds a minimal 0.60 accuracy floor.
   - Persistence: serializes the winning classifier using \`save_object()\` to \`artifacts/model.pkl\`.`,
    sources: [
      {
        filePath: "src/components/model_trainer.py",
        symbol: "ModelTrainer.initiate_model_trainer()",
        symbolType: "method",
        startLine: 16,
        endLine: 56,
        score: 0.98,
        snippet: `def initiate_model_trainer(self, train_array, test_array):\n    X_train, y_train, X_test, y_test = (train_array[:, :-1], train_array[:, -1], ...)\n    models = {"Random Forest": ..., "Gradient Boosting": ...}\n    model_report = evaluate_models(...)`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/components/model_trainer.py#L16-L56",
      },
      {
        filePath: "src/utils.py",
        symbol: "evaluate_models()",
        symbolType: "function",
        startLine: 26,
        endLine: 36,
        score: 0.91,
        snippet: `def evaluate_models(X_train, y_train, X_test, y_test, models: dict):\n    report = {}\n    for model_name, model in models.items():\n        model.fit(X_train, y_train)\n        ...`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/utils.py#L26-L36",
      },
    ],
  },
  "how does data transformation work?": {
    answer: `Data transformation is managed by [\`src/components/data_transformation.py\`](#) through a structured preprocessing pipeline:

1. **Pipeline Composition** [\`src/components/data_transformation.py:18-39\`](#):
   \`DataTransformation.get_data_transformer_object()\` builds a scikit-learn \`Pipeline\` for numerical features (\`sepal_length\`, \`sepal_width\`, \`petal_length\`, \`petal_width\`):
   - \`SimpleImputer(strategy="median")\`: handles missing values.
   - \`StandardScaler()\`: scales features to zero-mean and unit-variance.
   - All steps are wrapped into a \`ColumnTransformer\`.

2. **Execution & Artifact Export** [\`src/components/data_transformation.py:41-69\`](#):
   \`DataTransformation.initiate_data_transformation(train_path, test_path)\` loads the raw CSVs, fits the transformer on the training set, applies the transformation to test data, saves the fitted transformer to \`artifacts/preprocessor.pkl\`, and returns combined NumPy feature-target arrays.`,
    sources: [
      {
        filePath: "src/components/data_transformation.py",
        symbol: "DataTransformation.get_data_transformer_object()",
        symbolType: "method",
        startLine: 18,
        endLine: 39,
        score: 0.95,
        snippet: `def get_data_transformer_object(self):\n    num_pipeline = Pipeline([\n        ("imputer", SimpleImputer(strategy="median")),\n        ("scaler", StandardScaler())\n    ])`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/components/data_transformation.py#L18-L39",
      },
      {
        filePath: "src/components/data_transformation.py",
        symbol: "DataTransformation.initiate_data_transformation()",
        symbolType: "method",
        startLine: 41,
        endLine: 69,
        score: 0.93,
        snippet: `def initiate_data_transformation(self, train_path: str, test_path: str):\n    preprocessing_obj = self.get_data_transformer_object()\n    input_feature_train_arr = preprocessing_obj.fit_transform(...)`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/src/components/data_transformation.py#L41-L69",
      },
    ],
  },
  "explain the architecture of this repository": {
    answer: `The repository is organized around a modular Machine Learning pipeline with 5 primary subsystems:

1. **Ingestion Layer** [\`src/components/data_ingestion.py\`](#):
   \`DataIngestion.initiate_data_ingestion()\` loads dataset artifacts, creates the local storage layout, and executes an 80/20 train/test split.

2. **Transformation Layer** [\`src/components/data_transformation.py\`](#):
   Imputes missing values and standardizes features via \`ColumnTransformer\`, exporting the preprocessor artifact to \`artifacts/preprocessor.pkl\`.

3. **Training & Model Selection** [\`src/components/model_trainer.py\`](#):
   Trains candidates (\`RandomForest\`, \`GradientBoosting\`), identifies the best performing model, and serializes it to \`artifacts/model.pkl\`.

4. **Inference Pipeline** [\`src/pipeline/predict_pipeline.py\`](#):
   Encapsulates runtime data with \`CustomData\` and performs prediction via \`PredictPipeline\`.

5. **Presentation Layer** [\`application.py\`](#):
   Flask web server exposing routes for interactive browser usage and JSON scoring.`,
    sources: [
      {
        filePath: "README.md",
        symbol: "Architecture Overview",
        symbolType: "section",
        startLine: 5,
        endLine: 12,
        score: 0.92,
        snippet: `## Architecture\n1. Data Ingestion\n2. Data Transformation\n3. Model Trainer\n4. Prediction Pipeline\n5. Flask API`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/README.md#L5-L12",
      },
      {
        filePath: "application.py",
        symbol: "app",
        symbolType: "module",
        startLine: 1,
        endLine: 44,
        score: 0.91,
        snippet: `from flask import Flask, request, render_template\nfrom src.pipeline.predict_pipeline import CustomData, PredictPipeline`,
        github: "https://github.com/pvats2006/Image-Classification-ML/blob/main/application.py#L1-L44",
      },
    ],
  },
};

export const INITIAL_MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    content: "Explain the complete prediction workflow.",
    timestamp: "10 minutes ago",
  },
  {
    id: "msg-2",
    role: "assistant",
    content: DEMO_CONVERSATIONS["explain the complete prediction workflow"].answer,
    timestamp: "10 minutes ago",
    sources: DEMO_CONVERSATIONS["explain the complete prediction workflow"].sources,
    confidence: {
      score: 0.94,
      level: "high",
      reasoning: "Answer is directly corroborated by 4 verified source chunks across application.py and predict_pipeline.py.",
      supporting_sources_count: 4,
    },
    citationValidation: {
      valid: true,
      citations_found: [1, 2, 3, 4],
      invalid_citations: [],
    },
    groundingValidation: {
      passed: true,
      supported_claims: [
        "Inference endpoint implemented in application.py:predict_datapoint()",
        "Parameters transformed into DataFrame by CustomData.get_data_as_data_frame()",
        "PredictPipeline loads preprocessor and model from artifacts",
      ],
      unsupported_claims: [],
    },
    timing: {
      retrieval: 0.218,
      generation: 1.892,
      validation: 42.851,
      total: 44.961,
    },
    ragStages: [
      { name: "Query Analysis", status: "completed", detail: "Intent: Workflow explanation, target: prediction", latency: 0.042 },
      { name: "Semantic Search", status: "completed", detail: "FAISS IndexFlatIP retrieved 30 candidates", latency: 0.089 },
      { name: "Structural Search", status: "completed", detail: "AST graph retrieved 20 related symbols", latency: 0.065 },
      { name: "RRF Fusion", status: "completed", detail: "Reciprocal Rank Fusion ranked 25 candidates", latency: 0.022 },
      { name: "Code Reranking", status: "completed", detail: "Selected top 8 chunks with highest symbol density", latency: 0.091 },
      { name: "Groq LLM Generation", status: "completed", detail: "llama-3.3-70b-versatile streamed 312 tokens", latency: 1.892 },
      { name: "Grounding Validation", status: "completed", detail: "Verified 4 source claims against repository context", latency: 42.851 },
    ],
  },
];
