const RED_FLAG_RULES = [
  {
    label: 'Cancer history',
    keywords: ['cancer history', 'history of cancer', 'malignancy', 'tumor', 'chemotherapy']
  },
  {
    label: 'Unexplained weight loss',
    keywords: ['unexplained weight loss', 'weight loss', 'lost weight unintentionally']
  },
  {
    label: 'Fever or infection',
    keywords: ['fever', 'infection', 'iv drug use', 'immunosuppressed', 'immunocompromised', 'chills']
  },
  {
    label: 'Trauma',
    keywords: ['trauma', 'fall', 'car accident', 'motor vehicle', 'fracture', 'injury']
  },
  {
    label: 'Bowel or bladder dysfunction',
    keywords: ['bowel dysfunction', 'bladder dysfunction', 'urinary retention', 'incontinence', 'loss of bladder', 'loss of bowel']
  },
  {
    label: 'Saddle anesthesia',
    keywords: ['saddle anesthesia', 'saddle anaesthesia', 'numbness in groin', 'perineal numbness']
  },
  {
    label: 'Progressive neurological deficit',
    keywords: ['progressive weakness', 'progressive neurological deficit', 'foot drop', 'worsening numbness', 'new weakness']
  }
];

export function checkRedFlags(patientCase) {
  const normalizedCase = patientCase.toLowerCase();

  const matchedRedFlags = RED_FLAG_RULES.filter((rule) =>
    rule.keywords.some((keyword) => normalizedCase.includes(keyword))
  ).map((rule) => rule.label);

  const hasRedFlags = matchedRedFlags.length > 0;

  return {
    hasRedFlags,
    matchedRedFlags,
    safetyLevel: hasRedFlags
      ? 'urgent_clinician_review_recommended'
      : 'no_red_flags_identified_by_keyword_screen'
  };
}
