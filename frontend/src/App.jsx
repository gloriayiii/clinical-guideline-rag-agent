import { useState } from 'react';

const SAMPLE_CASE =
  '45-year-old office worker with chronic low back pain for 4 months, worse after sitting. No fever, trauma, bowel or bladder dysfunction, saddle anesthesia, or progressive weakness. Wants to know conservative options.';

export default function App() {
  const [patientCase, setPatientCase] = useState(SAMPLE_CASE);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function runAgent() {
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:5001/api/agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ patientCase })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'The agent request failed.');
      }

      setResult(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="input-panel">
        <div>
          <p className="eyebrow">Low back pain decision support</p>
          <h1>Clinical Guideline RAG Agent</h1>
        </div>

        <label htmlFor="patient-case">Patient case</label>
        <textarea
          id="patient-case"
          value={patientCase}
          onChange={(event) => setPatientCase(event.target.value)}
          placeholder="Enter a brief patient case..."
        />

        <button type="button" onClick={runAgent} disabled={isLoading || !patientCase.trim()}>
          {isLoading ? 'Running Agent...' : 'Run Agent'}
        </button>

        {error ? <p className="error-message">{error}</p> : null}
      </section>

      <section className="results-grid" aria-live="polite">
        <article className="result-section final-response">
          <h2>Final Response</h2>
          {result?.finalResponse ? (
            <pre>{result.finalResponse}</pre>
          ) : (
            <p className="muted">Run the agent to generate a guideline-grounded response.</p>
          )}
        </article>

        <article className="result-section">
          <h2>Red Flag Result</h2>
          {result?.redFlagResult ? (
            <pre>{JSON.stringify(result.redFlagResult, null, 2)}</pre>
          ) : (
            <p className="muted">The rule-based red flag screen will appear here.</p>
          )}
        </article>

        <article className="result-section">
          <h2>Retrieved Evidence</h2>
          {result?.retrievedEvidence?.length ? (
            <div className="evidence-list">
              {result.retrievedEvidence.map((chunk, index) => (
                <section className="evidence-chunk" key={`${chunk.source}-${index}`}>
                  <div className="chunk-meta">
                    <span>Chunk {index + 1}</span>
                    <span>Score {chunk.score}</span>
                  </div>
                  <p>{chunk.content}</p>
                  <small>{chunk.source}</small>
                </section>
              ))}
            </div>
          ) : (
            <p className="muted">Top guideline chunks will appear here.</p>
          )}
        </article>
      </section>
    </main>
  );
}
