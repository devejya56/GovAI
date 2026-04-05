# GovAI: Indian National Digital Gateway 🇮🇳🚀

<div align="center">

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![FAISS](https://img.shields.io/badge/FAISS-Vector_DB-green?style=for-the-badge)
![Groq](https://img.shields.io/badge/Groq-AI_Inference-orange?style=for-the-badge)

**Empowering Citizens through AI-Driven Scheme Discovery.**

</div>

---

## 📖 Table of Contents
- [✨ Key Features](#-key-features)
- [🗺️ System Architecture](#️-system-architecture)
- [🏗️ Project Structure](#️-project-structure)
- [🚀 Quick Start](#-quick-start)
- [🎙️ Voice Engine](#️-voice-engine)
- [🛠️ Maintenance](#️-maintenance)

---

## ✨ Key Features

- **🧠 Intelligent Retrieval (RAG)**: Extracts precise answers from verified Government PDFs using `multilingual-e5-small` embeddings.
- **🗣️ Multilingual Voice Engine**: 
    - **Live STT**: Real-time transcriptions in English/Hindi.
    - **Manual TTS**: Controllable "Read Aloud" functionality with toggle/stop.
- **📋 Eligibility Wizard**: Profile-based filtering for personalized scheme discovery.
- **⚖️ Scheme Comparison**: Contrast parameters for informed decision-making.
- **🛡️ Source Transparency**: Citations for every answer (official PDF + page number).

---

## 🗺️ System Architecture

```mermaid
graph TD
    User([User]) <--> Frontend[Next.js Portal]
    Frontend <--> Backend[FastAPI Engine]
    
    subgraph "The RAG Brain"
    Backend --> Embeddings[E5 Multilingual Embeddings]
    Embeddings --> VectorDB[(FAISS db_faiss)]
    VectorDB --> Context[Context Retrieval]
    Context --> LLM[Groq Llama 3 Inference]
    LLM --> Answer[Verified AI Report]
    end
```

---

## 🏗️ Project Structure

<details>
<summary><b>📂 View Modular Folder Structure</b></summary>

```text
E:\GovAI
├── backend/            # FastAPI, RAG logic, and Vectorstore
│   ├── utils/          # ML Embeddings (E5-Small)
│   ├── vectorstore/    # FAISS Database "Brain"
│   └── main.py         # AI Engine Entry Point
├── frontend/           # Next.js 15 UI (React/TSX)
│   ├── src/            # Components, Hooks, Context
│   └── lib/voice/      # Voice Engine (STT/TTS)
├── documents/          # Official Government PDF Repository
├── scripts/            # Ingestion & Maintenance Tools
└── research/           # Performance Evaluation & Logs
```
</details>

---

## 🚀 Quick Start

### 1. Prerequisites
- python 3.10+, Node.js 18+, and a Groq API Key.

### 2. Backend & Frontend Setup

<details>
<summary><b>🛠️ Step-by-Step Installation</b></summary>

**Backend**:
```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate
pip install -r requirements.txt
# Set GROQ_API_KEY in backend/.env
python -m uvicorn main:app --port 8000
```

**Frontend**:
```bash
cd frontend
npm install
npm run dev
```
</details>

---

## 🎙️ Voice Engine & Accessibility

For the most stable multilingual voice experience:

> [!IMPORTANT]
> **Use Microsoft Edge**: Edge's Azure-based speech engine delivers superior results for Indian accents and Hindi speech compared to standard Chrome.

---

## 🛠️ Data Maintenance
To update the knowledge base:
1.  Place official PDFs in `/documents/`.
2.  Run `python scripts/ingest.py`.

---

**Lead Developer**: devejya56 | **AI Architect**: Antigravity AI  
**Project Status**: Stable • Production Ready • Open for Contributions
