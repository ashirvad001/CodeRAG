# CodeRAG

Ask questions about a public GitHub repository and trace answers back to the source code. The backend combines keyword and vector search, reranks matching code, and checks citations in generated answers.

## Project layout

- [Backend](backend/README.md) — Python API, repository indexing, retrieval, and answer generation.
- [Frontend](frontend/README.md) — Web interface. Copy `frontend/.env.example` to `frontend/.env` and configure the API URL.

## Team project

This repository combines two snapshots of our team's work. The original commits and contributor history are available in [Github-RAG](https://github.com/pvats2006/Github-RAG/tree/193b437d92e34fc44c5c4faa534b9f8270ca3dbd) and [CodeRAG-frontend](https://github.com/pvats2006/CodeRAG-frontend/tree/f26011b76755190a36b5f0888ec5bf422e9f3220).
