import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEmbedding } from '../llm/ollama.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GUIDELINE_PATH = path.join(__dirname, '..', 'data', 'low_back_pain_guideline.md');
let cachedGuidelineChunks;

function cosineSimilarity(vectorA, vectorB) {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let index = 0; index < vectorA.length; index += 1) {
    dotProduct += vectorA[index] * vectorB[index];
    magnitudeA += vectorA[index] ** 2;
    magnitudeB += vectorB[index] ** 2;
  }

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

async function loadGuidelineChunks() {
  if (cachedGuidelineChunks) {
    return cachedGuidelineChunks;
  }

  const markdown = await readFile(GUIDELINE_PATH, 'utf8');
  const chunks = markdown
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  // For this MVP, chunk embeddings are generated once and cached in memory.
  cachedGuidelineChunks = await Promise.all(
    chunks.map(async (chunk) => ({
      source: 'backend/data/low_back_pain_guideline.md',
      content: chunk,
      embedding: await createEmbedding(chunk)
    }))
  );

  return cachedGuidelineChunks;
}

export async function retrieveGuidelines(patientCase) {
  const [queryEmbedding, guidelineChunks] = await Promise.all([
    createEmbedding(patientCase),
    loadGuidelineChunks()
  ]);

  return guidelineChunks
    .map((chunk) => ({
      source: chunk.source,
      content: chunk.content,
      score: Number(cosineSimilarity(queryEmbedding, chunk.embedding).toFixed(4))
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
