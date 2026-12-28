import type { Repository, ProcessingStep, RepositoryFile, SystemIndexStatus } from "../types/repository";

export const DEMO_REPOSITORY: Repository = {
  id: "6d7e7a0d811fb2d6",
  url: "https://github.com/pvats2006/Image-Classification-ML",
  owner: "pvats2006",
  name: "Image-Classification-ML",
  branch: "main",
  status: "ready",
  files: 17,
  chunks: 55,
  languages: {
    Python: 72,
    Markdown: 14,
    YAML: 8,
    Text: 6,
  },
  embeddingModel: "all-MiniLM-L6-v2",
  embeddingDimension: 384,
  vectorDb: "FAISS (IndexFlatIP)",
  llmModel: "llama-3.3-70b-versatile",
  indexedAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
};

export const INITIAL_PROCESSING_STEPS: ProcessingStep[] = [
  {
    id: "validate",
    title: "Validate Repository",
    description: "Verifying GitHub URL accessibility, branch integrity, and permissions",
    status: "completed",
    progress: 100,
    duration: 0.42,
    details: "GitHub API confirmed repository exists and is publicly accessible.",
  },
  {
    id: "clone",
    title: "Clone Repository",
    description: "Cloning repository source into local sandbox cache",
    status: "completed",
    progress: 100,
    duration: 1.15,
    details: "Cloned branch main (17 files, 1.4 MB).",
  },
  {
    id: "analyze",
    title: "Analyze Repository",
    description: "Parsing file tree, filtering ignores, analyzing project manifest",
    status: "completed",
    progress: 100,
    duration: 0.68,
    details: "Identified Python project structure with modular pipeline architecture.",
  },
  {
    id: "detect_languages",
    title: "Detect Languages",
    description: "Categorizing source files and AST grammar support",
    status: "completed",
    progress: 100,
    duration: 0.24,
    details: "Languages: Python (72%), Markdown (14%), YAML (8%), Config/Text (6%).",
  },
  {
    id: "generate_chunks",
    title: "Generate Code Chunks",
    description: "Executing AST-aware chunking for classes, methods, and functions",
    status: "completed",
    progress: 100,
    duration: 1.82,
    details: "Created 55 structure-aware code chunks with AST metadata.",
  },
  {
    id: "build_relationships",
    title: "Build Relationships",
    description: "Extracting call graphs, import graphs, and dependency edges",
    status: "completed",
    progress: 100,
    duration: 1.45,
    details: "Constructed 128 relationship edges (CALLS, IMPORTS, CONTAINS, USES).",
  },
  {
    id: "generate_embeddings",
    title: "Generate Embeddings",
    description: "Computing 384-dimensional dense vectors with all-MiniLM-L6-v2",
    status: "completed",
    progress: 100,
    duration: 3.21,
    details: "Embedded 55 code chunks with L2 normalization (384 dimensions).",
  },
  {
    id: "build_faiss",
    title: "Build FAISS Index",
    description: "Indexing normalized embeddings into FAISS IndexFlatIP",
    status: "completed",
    progress: 100,
    duration: 0.54,
    details: "Built FAISS IndexFlatIP with inner product similarity.",
  },
  {
    id: "finalize",
    title: "Finalize Repository",
    description: "Writing workspace manifest and persisting relationship graph",
    status: "completed",
    progress: 100,
    duration: 0.38,
    details: "Repository ready for natural language RAG queries.",
  },
];

