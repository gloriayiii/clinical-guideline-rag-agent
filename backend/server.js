import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { runGuidelineAgent } from './agent/controller.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'clinical-guideline-rag-agent' });
});

app.post('/api/agent', async (req, res) => {
  try {
    const { patientCase } = req.body;

    if (!patientCase || typeof patientCase !== 'string' || !patientCase.trim()) {
      return res.status(400).json({
        error: 'patientCase is required and must be a non-empty string.'
      });
    }

    const result = await runGuidelineAgent(patientCase.trim());
    return res.json(result);
  } catch (error) {
    console.error('Agent request failed:', error);
    return res.status(500).json({
      error: 'The agent failed to process the patient case.',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Clinical Guideline RAG Agent backend running on http://localhost:${PORT}`);
});
