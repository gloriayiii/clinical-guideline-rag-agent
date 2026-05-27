import { retrieveGuidelines } from '../rag/retriever.js';
import { generateWithOllama } from '../llm/ollama.js';
import { buildRecommendationPrompt } from './prompts.js';
import { checkRedFlags } from './tools.js';

async function generateRecommendation({ patientCase, redFlagResult, retrievedEvidence }) {
  const prompt = buildRecommendationPrompt({
    patientCase,
    redFlagResult,
    retrievedEvidence
  });

  return generateWithOllama(prompt);
}

export async function runGuidelineAgent(patientCase) {
  const redFlagResult = checkRedFlags(patientCase);
  const retrievedEvidence = await retrieveGuidelines(patientCase);
  const finalResponse = await generateRecommendation({
    patientCase,
    redFlagResult,
    retrievedEvidence
  });

  return {
    redFlagResult,
    retrievedEvidence,
    finalResponse
  };
}
