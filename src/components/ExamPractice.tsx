import React, { useState } from "react";
import { 
  GraduationCap, Check, X, RotateCcw, HelpCircle, Trophy, 
  BookOpen, ChevronRight, Sparkles, CheckCircle2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { QuestionItem } from "../types";

interface ExamPracticeProps {
  ieltsQuestions?: QuestionItem[];
  vstepToeflQuestions?: QuestionItem[];
  geQuestions?: QuestionItem[];
}

export default function ExamPractice({ ieltsQuestions = [], vstepToeflQuestions = [], geQuestions = [] }: ExamPracticeProps) {
  const [activeSet, setActiveSet] = useState<"ielts" | "vstep" | "ge">("ielts");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [textInputVal, setTextInputVal] = useState("");

  const currentQuestions = activeSet === "ielts" 
    ? ieltsQuestions 
    : activeSet === "vstep" 
      ? vstepToeflQuestions 
      : geQuestions;
  const currentQuestion = currentQuestions[activeQuestionIdx];

  const handleSelectOption = (questionId: string, option: string) => {
    if (submitted[questionId]) return; // Cannot change answer after submission
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleSubmitAnswer = (questionId: string) => {
    if (!answers[questionId] && !textInputVal.trim()) return;
    
    // For text completion, save the input value
    if (currentQuestion.type === "text-completion") {
      setAnswers(prev => ({ ...prev, [questionId]: textInputVal.trim() }));
    }

    setSubmitted(prev => ({ ...prev, [questionId]: true }));
  };

  const handleResetSet = () => {
    setAnswers({});
    setSubmitted({});
    setActiveQuestionIdx(0);
    setTextInputVal("");
  };

  const handleSetChange = (set: "ielts" | "vstep" | "ge") => {
    setActiveSet(set);
    setAnswers({});
    setSubmitted({});
    setActiveQuestionIdx(0);
    setTextInputVal("");
  };

  // Helper to determine score
  const getScore = () => {
    let score = 0;
    currentQuestions.forEach(q => {
      const ans = answers[q.id];
      if (ans && submitted[q.id]) {
        if (q.type === "text-completion") {
          if (ans.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()) {
            score++;
          }
        } else {
          if (ans === q.correctAnswer) {
            score++;
          }
        }
      }
    });
    return score;
  };

  const totalQuestions = currentQuestions.length;
  const totalAnswered = currentQuestions.filter(q => submitted[q.id]).length;
  const score = getScore();

  return (
    <div className="flex flex-col flex-1 space-y-4">
      {/* Set Selector Toggle */}
      <div className="flex bg-brand-panel p-1.5 rounded-xl border border-brand-border shrink-0">
        <button
          onClick={() => handleSetChange("ielts")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeSet === "ielts"
              ? "bg-brand-primary text-brand-bg shadow-xs"
              : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/30"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          IELTS Academic Set
        </button>
        <button
          onClick={() => handleSetChange("vstep")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeSet === "vstep"
              ? "bg-brand-primary text-brand-bg shadow-xs"
              : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/30"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          VSTEP / TOEFL Set
        </button>
        <button
          onClick={() => handleSetChange("ge")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            activeSet === "ge"
              ? "bg-brand-primary text-brand-bg shadow-xs"
              : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/30"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          GE Set
        </button>
      </div>

      {totalQuestions === 0 ? (
        <div className="py-12 text-center text-brand-muted bg-brand-panel rounded-2xl border border-brand-border p-5 flex-1 flex flex-col items-center justify-center">
          <HelpCircle className="w-12 h-12 mb-2 opacity-30 text-brand-primary" />
          <p className="text-sm font-semibold text-brand-dark">No practice questions available.</p>
          <p className="text-xs mt-1">Please try analyzing the passage again or make sure your text contains enough material.</p>
        </div>
      ) : (
        <div className="flex flex-col flex-1 gap-4">
          
          {/* Progress Header */}
          <div className="flex items-center justify-between text-xs bg-brand-panel p-3 rounded-xl border border-brand-border shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-brand-dark">
                Progress: {totalAnswered} / {totalQuestions} completed
              </span>
            </div>
            {totalAnswered > 0 && (
              <span className="font-mono bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-md font-bold">
                Score: {score} / {totalQuestions}
              </span>
            )}
            <button
              onClick={handleResetSet}
              className="flex items-center gap-1 hover:text-brand-dark transition text-brand-muted font-bold text-xs"
              title="Reset practice"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Question Navigator Dots */}
          <div className="flex items-center gap-1.5 justify-center shrink-0">
            {currentQuestions.map((q, idx) => {
              const isCurrent = idx === activeQuestionIdx;
              const isDone = submitted[q.id];
              let dotBg = "bg-brand-border";
              if (isCurrent) dotBg = "bg-brand-primary ring-2 ring-brand-primary/30";
              else if (isDone) {
                // check if correct or wrong
                const ans = answers[q.id];
                const isCorrect = q.type === "text-completion" 
                  ? ans?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()
                  : ans === q.correctAnswer;
                dotBg = isCorrect ? "bg-emerald-500" : "bg-red-500";
              }

              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setActiveQuestionIdx(idx);
                    if (q.type === "text-completion") {
                      setTextInputVal(answers[q.id] || "");
                    }
                  }}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition flex items-center justify-center ${dotBg} ${
                    isCurrent || isDone ? "text-white" : "text-brand-muted hover:bg-brand-border/60"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Active Question Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeSet}_${activeQuestionIdx}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="bg-brand-panel border border-brand-border rounded-2xl p-5 flex-1 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Instruction Header */}
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider bg-brand-primary/10 text-brand-primary px-2.5 py-0.5 rounded-full border border-brand-primary/15">
                  Question {activeQuestionIdx + 1} • {currentQuestion.type === "multiple-choice" ? "Multiple Choice" : currentQuestion.type === "true-false-notgiven" ? "True / False" : "Sentence Completion"}
                </span>

                <p className="text-xs text-brand-muted font-bold leading-relaxed">
                  {currentQuestion.instruction}
                </p>

                {/* Question Prompt */}
                <h4 className="text-sm font-semibold text-brand-dark font-display leading-snug">
                  {currentQuestion.questionText}
                </h4>

                {/* Answers / Input Grid */}
                <div className="space-y-2 mt-4">
                  {currentQuestion.type === "text-completion" ? (
                    // TEXT COMPLETION INPUT
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Type exact words from the passage..."
                        value={textInputVal}
                        onChange={(e) => setTextInputVal(e.target.value)}
                        disabled={submitted[currentQuestion.id]}
                        className="w-full px-4 py-2.5 rounded-xl border border-brand-border bg-brand-bg text-brand-dark focus:outline-hidden focus:ring-2 focus:ring-brand-primary/20 text-sm disabled:opacity-75 disabled:cursor-not-allowed"
                      />
                      {!submitted[currentQuestion.id] && (
                        <button
                          onClick={() => handleSubmitAnswer(currentQuestion.id)}
                          disabled={!textInputVal.trim()}
                          className="w-full py-2.5 bg-brand-primary text-brand-bg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                        >
                          Check Answer
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    // OPTION BUTTONS (MULTIPLE CHOICE & TRUE/FALSE/NOT GIVEN)
                    currentQuestion.options?.map((opt, oIdx) => {
                      const isSelected = answers[currentQuestion.id] === opt;
                      const isDone = submitted[currentQuestion.id];
                      const isCorrectAnswer = opt === currentQuestion.correctAnswer;
                      
                      let btnStyle = "bg-brand-bg border-brand-border hover:border-brand-primary/50 text-brand-dark";
                      if (isSelected && !isDone) {
                        btnStyle = "bg-brand-primary/5 border-brand-primary text-brand-primary font-bold";
                      } else if (isDone) {
                        if (isCorrectAnswer) {
                          btnStyle = "bg-emerald-50 border-emerald-500 text-emerald-800 font-bold ring-1 ring-emerald-500/20";
                        } else if (isSelected) {
                          btnStyle = "bg-red-50 border-red-500 text-red-800 font-bold ring-1 ring-red-500/20";
                        } else {
                          btnStyle = "bg-brand-bg/50 border-brand-border text-brand-muted opacity-60";
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleSelectOption(currentQuestion.id, opt)}
                          disabled={isDone}
                          className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all flex items-start gap-2.5 ${btnStyle}`}
                        >
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                            isSelected ? "border-brand-primary" : "border-brand-muted/40"
                          }`}>
                            {isDone && isCorrectAnswer && <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />}
                            {isDone && isSelected && !isCorrectAnswer && <div className="w-2.5 h-2.5 rounded-full bg-red-500" />}
                            {!isDone && isSelected && <div className="w-2.5 h-2.5 rounded-full bg-brand-primary" />}
                          </div>
                          <span className="leading-relaxed">{opt}</span>
                        </button>
                      );
                    })
                  )}

                  {/* Submit Trigger for Options */}
                  {currentQuestion.type !== "text-completion" && !submitted[currentQuestion.id] && (
                    <button
                      onClick={() => handleSubmitAnswer(currentQuestion.id)}
                      disabled={!answers[currentQuestion.id]}
                      className="w-full mt-3 py-2.5 bg-brand-primary text-brand-bg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      Check Answer
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Feedback and Explanations Card */}
              <AnimatePresence>
                {submitted[currentQuestion.id] && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="overflow-hidden bg-brand-bg rounded-xl border border-brand-border p-4 mt-2 space-y-3 shrink-0"
                  >
                    <div className="flex items-center gap-2">
                      {((currentQuestion.type === "text-completion" && answers[currentQuestion.id]?.toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim()) ||
                        (currentQuestion.type !== "text-completion" && answers[currentQuestion.id] === currentQuestion.correctAnswer)) ? (
                        <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-xs">
                          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                          Correct Answer!
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-red-600 font-bold text-xs">
                          <X className="w-4.5 h-4.5 text-red-500 shrink-0" />
                          Incorrect
                        </div>
                      )}
                    </div>

                    <div className="text-xs text-brand-dark leading-relaxed font-semibold">
                      Correct Answer: <span className="text-emerald-700 underline">{currentQuestion.correctAnswer}</span>
                    </div>

                    {/* Explanations Stack */}
                    <div className="text-xs leading-relaxed border-t border-dashed border-brand-border pt-2.5 space-y-2">
                      <div className="space-y-1">
                        <span className="font-mono font-bold text-[10px] text-brand-primary uppercase tracking-wider">English Explanation:</span>
                        <p className="text-brand-muted">{currentQuestion.explanation}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="font-mono font-bold text-[10px] text-brand-accent uppercase tracking-wider">Giải thích Tiếng Việt:</span>
                        <p className="text-brand-muted italic">{currentQuestion.explanationVi}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Next Question Navigation Controls */}
              {submitted[currentQuestion.id] && activeQuestionIdx < totalQuestions - 1 && (
                <button
                  onClick={() => {
                    const nextIdx = activeQuestionIdx + 1;
                    setActiveQuestionIdx(nextIdx);
                    if (currentQuestions[nextIdx].type === "text-completion") {
                      setTextInputVal(answers[currentQuestions[nextIdx].id] || "");
                    }
                  }}
                  className="w-full mt-3 py-2.5 bg-brand-dark hover:opacity-90 text-brand-bg rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  Next Question
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}

              {/* End of Set Celebratory Summary */}
              {totalAnswered === totalQuestions && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-brand-primary/5 rounded-xl border border-dashed border-brand-primary/30 flex flex-col items-center justify-center text-center space-y-2 mt-4"
                >
                  <Trophy className="w-8 h-8 text-yellow-500 animate-bounce" />
                  <h5 className="font-bold text-brand-dark text-xs sm:text-sm">Congratulations! Set completed!</h5>
                  <p className="text-xs text-brand-muted">
                    You scored <strong className="text-brand-primary">{score}</strong> out of {totalQuestions} correct questions.
                  </p>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

        </div>
      )}
    </div>
  );
}
