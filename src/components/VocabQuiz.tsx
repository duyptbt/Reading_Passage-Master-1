import React, { useState, useEffect } from "react";
import { 
  BookOpen, HelpCircle, RotateCcw, Check, X, ArrowRight, ArrowLeft, 
  Volume2, Sparkles, Trophy, CheckCircle2, Bookmark, Flame
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { VocabItem } from "../types";

interface VocabQuizProps {
  vocabList: VocabItem[];
  speakWord: (word: string) => void;
}

interface MCQuestion {
  word: string;
  questionText: string;
  type: "meaning" | "fill-blank";
  options: string[];
  correctAnswer: string;
  explanation: string;
  explanationVi: string;
  exampleEn?: string;
}

export default function VocabQuiz({ vocabList, speakWord }: VocabQuizProps) {
  // Navigation tabs for the quiz component itself: Flashcards vs MCQ Quiz
  const [subTab, setSubTab] = useState<"flashcards" | "mcq">("flashcards");

  // FLASHCARDS STATE
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredWords, setMasteredWords] = useState<Record<string, boolean>>({});
  const [cardsOrder, setCardsOrder] = useState<number[]>([]);

  // MCQ STATE
  const [questions, setQuestions] = useState<MCQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<number, boolean>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  // Re-initialize lists when vocabList changes
  useEffect(() => {
    if (vocabList && vocabList.length > 0) {
      // Flashcards order (sequential by default, can be reshuffled)
      const order = Array.from({ length: vocabList.length }, (_, i) => i);
      setCardsOrder(order);
      setCardIndex(0);
      setIsFlipped(false);
      setMasteredWords({});

      // Generate MCQ questions
      generateQuizQuestions();
    }
  }, [vocabList]);

  // Generate 5 random multiple-choice questions
  const generateQuizQuestions = () => {
    if (!vocabList || vocabList.length < 1) {
      setQuestions([]);
      return;
    }

    const generated: MCQuestion[] = [];
    const count = Math.min(5, vocabList.length);
    
    // Shuffle copy of vocabList indices
    const indices = Array.from({ length: vocabList.length }, (_, i) => i);
    const shuffledIndices = [...indices].sort(() => Math.random() - 0.5);

    for (let k = 0; k < count; k++) {
      const vocabIdx = shuffledIndices[k];
      const target = vocabList[vocabIdx];

      // Decide type: 0 = Meaning matching, 1 = Fill in the blank (if example exists)
      const type = (target.exampleEn && Math.random() > 0.5) ? "fill-blank" : "meaning";

      // Generate options (correct + 3 distractors)
      const optionsSet = new Set<string>();
      optionsSet.add(target.word);

      // Add distractors from same list
      const possibleDistractors = vocabList.filter(v => v.word !== target.word).map(v => v.word);
      possibleDistractors.sort(() => Math.random() - 0.5);

      let distractorIdx = 0;
      while (optionsSet.size < Math.min(4, vocabList.length) && distractorIdx < possibleDistractors.length) {
        optionsSet.add(possibleDistractors[distractorIdx]);
        distractorIdx++;
      }

      // If still less than 4 options (very short list), add some common high-level academic words as fillers
      const fillers = ["persistence", "mitigate", "resilient", "aesthetic", "advocate", "innovation", "transition", "significant"];
      let fillerIdx = 0;
      while (optionsSet.size < 4 && fillerIdx < fillers.length) {
        if (fillers[fillerIdx].toLowerCase() !== target.word.toLowerCase()) {
          optionsSet.add(fillers[fillerIdx]);
        }
        fillerIdx++;
      }

      const optionsList = Array.from(optionsSet).sort(() => Math.random() - 0.5);

      if (type === "meaning") {
        generated.push({
          word: target.word,
          type: "meaning",
          questionText: `Which vocabulary item matches the definition: "${target.defEn}"?`,
          options: optionsList,
          correctAnswer: target.word,
          explanation: `"${target.word}" is defined as: ${target.defEn}`,
          explanationVi: `"${target.word}" nghĩa là: ${target.defVi}`
        });
      } else {
        // Mask word in the sentence
        const sentence = target.exampleEn;
        // Escape regex characters
        const escapedWord = target.word.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        // Match base word with potential suffix (e.g. persistent, persistence, persists)
        const regex = new RegExp(`\\b${escapedWord.slice(0, -2)}[a-zA-Z]*\\b`, "gi");
        const maskedText = sentence.replace(regex, "_______");

        generated.push({
          word: target.word,
          type: "fill-blank",
          questionText: `Complete the sentence with the correct vocabulary word:\n"${maskedText}"`,
          options: optionsList,
          correctAnswer: target.word,
          explanation: `Example: "${sentence}"`,
          explanationVi: `Ví dụ: "${target.exampleVi}"`,
          exampleEn: target.exampleEn
        });
      }
    }

    setQuestions(generated);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setQuizSubmitted({});
    setQuizFinished(false);
  };

  if (!vocabList || vocabList.length === 0) {
    return (
      <div className="py-12 text-center text-brand-muted flex flex-col items-center justify-center">
        <BookOpen className="w-12 h-12 mb-3 opacity-30 text-brand-primary" />
        <h3 className="font-bold text-sm text-brand-dark">No Vocabulary Items Available</h3>
        <p className="text-xs mt-1">Please select or analyze a text first to generate quiz questions.</p>
      </div>
    );
  }

  const currentVocabIndex = cardsOrder[cardIndex] ?? 0;
  const currentVocab = vocabList[currentVocabIndex];

  const handleNextCard = () => {
    if (cardIndex < cardsOrder.length - 1) {
      setCardIndex(cardIndex + 1);
      setIsFlipped(false);
    }
  };

  const handlePrevCard = () => {
    if (cardIndex > 0) {
      setCardIndex(cardIndex - 1);
      setIsFlipped(false);
    }
  };

  const toggleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const markMastered = (word: string, isMastered: boolean) => {
    setMasteredWords(prev => ({ ...prev, [word]: isMastered }));
    // Auto flip or advance could be cool, but let's let the user read it
  };

  const masteredCount = Object.values(masteredWords).filter(Boolean).length;
  const progressPercent = Math.round((masteredCount / vocabList.length) * 100);

  // MCQ Selection handler
  const handleSelectMCQOption = (option: string) => {
    if (quizSubmitted[currentQuestionIdx]) return;
    setSelectedAnswers(prev => ({ ...prev, [currentQuestionIdx]: option }));
  };

  // Submit current MCQ answer
  const handleSubmitMCQ = () => {
    if (!selectedAnswers[currentQuestionIdx]) return;
    setQuizSubmitted(prev => ({ ...prev, [currentQuestionIdx]: true }));
  };

  const handleNextMCQ = () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      setQuizFinished(true);
    }
  };

  // Score counter
  const getMCQCorrectCount = () => {
    let count = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        count++;
      }
    });
    return count;
  };

  return (
    <div className="flex flex-col flex-1 space-y-4">
      {/* Visual Subtabs (Flashcard Deck / Multiple-choice Recall) */}
      <div className="flex bg-brand-panel p-1.5 rounded-xl border border-brand-border shrink-0">
        <button
          onClick={() => setSubTab("flashcards")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            subTab === "flashcards"
              ? "bg-brand-primary text-brand-bg shadow-xs"
              : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/30"
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          Flashcard Study
        </button>
        <button
          onClick={() => setSubTab("mcq")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            subTab === "mcq"
              ? "bg-brand-primary text-brand-bg shadow-xs"
              : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/30"
          }`}
        >
          <Flame className="w-3.5 h-3.5 animate-pulse" />
          Recall MCQ Quiz
        </button>
      </div>

      {/* FLASHCARD SUB-TAB */}
      {subTab === "flashcards" && currentVocab && (
        <div className="flex flex-col flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-brand-muted tracking-wider uppercase">
              Study Cards: {cardIndex + 1} / {vocabList.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                Mastered: {masteredCount}
              </span>
            </div>
          </div>

          {/* Flashcard Component */}
          <div className="relative min-h-[290px] w-full perspective" style={{ perspective: "1000px" }}>
            <motion.div
              className="w-full h-full cursor-pointer relative"
              style={{ transformStyle: "preserve-3d" }}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.4 }}
              onClick={toggleFlip}
            >
              {/* FRONT OF THE CARD */}
              <div 
                className={`absolute inset-0 bg-brand-panel border border-brand-border rounded-2xl p-6 flex flex-col justify-between shadow-xs ${
                  isFlipped ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="flex items-start justify-between">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    currentVocab.level === "B1"
                      ? "bg-[#15803D15] text-[#15803D] border border-[#15803D30]"
                      : currentVocab.level === "B2"
                        ? "bg-[#A67C5215] text-[#A67C52] border border-[#A67C5230]"
                        : currentVocab.level === "C2" 
                          ? "bg-[#8B451315] text-[#8B4513] border border-[#8B451330]" 
                          : "bg-[#5A5A4015] text-[#5A5A40] border border-[#5A5A4030]"
                  }`}>
                    CEFR {currentVocab.level}
                  </span>
                  
                  {masteredWords[currentVocab.word] && (
                    <span className="text-emerald-600 text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mastered
                    </span>
                  )}
                </div>

                <div className="text-center py-6 space-y-2">
                  <h2 className="text-3xl font-black text-brand-dark tracking-tight font-display">{currentVocab.word}</h2>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-brand-muted font-mono">{currentVocab.ipa}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakWord(currentVocab.word);
                      }}
                      className="p-1.5 hover:bg-brand-border/80 text-brand-primary rounded-full transition-colors"
                      title="Pronounce word"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-center text-xs text-brand-muted border-t border-brand-border/60 pt-4 flex items-center justify-center gap-1 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                  Tap to reveal meaning
                </div>
              </div>

              {/* BACK OF THE CARD */}
              <div 
                className={`absolute inset-0 bg-brand-panel border border-brand-border rounded-2xl p-5 flex flex-col justify-between shadow-md ${
                  isFlipped ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                <div className="space-y-3.5 overflow-y-auto max-h-[220px] pr-1">
                  <div>
                    <h3 className="text-xs font-extrabold text-brand-muted uppercase tracking-wider mb-1">
                      Definition & Meaning
                    </h3>
                    <p className="text-sm font-bold text-brand-dark leading-snug">
                      {currentVocab.defEn}
                    </p>
                    <p className="text-xs text-[#2A241E] font-medium leading-relaxed bg-[#A67C5208] border-l-2 border-[#A67C5270] pl-2.5 mt-1.5 py-1">
                      {currentVocab.defVi}
                    </p>
                  </div>

                  <div className="border-t border-brand-border/60 pt-3">
                    <h3 className="text-xs font-extrabold text-brand-muted uppercase tracking-wider mb-1">
                      Usage Context
                    </h3>
                    <p className="text-xs font-semibold text-brand-dark italic leading-relaxed">
                      "{currentVocab.exampleEn}"
                    </p>
                    <p className="text-[11px] text-brand-muted mt-0.5 leading-relaxed">
                      {currentVocab.exampleVi}
                    </p>
                  </div>
                </div>

                <div className="text-center text-xs text-brand-muted border-t border-brand-border/60 pt-3.5 flex items-center justify-center gap-1 font-medium">
                  Tap to flip back
                </div>
              </div>
            </motion.div>
          </div>

          {/* Mastered toggle & navigation tools */}
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => markMastered(currentVocab.word, false)}
                className={`flex-1 py-2 px-3 border rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  masteredWords[currentVocab.word] === false
                    ? "bg-red-50 border-red-300 text-red-700 font-extrabold"
                    : "bg-brand-bg hover:bg-brand-panel border-brand-border text-brand-dark"
                }`}
              >
                <X className="w-3.5 h-3.5" />
                Still Studying
              </button>
              <button
                onClick={() => markMastered(currentVocab.word, true)}
                className={`flex-1 py-2 px-3 border rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  masteredWords[currentVocab.word] === true
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-extrabold shadow-2xs"
                    : "bg-brand-bg hover:bg-brand-panel border-brand-border text-brand-dark"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                Knew It! (Got It)
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-brand-border/50 pt-2 shrink-0">
              <button
                onClick={handlePrevCard}
                disabled={cardIndex === 0}
                className="flex items-center gap-1 py-1.5 px-3 text-xs font-bold text-brand-dark disabled:opacity-30 disabled:cursor-not-allowed transition hover:bg-brand-panel rounded-lg"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev Card
              </button>

              <button
                onClick={handleNextCard}
                disabled={cardIndex === vocabList.length - 1}
                className="flex items-center gap-1 py-1.5 px-3 text-xs font-bold text-brand-dark disabled:opacity-30 disabled:cursor-not-allowed transition hover:bg-brand-panel rounded-lg"
              >
                Next Card
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Deck Progress Bar */}
            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-brand-muted uppercase">
                <span>Overall Deck Mastery</span>
                <span>{progressPercent}% Completed</span>
              </div>
              <div className="w-full bg-brand-panel h-1.5 rounded-full overflow-hidden border border-brand-border/60">
                <div 
                  className="bg-brand-primary h-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RECALL MCQ QUIZ SUB-TAB */}
      {subTab === "mcq" && (
        <div className="flex flex-col flex-1 space-y-4">
          {questions.length === 0 ? (
            <div className="py-12 text-center text-brand-muted flex flex-col items-center justify-center">
              <HelpCircle className="w-12 h-12 mb-2 opacity-30 text-brand-primary" />
              <p className="text-sm font-semibold">Not enough words to formulate a recall quiz.</p>
              <p className="text-xs">Add more vocabulary items or select default passage first.</p>
            </div>
          ) : quizFinished ? (
            /* SCORE REVEAL PAGE */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6 px-4 space-y-4 flex flex-col items-center justify-center bg-brand-panel border border-brand-border rounded-2xl shadow-xs"
            >
              <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary shrink-0 animate-bounce">
                <Trophy className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-brand-dark tracking-tight">Quiz Complete!</h3>
                <p className="text-xs text-brand-muted font-medium">B1-B2 Active Recall & Vocabulary Retentiveness Result</p>
              </div>

              <div className="bg-brand-bg border border-brand-border px-8 py-4 rounded-2xl">
                <p className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">Your Recall Score</p>
                <p className="text-4xl font-black text-brand-primary mt-1 font-display">
                  {getMCQCorrectCount()} <span className="text-xl text-brand-muted font-normal">/ {questions.length}</span>
                </p>
              </div>

              <p className="text-xs text-brand-text max-w-sm px-2 leading-relaxed font-medium">
                {getMCQCorrectCount() === questions.length 
                  ? "Perfect recall! You have exceptional mastery of these advanced CEFR context items."
                  : getMCQCorrectCount() >= Math.ceil(questions.length / 2)
                    ? "Great job! Your vocabulary retention is strong. Review studying flashcards to perfect it."
                    : "Good effort! Practice active recall more with the Study deck to consolidate your memories."
                }
              </p>

              <button
                onClick={generateQuizQuestions}
                className="flex items-center gap-1.5 bg-brand-primary hover:opacity-90 text-brand-bg px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake and Reshuffle Quiz
              </button>
            </motion.div>
          ) : (
            /* CURRENT ACTIVE QUESTION */
            <div className="flex flex-col flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-brand-muted tracking-wider uppercase">
                  Question {currentQuestionIdx + 1} of {questions.length}
                </span>
                <span className="text-[10px] bg-brand-border text-brand-dark font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  {questions[currentQuestionIdx].type === "meaning" ? "Match Word" : "Context Recall"}
                </span>
              </div>

              {/* Question card */}
              <div className="bg-brand-panel border border-brand-border p-4 rounded-xl shadow-2xs">
                <p className="text-sm font-bold text-brand-dark leading-relaxed whitespace-pre-line font-sans">
                  {questions[currentQuestionIdx].questionText}
                </p>
              </div>

              {/* Options lists */}
              <div className="space-y-2">
                {questions[currentQuestionIdx].options.map((option) => {
                  const isSelected = selectedAnswers[currentQuestionIdx] === option;
                  const isSubmitted = quizSubmitted[currentQuestionIdx];
                  const isCorrect = option === questions[currentQuestionIdx].correctAnswer;
                  
                  let btnStyle = "border-brand-border bg-brand-panel text-brand-dark hover:border-brand-primary/40";
                  if (isSelected && !isSubmitted) {
                    btnStyle = "border-brand-primary bg-brand-primary/5 text-brand-dark ring-2 ring-brand-primary/20";
                  } else if (isSubmitted) {
                    if (isCorrect) {
                      btnStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-800 font-extrabold";
                    } else if (isSelected && !isCorrect) {
                      btnStyle = "border-red-400 bg-red-500/10 text-red-700 font-extrabold";
                    } else {
                      btnStyle = "border-brand-border bg-brand-panel text-brand-muted opacity-60";
                    }
                  }

                  return (
                    <button
                      key={option}
                      disabled={isSubmitted}
                      onClick={() => handleSelectMCQOption(option)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition flex items-center justify-between gap-2 leading-snug ${btnStyle}`}
                    >
                      <span className="flex-1 truncate">{option}</span>
                      
                      {isSubmitted && isCorrect && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {isSubmitted && isSelected && !isCorrect && <X className="w-4 h-4 text-red-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation section */}
              {quizSubmitted[currentQuestionIdx] && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 bg-brand-bg border border-dashed border-brand-border rounded-xl space-y-1.5"
                >
                  <p className="text-[11px] font-bold text-brand-muted uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                    Explanation (Giải thích)
                  </p>
                  <p className="text-xs font-medium text-brand-dark leading-relaxed">
                    {questions[currentQuestionIdx].explanation}
                  </p>
                  <p className="text-xs text-brand-muted italic leading-relaxed border-t border-brand-border/40 pt-1 mt-1">
                    {questions[currentQuestionIdx].explanationVi}
                  </p>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end pt-1">
                {!quizSubmitted[currentQuestionIdx] ? (
                  <button
                    onClick={handleSubmitMCQ}
                    disabled={!selectedAnswers[currentQuestionIdx]}
                    className="flex items-center gap-1 bg-brand-primary hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-brand-bg font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    onClick={handleNextMCQ}
                    className="flex items-center gap-1.5 bg-brand-primary hover:opacity-90 text-brand-bg font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-xs"
                  >
                    {currentQuestionIdx === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