export const MOCK_FILES: RepositoryFile[] = [
  {
    path: "application.py",
    name: "application.py",
    type: "file",
    language: "python",
    size: 2450,
    chunksCount: 4,
    content: `from flask import Flask, request, render_template
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from src.pipeline.predict_pipeline import CustomData, PredictPipeline

application = Flask(__name__)
app = application

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predictdata', methods=['GET', 'POST'])
def predict_datapoint():
    """
    HTTP endpoint to accept input features, run prediction pipeline,
    and return estimated flower/image classification result.
    """
    if request.method == 'GET':
        return render_template('home.html')
    else:
        data = CustomData(
            sepal_length=float(request.form.get('sepal_length')),
            sepal_width=float(request.form.get('sepal_width')),
            petal_length=float(request.form.get('petal_length')),
            petal_width=float(request.form.get('petal_width'))
        )
        pred_df = data.get_data_as_data_frame()
        print("Input DataFrame:\\n", pred_df)

        predict_pipeline = PredictPipeline()
        results = predict_pipeline.predict(pred_df)
        print("Prediction Result:", results)

        return render_template('home.html', results=results[0])

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
`,
  },
  {
    path: "src/pipeline/predict_pipeline.py",
    name: "predict_pipeline.py",
    type: "file",
    language: "python",
    size: 3120,
    chunksCount: 6,
    content: `import os
import sys
import pandas as pd
from src.exception import CustomException
from src.utils import load_object

class PredictPipeline:
    def __init__(self):
        self.model_path = os.path.join("artifacts", "model.pkl")
        self.preprocessor_path = os.path.join("artifacts", "preprocessor.pkl")

    def predict(self, features: pd.DataFrame):
        """
        Loads trained preprocessor and model artifacts, transforms features,
        and generates class predictions.
        """
        try:
            print("Loading preprocessor artifact from:", self.preprocessor_path)
            preprocessor = load_object(file_path=self.preprocessor_path)
            
            print("Loading trained classifier model from:", self.model_path)
            model = load_object(file_path=self.model_path)

            data_scaled = preprocessor.transform(features)
            preds = model.predict(data_scaled)
            return preds
        except Exception as e:
            raise CustomException(e, sys)

class CustomData:
    def __init__(
        self,
        sepal_length: float,
        sepal_width: float,
        petal_length: float,
        petal_width: float
    ):
        self.sepal_length = sepal_length
        self.sepal_width = sepal_width
        self.petal_length = petal_length
        self.petal_width = petal_width

    def get_data_as_data_frame(self) -> pd.DataFrame:
        try:
            custom_data_input_dict = {
                "sepal_length": [self.sepal_length],
                "sepal_width": [self.sepal_width],
                "petal_length": [self.petal_length],
                "petal_width": [self.petal_width],
            }
            return pd.DataFrame(custom_data_input_dict)
        except Exception as e:
            raise CustomException(e, sys)
`,
  },
  {
    path: "src/components/data_transformation.py",
    name: "data_transformation.py",
    type: "file",
    language: "python",
    size: 3840,
    chunksCount: 5,
    content: `import os
import sys
from dataclasses import dataclass
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from src.exception import CustomException
from src.logger import logging
from src.utils import save_object

@dataclass
class DataTransformationConfig:
    preprocessor_obj_file_path: str = os.path.join('artifacts', 'preprocessor.pkl')

class DataTransformation:
    def __init__(self):
        self.data_transformation_config = DataTransformationConfig()

    def get_data_transformer_object(self):
        """
        Creates ColumnTransformer pipeline with median imputation and standard scaling.
        """
        try:
            numerical_columns = ["sepal_length", "sepal_width", "petal_length", "petal_width"]

            num_pipeline = Pipeline(
                steps=[
                    ("imputer", SimpleImputer(strategy="median")),
                    ("scaler", StandardScaler())
                ]
            )
            logging.info(f"Numerical columns: {numerical_columns}")

            preprocessor = ColumnTransformer(
                [
                    ("num_pipeline", num_pipeline, numerical_columns)
                ]
            )
            return preprocessor
        except Exception as e:
            raise CustomException(e, sys)

    def initiate_data_transformation(self, train_path: str, test_path: str):
        """
        Executes feature preprocessing on training and testing splits.
        """
        try:
            train_df = pd.read_csv(train_path)
            test_df = pd.read_csv(test_path)

            preprocessing_obj = self.get_data_transformer_object()
            target_column_name = "target"

            input_feature_train_df = train_df.drop(columns=[target_column_name], axis=1)
            target_feature_train_df = train_df[target_column_name]

            input_feature_test_df = test_df.drop(columns=[target_column_name], axis=1)
            target_feature_test_df = test_df[target_column_name]

            input_feature_train_arr = preprocessing_obj.fit_transform(input_feature_train_df)
            input_feature_test_arr = preprocessing_obj.transform(input_feature_test_df)

            train_arr = np.c_[input_feature_train_arr, np.array(target_feature_train_df)]
            test_arr = np.c_[input_feature_test_arr, np.array(target_feature_test_df)]

            save_object(
                file_path=self.data_transformation_config.preprocessor_obj_file_path,
                obj=preprocessing_obj
            )
            return train_arr, test_arr, self.data_transformation_config.preprocessor_obj_file_path
        except Exception as e:
            raise CustomException(e, sys)
`,
  },
  {
    path: "src/components/data_ingestion.py",
    name: "data_ingestion.py",
    type: "file",
    language: "python",
    size: 2980,
    chunksCount: 4,
    content: `import os
import sys
import pandas as pd
from sklearn.model_selection import train_test_split
from dataclasses import dataclass

from src.exception import CustomException
from src.logger import logging
from src.components.data_transformation import DataTransformation
from src.components.model_trainer import ModelTrainer

@dataclass
class DataIngestionConfig:
    train_data_path: str = os.path.join('artifacts', 'train.csv')
    test_data_path: str = os.path.join('artifacts', 'test.csv')
    raw_data_path: str = os.path.join('artifacts', 'data.csv')

class DataIngestion:
    def __init__(self):
        self.ingestion_config = DataIngestionConfig()

    def initiate_data_ingestion(self):
        """
        Reads source dataset, creates artifact directory, performs 80/20 train-test split,
        and saves CSV artifacts.
        """
        logging.info("Entered the data ingestion method or component")
        try:
            df = pd.read_csv('notebook/data/dataset.csv')
            os.makedirs(os.path.dirname(self.ingestion_config.train_data_path), exist_ok=True)

            df.to_csv(self.ingestion_config.raw_data_path, index=False, header=True)
            train_set, test_set = train_test_split(df, test_size=0.2, random_state=42)

            train_set.to_csv(self.ingestion_config.train_data_path, index=False, header=True)
            test_set.to_csv(self.ingestion_config.test_data_path, index=False, header=True)

            logging.info("Data ingestion completed successfully")
            return (
                self.ingestion_config.train_data_path,
                self.ingestion_config.test_data_path
            )
        except Exception as e:
            raise CustomException(e, sys)

if __name__ == "__main__":
    obj = DataIngestion()
    train_data, test_data = obj.initiate_data_ingestion()

    data_transformation = DataTransformation()
    train_arr, test_arr, _ = data_transformation.initiate_data_transformation(train_data, test_data)

    model_trainer = ModelTrainer()
    print("Model Training Score:", model_trainer.initiate_model_trainer(train_arr, test_arr))
`,
  },
  {
    path: "src/components/model_trainer.py",
    name: "model_trainer.py",
    type: "file",
    language: "python",
    size: 3410,
    chunksCount: 5,
    content: `import os
import sys
from dataclasses import dataclass
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import accuracy_score

from src.exception import CustomException
from src.logger import logging
from src.utils import save_object, evaluate_models

@dataclass
class ModelTrainerConfig:
    trained_model_file_path: str = os.path.join("artifacts", "model.pkl")

class ModelTrainer:
    def __init__(self):
        self.model_trainer_config = ModelTrainerConfig()

    def initiate_model_trainer(self, train_array, test_array):
        """
        Trains candidate classification models, evaluates performance,
        selects top-scoring algorithm, and persists model.pkl artifact.
        """
        try:
            logging.info("Splitting training and test input data")
            X_train, y_train, X_test, y_test = (
                train_array[:, :-1],
                train_array[:, -1],
                test_array[:, :-1],
                test_array[:, -1]
            )

            models = {
                "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
                "Gradient Boosting": GradientBoostingClassifier(learning_rate=0.1, random_state=42)
            }

            model_report: dict = evaluate_models(
                X_train=X_train, y_train=y_train, X_test=X_test, y_test=y_test, models=models
            )

            best_model_score = max(sorted(model_report.values()))
            best_model_name = list(model_report.keys())[
                list(model_report.values()).index(best_model_score)
            ]
            best_model = models[best_model_name]

            if best_model_score < 0.6:
                raise CustomException("No suitable model found with accuracy > 0.60")

            logging.info(f"Best model found: {best_model_name} with accuracy: {best_model_score:.4f}")

            save_object(
                file_path=self.model_trainer_config.trained_model_file_path,
                obj=best_model
            )

            predicted = best_model.predict(X_test)
            accuracy = accuracy_score(y_test, predicted)
            return accuracy
        except Exception as e:
            raise CustomException(e, sys)
`,
  },
  {
    path: "src/utils.py",
    name: "utils.py",
    type: "file",
    language: "python",
    size: 2150,
    chunksCount: 3,
    content: `import os
import sys
import pickle
from sklearn.metrics import accuracy_score
from src.exception import CustomException

def save_object(file_path: str, obj):
    try:
        dir_path = os.path.dirname(file_path)
        os.makedirs(dir_path, exist_ok=True)
        with open(file_path, "wb") as file_obj:
            pickle.dump(obj, file_obj)
    except Exception as e:
        raise CustomException(e, sys)

def load_object(file_path: str):
    try:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Artifact not found at {file_path}")
        with open(file_path, "rb") as file_obj:
            return pickle.load(file_obj)
    except Exception as e:
        raise CustomException(e, sys)

def evaluate_models(X_train, y_train, X_test, y_test, models: dict):
    try:
        report = {}
        for model_name, model in models.items():
            model.fit(X_train, y_train)
            y_test_pred = model.predict(X_test)
            test_model_score = accuracy_score(y_test, y_test_pred)
            report[model_name] = test_model_score
        return report
    except Exception as e:
        raise CustomException(e, sys)
`,
  },
  {
    path: "requirements.txt",
    name: "requirements.txt",
    type: "file",
    language: "text",
    size: 320,
    chunksCount: 1,
    content: `pandas==2.2.2
numpy==1.26.4
scikit-learn==1.4.2
flask==3.0.3
dill==0.3.8
gunicorn==22.0.0
pytest==8.2.0
-e .
`,
  },
  {
    path: "README.md",
    name: "README.md",
    type: "file",
    language: "markdown",
    size: 1680,
    chunksCount: 2,
    content: `# Image-Classification-ML

Production-ready modular machine learning project pipeline for image and tabular classification.

## Architecture

1. **Data Ingestion**: \`src/components/data_ingestion.py\` splits raw data into train and test sets.
2. **Data Transformation**: \`src/components/data_transformation.py\` handles imputation, scaling, and preprocessor artifact serialization.
3. **Model Trainer**: \`src/components/model_trainer.py\` evaluates multiple algorithms and saves the optimal model.
4. **Prediction Pipeline**: \`src/pipeline/predict_pipeline.py\` orchestrates inference via loaded artifacts.
5. **Flask API / Web App**: \`application.py\` exposes endpoints for interactive predictions.
`,
  },
];

export const SYSTEM_INDEX_STATUS: SystemIndexStatus = {
  repositoryId: "6d7e7a0d811fb2d6",
  repoName: "pvats2006/Image-Classification-ML",
  status: "ready",
  totalFiles: 17,
  totalChunks: 55,
  vectorCount: 55,
  vectorDimension: 384,
  vectorIndexType: "FAISS (IndexFlatIP, Normalized L2)",
  embeddingModel: "all-MiniLM-L6-v2",
  embeddingDimension: 384,
  llmProvider: "Groq Cloud",
  llmModel: "llama-3.3-70b-versatile",
  relationshipNodes: 42,
  relationshipEdges: 128,
  diskCachePath: "data/repositories/6d7e7a0d811fb2d6/",
  lastIndexedAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
};
