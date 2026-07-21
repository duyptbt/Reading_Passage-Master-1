export interface VocabItem {
  word: string;
  lemma: string;
  level: 'B1' | 'B2' | 'C1' | 'C2';
  ipa: string;
  defEn: string;
  defVi: string;
  exampleEn: string;
  exampleVi: string;
}

export interface ParaphraseItem {
  text: string;
  style: string;
  explanation: string;
}

export interface KeySentenceItem {
  original: string;
  importance: string;
  importanceVi: string;
  paraphrases: ParaphraseItem[];
}

export interface AnalysisResponse {
  vocab: VocabItem[];
  keySentences: KeySentenceItem[];
  ieltsQuestions?: QuestionItem[];
  vstepToeflQuestions?: QuestionItem[];
  geQuestions?: QuestionItem[];
}

export interface QuestionItem {
  id: string;
  type: "multiple-choice" | "text-completion" | "true-false-notgiven";
  instruction: string;
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  explanationVi: string;
}
