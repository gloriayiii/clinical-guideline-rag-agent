# Clinical Guideline RAG Agent

Minimal full-stack MVP for a low back pain clinical decision support RAG workflow.

The app lets a user enter a patient case, runs a simple rule-based red flag screen, retrieves relevant text from local markdown guideline notes using embeddings, and asks a local LLM to generate a structured educational response grounded in the retrieved evidence.

This project is for educational clinical decision support prototyping only. It does not diagnose, treat, or replace clinician judgment.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- LLM: Ollama with `gemma4`
- Retrieval: local markdown embedding retrieval with cosine similarity
- Data source: `backend/data/low_back_pain_guideline.md`

## Install Backend Dependencies

```bash
cd backend
npm install
cp .env.example .env
```

Make sure Ollama is installed, running, and has the early-stage model available:

```bash
ollama pull gemma4
```

The backend defaults to:

```bash
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=gemma4
OLLAMA_EMBEDDING_MODEL=gemma4
```

If your local Ollama install uses a different embedding-capable model, change `OLLAMA_EMBEDDING_MODEL` in `backend/.env`.

## Install Frontend Dependencies

```bash
cd frontend
npm install
```

## Run Backend

```bash
cd backend
npm run dev
```

The backend runs on:

```text
http://localhost:5001
```

## Run Frontend

```bash
cd frontend
npm run dev
```

Vite will print a local URL, usually:

```text
http://localhost:5173
```

## API

POST `http://localhost:5001/api/agent`

Request body:

```json
{
  "patientCase": "45-year-old office worker with chronic low back pain for 4 months, worse after sitting. No fever, trauma, bowel or bladder dysfunction, saddle anesthesia, or progressive weakness. Wants to know conservative options."
}
```

Response shape:

```json
{
  "redFlagResult": {
    "hasRedFlags": false,
    "matchedRedFlags": [],
    "safetyLevel": "no_red_flags_identified_by_keyword_screen"
  },
  "retrievedEvidence": [],
  "finalResponse": "..."
}
```

## Example Patient Case

```text
62-year-old with low back pain, history of cancer, unexplained weight loss, and worsening leg weakness. No recent physical therapy. What should be considered?
```

## Why This Is Agent-Style RAG

The backend follows a small agent workflow instead of sending the patient case directly to an LLM:

1. `checkRedFlags(patientCase)` performs a rule-based safety screen.
2. `retrieveGuidelines(patientCase)` embeds the patient case, embeds local guideline markdown chunks, and ranks chunks by cosine similarity.
3. `generateRecommendation()` combines the case, red flag result, and retrieved evidence into a structured prompt.

This keeps the system understandable and inspectable while leaving room for later upgrades such as persisted embedding indexes, richer guideline sources, or orchestration frameworks.

## What Changed In The Embedding Upgrade

The original retriever counted keyword matches. The upgraded retriever now:

1. Reads `backend/data/low_back_pain_guideline.md`.
2. Splits the markdown into blank-line chunks.
3. Calls Ollama to create an embedding for each guideline chunk.
4. Caches those chunk embeddings in memory while the backend process is running.
5. Embeds the incoming patient case.
6. Calculates cosine similarity between the patient case embedding and each guideline chunk embedding.
7. Returns the top 3 chunks with `source`, `content`, and similarity `score`.

This is still intentionally simple. There is no vector database, no LangChain, and no persisted index yet.

## Project Structure

```text
clinical-guideline-rag-agent/
├── frontend/
│   └── React Vite app
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── agent/
│   │   ├── controller.js
│   │   ├── prompts.js
│   │   └── tools.js
│   ├── llm/
│   │   └── ollama.js
│   ├── rag/
│   │   └── retriever.js
│   └── data/
│       └── low_back_pain_guideline.md
└── README.md
```
