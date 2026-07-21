import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, Square, Volume2, Globe, Languages, BookOpen, 
  HelpCircle, Edit3, RotateCcw, Search, ChevronRight, CheckCircle2, 
  BookMarked, Sparkles, MessageSquare, AlertTriangle, Upload, 
  FileText, Sliders, Info, Eye, ArrowRight, GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { defaultPassage, defaultAnalysis } from "./defaultData";
import { VocabItem, KeySentenceItem, AnalysisResponse } from "./types";
import ExamPractice from "./components/ExamPractice";
import VocabQuiz from "./components/VocabQuiz";

function getSentenceRanges(text: string): { start: number; end: number; text: string }[] {
  const ranges: { start: number; end: number; text: string }[] = [];
  // Split by sentence terminators (. ! ?) but keep the punctuation and following spaces
  const regex = /[^.!?]+(?:[.!?]+["'”’)]*\s*|$)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    ranges.push({
      start: match.index,
      end: match.index + match[0].length,
      text: match[0]
    });
  }
  return ranges;
}

function getPassageImage(title: string): string {
  const t = title.toLowerCase().trim();
  if (t.includes("human") || t.includes("animal") || t.includes("zoo") || t.includes("monkey") || t.includes("giraffe") || t.includes("zebra")) {
    return "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&h=675&q=80";
  }
  if (t.includes("tech") || t.includes("computer") || t.includes("ai") || t.includes("science") || t.includes("code") || t.includes("program")) {
    return "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&h=675&q=80";
  }
  if (t.includes("business") || t.includes("market") || t.includes("money") || t.includes("finance") || t.includes("job") || t.includes("work")) {
    return "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=675&q=80";
  }
  if (t.includes("travel") || t.includes("world") || t.includes("city") || t.includes("nature") || t.includes("forest") || t.includes("mountain")) {
    return "https://images.unsplash.com/photo-1488085061387-422e29b40080?auto=format&fit=crop&w=1200&h=675&q=80";
  }
  // Default: elegant academic study/books setting
  return "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&h=675&q=80";
}

export default function App() {
  // Detect if the app is published (shared preview URL or external production)
  const isPublished = typeof window !== "undefined" && (
    window.location.hostname.includes("ais-pre-") || 
    (!window.location.hostname.includes("localhost") && 
     !window.location.hostname.includes("127.0.0.1") && 
     !window.location.hostname.includes("ais-dev-"))
  );

  // Detect if the viewport is on a phone / mobile layout
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Core text and analysis state
  const [passage, setPassage] = useState<string>(defaultPassage);
  const [analysis, setAnalysis] = useState<AnalysisResponse>(defaultAnalysis);
  
  // Custom text input states
  const [isEditing, setIsEditing] = useState(false);
  const [customText, setCustomText] = useState(defaultPassage);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  // Drag and drop states
  const [isDragging, setIsDragging] = useState(false);

  // Vocabulary list search & filters
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<"All" | "B1" | "B2">("All");
  
  // Highlighted / Active selections
  const [selectedVocab, setSelectedVocab] = useState<VocabItem | null>(defaultAnalysis.vocab[0] || null);
  const [selectedKeySentence, setSelectedKeySentence] = useState<KeySentenceItem | null>(null);
  const [flashingWord, setFlashingWord] = useState<string | null>(null);

  // Tab Selection
  const [activeTab, setActiveTab] = useState<"vocab" | "paraphrase" | "practice" | "quiz">("vocab");

  // Zen Reader States
  const [isZenMode, setIsZenMode] = useState(false);
  const [zenTheme, setZenTheme] = useState<"cream" | "sepia" | "charcoal" | "white">("cream");
  const [zenFontSize, setZenFontSize] = useState<"sm" | "base" | "lg" | "xl" | "2xl">("lg");
  const [zenFontFamily, setZenFontFamily] = useState<"serif" | "sans" | "mono">("serif");
  const [zenLineHeight, setZenLineHeight] = useState<"snug" | "relaxed" | "loose">("relaxed");
  const [zenShowHighlights, setZenShowHighlights] = useState(true);
  const [zenAmbientSound, setZenAmbientSound] = useState<"none" | "rain" | "waves" | "bowl">("none");

  // Web Audio Context for Zen Ambient Sound
  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundNodeRef = useRef<AudioNode | null>(null);

  const startAmbientSound = (type: "none" | "rain" | "waves" | "bowl") => {
    // Stop existing sounds
    if (soundNodeRef.current) {
      try {
        (soundNodeRef.current as any).stop();
      } catch (e) {}
      soundNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        if (audioCtxRef.current.state !== "closed") {
          audioCtxRef.current.close().catch(() => {});
        }
      } catch (e) {}
      audioCtxRef.current = null;
    }

    if (type === "none") return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      if (type === "rain") {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5;
        }
        
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1000, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.12, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        whiteNoise.start();
        soundNodeRef.current = whiteNoise;
      } 
      else if (type === "waves") {
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(350, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.01, ctx.currentTime);

        const modulator = ctx.createOscillator();
        modulator.frequency.value = 0.15;
        const modGain = ctx.createGain();
        modGain.gain.value = 0.08;

        modulator.connect(modGain);
        modGain.connect(gain.gain);
        
        noiseSource.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        modulator.start();
        noiseSource.start();
        soundNodeRef.current = noiseSource;
      } 
      else if (type === "bowl") {
        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
        gainNode.connect(ctx.destination);

        const freqs = [144, 288, 432, 576, 864];
        const oscs: OscillatorNode[] = [];
        
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          
          const oscGain = ctx.createGain();
          const baseGain = idx === 0 ? 0.4 : (0.2 / idx);
          oscGain.gain.setValueAtTime(baseGain, ctx.currentTime);

          const lfo = ctx.createOscillator();
          lfo.frequency.value = 1 + idx * 0.5;
          const lfoGain = ctx.createGain();
          lfoGain.gain.value = baseGain * 0.25;

          lfo.connect(lfoGain);
          lfoGain.connect(oscGain.gain);

          osc.connect(oscGain);
          oscGain.connect(gainNode);

          lfo.start();
          osc.start();
          oscs.push(osc);
        });

        soundNodeRef.current = {
          stop: () => {
            oscs.forEach(o => {
              try { o.stop(); } catch(e) {}
            });
          }
        } as any;
      }
    } catch (e) {
      console.warn("Web Audio API blocked or not supported", e);
    }
  };

  useEffect(() => {
    if (isZenMode) {
      startAmbientSound(zenAmbientSound);
    } else {
      startAmbientSound("none");
    }
    return () => {
      if (soundNodeRef.current) {
        try { (soundNodeRef.current as any).stop(); } catch(e) {}
      }
      if (audioCtxRef.current) {
        try {
          if (audioCtxRef.current.state !== "closed") {
            audioCtxRef.current.close().catch(() => {});
          }
        } catch (e) {}
        audioCtxRef.current = null;
      }
    };
  }, [zenAmbientSound, isZenMode]);

  // Speech Synthesis (TTS) State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<number | null>(null);
  const [spokenCharIndex, setSpokenCharIndex] = useState<number | null>(null);
  const playbackRate = 1.0;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");

  // Refs for scroll locking
  const textContainerRef = useRef<HTMLDivElement>(null);
  const speechSessionIdRef = useRef<number>(0);
  const receivedOnBoundaryRef = useRef<boolean>(false);
  const speechStartTimestampRef = useRef<number>(0);
  const speechElapsedOnPauseRef = useRef<number>(0);
  const speechIntervalRef = useRef<any>(null);
  const fallbackSpeedScaleRef = useRef<number>(1.0);

  useEffect(() => {
    return () => {
      if (speechIntervalRef.current) {
        clearInterval(speechIntervalRef.current);
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  const paragraphs = passage.split(/\n\s*\n/).filter(p => p.trim().length > 0);

  // List of loading messages to cycle through during analysis
  const loadingSteps = [
    "Analyzing sentence structures...",
    "Scanning for CEFR B1/B2 vocabulary items...",
    "Retrieving English & Vietnamese definitions...",
    "Consulting IPA phonetic representations...",
    "Choosing key grammatical anchors and paraphrases...",
    "Assembling learning portfolio..."
  ];

  // Cycle loading messages when loading
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoadingAnalysis) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingSteps.length);
      }, 2200);
    }
    return () => clearInterval(interval);
  }, [isLoadingAnalysis]);

  // Helper to identify the 4 required accents
  const getAccentLabel = (lang: string) => {
    const l = lang.toLowerCase();
    if (l.includes("us")) return "US";
    if (l.includes("gb")) return "British";
    if (l.includes("ca")) return "Canadian";
    if (l.includes("au")) return "Australian";
    return "";
  };

  // Load voices for Speech Synthesis
  useEffect(() => {
    const loadVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      // Filter strictly for British, US, Canadian and Australian accents
      let englishVoices = allVoices.filter(v => {
        const lang = v.lang.toLowerCase();
        return lang.includes("en-us") || lang.includes("en_us") ||
               lang.includes("en-gb") || lang.includes("en_gb") ||
               lang.includes("en-ca") || lang.includes("en_ca") ||
               lang.includes("en-au") || lang.includes("en_au");
      });
      // Fallback if none of the 4 specific accents are found
      if (englishVoices.length === 0) {
        englishVoices = allVoices.filter(v => v.lang.toLowerCase().startsWith("en"));
      }
      setVoices(englishVoices);
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  // Select a default voice once English voices are loaded
  useEffect(() => {
    if (voices.length > 0 && !selectedVoiceName) {
      const preferred = voices.find(v => 
        v.name.includes("Google") || 
        v.name.includes("Natural") || 
        v.name.includes("Zira") || 
        v.name.includes("Samantha")
      );
      setSelectedVoiceName(preferred ? preferred.name : voices[0].name);
    }
  }, [voices, selectedVoiceName]);

  // Handle Play / Resume
  const handlePlay = () => {
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      speechStartTimestampRef.current = Date.now();
      
      // Resume the interval if it was stopped and we have an active paragraph
      if (!speechIntervalRef.current && activeParagraphIndex !== null) {
        const text = paragraphs[activeParagraphIndex];
        const sentences = getSentenceRanges(text);
        const rate = playbackRate || 1.0;
        const baseWordDuration = 330 / rate;
        const wordDuration = baseWordDuration * fallbackSpeedScaleRef.current;
        const sentencePause = 350 * fallbackSpeedScaleRef.current;

        let currentOffsetMs = 0;
        const sentenceOffsets = sentences.map(s => {
          const wordCount = s.text.trim().split(/\s+/).filter(Boolean).length || 1;
          const duration = (wordCount * wordDuration) + sentencePause;
          const startMs = currentOffsetMs;
          currentOffsetMs += duration;
          return {
            startChar: s.start,
            endChar: s.end,
            startMs,
            endMs: currentOffsetMs
          };
        });

        const currentSessionId = speechSessionIdRef.current;
        speechIntervalRef.current = setInterval(() => {
          if (currentSessionId !== speechSessionIdRef.current) {
            if (speechIntervalRef.current) {
              clearInterval(speechIntervalRef.current);
              speechIntervalRef.current = null;
            }
            return;
          }

          if (receivedOnBoundaryRef.current) return;

          const now = Date.now();
          const elapsed = speechElapsedOnPauseRef.current + (window.speechSynthesis.paused ? 0 : (now - speechStartTimestampRef.current));

          const activeSentence = sentenceOffsets.find(s => elapsed >= s.startMs && elapsed < s.endMs);
          if (activeSentence) {
            setSpokenCharIndex(activeSentence.startChar);
          } else if (elapsed >= currentOffsetMs) {
            if (sentences.length > 0) {
              setSpokenCharIndex(sentences[sentences.length - 1].start);
            }
          }
        }, 100);
      }
      return;
    }

    // Start reading from paragraph 0 or active paragraph index
    const startIndex = activeParagraphIndex !== null ? activeParagraphIndex : 0;
    speakFromIndex(startIndex);
  };

  const speakFromIndex = (index: number, overrideRate?: number, overrideVoiceName?: string) => {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.cancel();
    speechSessionIdRef.current += 1;
    const currentSessionId = speechSessionIdRef.current;

    let currentIdx = index;

    const speakNext = () => {
      if (currentSessionId !== speechSessionIdRef.current) return;

      if (currentIdx >= paragraphs.length) {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveParagraphIndex(null);
        setSpokenCharIndex(null);
        if (speechIntervalRef.current) {
          clearInterval(speechIntervalRef.current);
          speechIntervalRef.current = null;
        }
        return;
      }

      setActiveParagraphIndex(currentIdx);
      setSpokenCharIndex(null);
      const text = paragraphs[currentIdx];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = overrideRate !== undefined ? overrideRate : playbackRate;

      const voiceName = overrideVoiceName !== undefined ? overrideVoiceName : selectedVoiceName;
      if (voiceName) {
        const voice = voices.find(v => v.name === voiceName);
        if (voice) utterance.voice = voice;
      }

      // Pre-calculate fallback sentence offsets
      const sentences = getSentenceRanges(text);
      const rate = utterance.rate || 1.0;
      const baseWordDuration = 330 / rate;
      const wordDuration = baseWordDuration * fallbackSpeedScaleRef.current;
      const sentencePause = 350 * fallbackSpeedScaleRef.current;

      let currentOffsetMs = 0;
      const sentenceOffsets = sentences.map(s => {
        const wordCount = s.text.trim().split(/\s+/).filter(Boolean).length || 1;
        const duration = (wordCount * wordDuration) + sentencePause; // pause at the end of each sentence
        const startMs = currentOffsetMs;
        currentOffsetMs += duration;
        return {
          startChar: s.start,
          endChar: s.end,
          startMs,
          endMs: currentOffsetMs
        };
      });

      receivedOnBoundaryRef.current = false;
      speechStartTimestampRef.current = 0;
      speechElapsedOnPauseRef.current = 0;
      if (speechIntervalRef.current) {
        clearInterval(speechIntervalRef.current);
        speechIntervalRef.current = null;
      }

      let utteranceStartedAt = 0;
      utterance.onstart = () => {
        if (currentSessionId !== speechSessionIdRef.current) return;
        utteranceStartedAt = Date.now();
        speechStartTimestampRef.current = utteranceStartedAt;
        speechElapsedOnPauseRef.current = 0;

        // Start fallback interval
        speechIntervalRef.current = setInterval(() => {
          if (currentSessionId !== speechSessionIdRef.current) {
            if (speechIntervalRef.current) {
              clearInterval(speechIntervalRef.current);
              speechIntervalRef.current = null;
            }
            return;
          }

          if (receivedOnBoundaryRef.current) {
            return;
          }

          const now = Date.now();
          const elapsed = speechElapsedOnPauseRef.current + (window.speechSynthesis.paused ? 0 : (now - speechStartTimestampRef.current));

          const activeSentence = sentenceOffsets.find(s => elapsed >= s.startMs && elapsed < s.endMs);
          if (activeSentence) {
            setSpokenCharIndex(activeSentence.startChar);
          } else if (elapsed >= currentOffsetMs) {
            if (sentences.length > 0) {
              setSpokenCharIndex(sentences[sentences.length - 1].start);
            }
          }
        }, 100);
      };

      utterance.onboundary = (e) => {
        if (currentSessionId !== speechSessionIdRef.current) return;
        if (e.name === "word" || e.name === "sentence") {
          receivedOnBoundaryRef.current = true;
          setSpokenCharIndex(e.charIndex);
        }
      };

      utterance.onend = () => {
        if (currentSessionId !== speechSessionIdRef.current) return;
        setSpokenCharIndex(null);
        if (speechIntervalRef.current) {
          clearInterval(speechIntervalRef.current);
          speechIntervalRef.current = null;
        }

        // Calibrate speaking speed scale based on actual duration of the current spoken paragraph
        if (!receivedOnBoundaryRef.current && utteranceStartedAt > 0) {
          const actualDuration = Date.now() - utteranceStartedAt;
          if (actualDuration > 500 && currentOffsetMs > 500) {
            const calculatedScale = actualDuration / currentOffsetMs;
            const newScale = Math.max(0.5, Math.min(2.0, calculatedScale));
            fallbackSpeedScaleRef.current = (fallbackSpeedScaleRef.current * 0.4) + (newScale * 0.6);
          }
        }

        currentIdx++;
        speakNext();
      };

      utterance.onerror = (e) => {
        if (currentSessionId !== speechSessionIdRef.current) return;
        const errType = e.error as string;
        if (errType === "interrupted" || errType === "canceled" || errType === "removed") {
          return;
        }
        console.error("SpeechSynthesis error:", e);
        setIsPlaying(false);
        setIsPaused(false);
        setActiveParagraphIndex(null);
        setSpokenCharIndex(null);
        if (speechIntervalRef.current) {
          clearInterval(speechIntervalRef.current);
          speechIntervalRef.current = null;
        }
      };

      window.speechSynthesis.speak(utterance);
    };

    setIsPlaying(true);
    setIsPaused(false);
    
    // Add a small 100ms timeout to allow cancel() to fully finish in the browser before starting
    setTimeout(() => {
      if (currentSessionId !== speechSessionIdRef.current) return;
      speakNext();
    }, 100);
  };

  const handleVoiceChange = (newVoiceName: string) => {
    setSelectedVoiceName(newVoiceName);
    if (isPlaying || isPaused) {
      const currentIdx = activeParagraphIndex !== null ? activeParagraphIndex : 0;
      speakFromIndex(currentIdx, playbackRate, newVoiceName);
    }
  };

  // Handle Pause
  const handlePause = () => {
    window.speechSynthesis.pause();
    setIsPaused(true);
    if (speechIntervalRef.current) {
      clearInterval(speechIntervalRef.current);
      speechIntervalRef.current = null;
    }
    speechElapsedOnPauseRef.current += Date.now() - speechStartTimestampRef.current;
  };

  // Handle Stop
  const handleStop = () => {
    speechSessionIdRef.current += 1; // Invalidate any active session callbacks
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveParagraphIndex(null);
    setSpokenCharIndex(null);
    if (speechIntervalRef.current) {
      clearInterval(speechIntervalRef.current);
      speechIntervalRef.current = null;
    }
    receivedOnBoundaryRef.current = false;
    speechStartTimestampRef.current = 0;
    speechElapsedOnPauseRef.current = 0;
  };

  // Pronounce a single vocabulary word
  const speakWord = (word: string) => {
    speechSessionIdRef.current += 1; // Invalidate current reading session
    const currentSessionId = speechSessionIdRef.current;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.cancel();

    setTimeout(() => {
      if (currentSessionId !== speechSessionIdRef.current) return;
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.rate = 0.85; // slightly slower for clarity
      if (selectedVoiceName) {
        const voice = voices.find(v => v.name === selectedVoiceName);
        if (voice) utterance.voice = voice;
      }
      window.speechSynthesis.speak(utterance);
    }, 100);
  };

  // Handle File Upload or Drag & Drop
  const processTextFile = (file: File) => {
    if (!file.type.startsWith("text/") && !file.name.endsWith(".txt")) {
      alert("Please upload a valid plain text (.txt) file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        setCustomText(text);
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processTextFile(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processTextFile(files[0]);
    }
  };

  // Run Custom Passage Analysis using Express Backend
  const analyzeCustomPassage = async () => {
    if (!customText.trim()) return;
    setIsLoadingAnalysis(true);
    setAnalysisError(null);
    handleStop(); // Stop any active reading

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: customText })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to analyze passage.");
      }

      const result: AnalysisResponse = await response.json();
      setPassage(customText);
      setAnalysis(result);
      setIsEditing(false);
      
      // Auto-select first vocabulary word of the new analysis if available
      if (result.vocab.length > 0) {
        setSelectedVocab(result.vocab[0]);
      } else {
        setSelectedVocab(null);
      }
      setSelectedKeySentence(null);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "An unexpected error occurred during text analysis.");
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  // Reset to original Humans passage
  const handleResetToDefault = () => {
    handleStop();
    setPassage(defaultPassage);
    setAnalysis(defaultAnalysis);
    setCustomText(defaultPassage);
    setSelectedVocab(defaultAnalysis.vocab[0] || null);
    setSelectedKeySentence(null);
    setIsEditing(false);
    setAnalysisError(null);
  };

  // Highlight word searcher in paragraphs
  const renderHighlightedParagraph = (pText: string, pIdx: number) => {
    const vocabList = analysis.vocab;
    const sortedVocabs = [...vocabList].sort((a, b) => b.word.length - a.word.length);
    
    // Dynamic styles for Zen mode vs normal mode
    const fontClass = isZenMode
      ? zenFontFamily === "serif"
        ? "font-serif"
        : zenFontFamily === "sans"
          ? "font-sans"
          : "font-mono"
      : "font-serif";

    const sizeClass = isZenMode
      ? zenFontSize === "sm"
        ? "text-sm"
        : zenFontSize === "base"
          ? "text-base"
          : zenFontSize === "lg"
            ? "text-lg"
            : zenFontSize === "xl"
              ? "text-xl"
              : "text-2xl"
      : "text-base sm:text-lg";

    const leadingClass = isZenMode
      ? zenLineHeight === "snug"
        ? "leading-snug"
        : zenLineHeight === "relaxed"
          ? "leading-relaxed"
          : "leading-loose"
      : "leading-relaxed";

    const textColClass = isZenMode
      ? zenTheme === "cream"
        ? "text-[#4A443F]"
        : zenTheme === "sepia"
          ? "text-[#5C4033]"
          : zenTheme === "charcoal"
            ? "text-[#CBD5E1]"
            : "text-[#334155]"
      : "text-[#4A443F]";

    const titleColClass = isZenMode
      ? zenTheme === "cream"
        ? "text-[#2A241E]"
        : zenTheme === "sepia"
          ? "text-[#3C2F2F]"
          : zenTheme === "charcoal"
            ? "text-[#F8FAFC]"
            : "text-[#0F172A]"
      : "text-brand-dark";

    if (sortedVocabs.length === 0) {
      return <p className={`leading-relaxed ${sizeClass} ${fontClass} ${textColClass}`}>{pText}</p>;
    }

    const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = sortedVocabs.map(v => `\\b${escapeRegExp(v.word)}\\b`).join('|');
    const regex = new RegExp(`(${pattern})`, 'gi');

    const parts = pText.split(regex);

    // Also look for Key Sentences in this paragraph to allow clicking them
    const isParagraphActive = activeParagraphIndex === pIdx;

    let activeSentenceRange: { start: number; end: number } | null = null;
    if (isParagraphActive && spokenCharIndex !== null) {
      const sentences = getSentenceRanges(pText);
      const active = sentences.find(s => spokenCharIndex >= s.start && spokenCharIndex < s.end);
      if (active) {
        activeSentenceRange = { start: active.start, end: active.end };
      }
    }

    return (
      <div 
        onClick={() => {
          // If the reader is idle, allow clicking paragraph to start reading from there!
          if (!isPlaying && !isPaused) {
            setActiveParagraphIndex(pIdx);
          }
        }}
        className={`p-4 rounded-xl transition-all duration-300 relative group/paragraph ${
          isParagraphActive 
            ? isZenMode 
              ? zenTheme === "charcoal" 
                ? "bg-stone-900/60 border-l-4 border-emerald-500/70"
                : "bg-stone-200/40 border-l-4 border-brand-primary"
              : "bg-brand-panel/90 border-l-4 border-brand-primary shadow-xs" 
            : "hover:bg-brand-panel/40 border-l-4 border-transparent"
        }`}
      >
        {/* Play short button indicator on hover */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            speakFromIndex(pIdx);
          }}
          className="absolute -left-3 top-4 bg-brand-primary text-brand-bg rounded-full p-1.5 opacity-0 group-hover/paragraph:opacity-100 transition shadow-sm hover:scale-110 z-10"
          title="Read from this paragraph"
        >
          <Play className="w-3 h-3 fill-brand-bg" />
        </button>

        <p className={pText.trim() === "Humans" || (pIdx === 0 && pText.trim().split(/\s+/).length <= 4)
          ? `${titleColClass} font-bold font-display text-2xl sm:text-3xl tracking-tight mb-2`
          : `${textColClass} ${leadingClass} ${sizeClass} ${fontClass}`
        }>
          {(() => {
            let cumulativeOffset = 0;
            return parts.map((part, partIdx) => {
              const partStart = cumulativeOffset;
              cumulativeOffset += part.length;

              const matchingVocab = vocabList.find(
                v => v.word.toLowerCase() === part.toLowerCase() || v.lemma.toLowerCase() === part.toLowerCase()
              );

              const isVocabActive = !isMobile && isParagraphActive && spokenCharIndex !== null && 
                spokenCharIndex >= partStart && spokenCharIndex < cumulativeOffset;

              const isVocabInActiveSentence = activeSentenceRange && partStart >= activeSentenceRange.start && partStart < activeSentenceRange.end;

              // Hide vocabulary highlights if disabled in Zen Mode
              if (matchingVocab && (!isZenMode || zenShowHighlights)) {
                const levelStyles: Record<string, { bg: string; text: string; border: string; badge: string; glow: string }> = {
                  B1: {
                    bg: isZenMode && zenTheme === "charcoal" ? "bg-emerald-500/10" : "bg-[#15803D15]",
                    text: isZenMode && zenTheme === "charcoal" ? "text-emerald-400" : "text-[#15803D]",
                    border: isZenMode && zenTheme === "charcoal" ? "border-b-2 border-emerald-500/60" : "border-b-2 border-[#15803D]",
                    badge: "bg-[#15803D] text-white",
                    glow: "ring-2 ring-[#15803D]/50 scale-105 shadow-md bg-[#15803D25]"
                  },
                  B2: {
                    bg: isZenMode && zenTheme === "charcoal" ? "bg-amber-500/10" : "bg-[#A67C5215]",
                    text: isZenMode && zenTheme === "charcoal" ? "text-amber-400" : "text-[#A67C52]",
                    border: isZenMode && zenTheme === "charcoal" ? "border-b-2 border-amber-500/60" : "border-b-2 border-[#A67C52]",
                    badge: "bg-[#A67C52] text-white",
                    glow: "ring-2 ring-[#A67C52]/50 scale-105 shadow-md bg-[#A67C5225]"
                  },
                  C1: {
                    bg: isZenMode && zenTheme === "charcoal" ? "bg-indigo-500/10" : "bg-[#5A5A4015]",
                    text: isZenMode && zenTheme === "charcoal" ? "text-indigo-400" : "text-[#5A5A40]",
                    border: isZenMode && zenTheme === "charcoal" ? "border-b-2 border-indigo-500/60" : "border-b-2 border-[#5A5A40]",
                    badge: "bg-[#5A5A40] text-white",
                    glow: "ring-2 ring-[#5A5A40]/50 scale-105 shadow-md bg-[#5A5A4025]"
                  },
                  C2: {
                    bg: isZenMode && zenTheme === "charcoal" ? "bg-rose-500/10" : "bg-[#8B451315]",
                    text: isZenMode && zenTheme === "charcoal" ? "text-rose-400" : "text-[#8B4513]",
                    border: isZenMode && zenTheme === "charcoal" ? "border-b-2 border-rose-500/60" : "border-b-2 border-[#8B4513]",
                    badge: "bg-[#8B4513] text-white",
                    glow: "ring-2 ring-[#8B4513]/50 scale-105 shadow-md bg-[#8B451325]"
                  }
                };

                const styles = levelStyles[matchingVocab.level] || levelStyles.B1 || levelStyles.B2;
                const isFlashing = flashingWord?.toLowerCase() === matchingVocab.word.toLowerCase();

                // Highlight style for spoken vocabulary
                let vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 ${
                  isFlashing ? styles.glow : `${styles.bg} ${styles.text} ${styles.border}`
                }`;

                if (isVocabActive) {
                  if (isZenMode) {
                    if (zenTheme === "charcoal") {
                      vocabClasses = "inline-flex items-center px-1 py-0.5 mx-0.5 font-extrabold cursor-pointer transition-all duration-300 bg-emerald-400 text-stone-950 scale-105 shadow-lg ring-4 ring-emerald-400/30 rounded-sm";
                    } else if (zenTheme === "cream" || zenTheme === "sepia") {
                      vocabClasses = "inline-flex items-center px-1 py-0.5 mx-0.5 font-extrabold cursor-pointer transition-all duration-300 bg-amber-400 text-[#2A241E] scale-105 shadow-lg ring-4 ring-amber-400/30 rounded-sm";
                    } else {
                      vocabClasses = "inline-flex items-center px-1 py-0.5 mx-0.5 font-extrabold cursor-pointer transition-all duration-300 bg-amber-300 text-stone-900 scale-105 shadow-lg ring-4 ring-amber-300/30 rounded-sm";
                    }
                  } else {
                    vocabClasses = "inline-flex items-center px-1 py-0.5 mx-0.5 font-extrabold cursor-pointer transition-all duration-300 bg-brand-primary text-brand-bg scale-105 shadow-lg ring-4 ring-brand-primary/30 rounded-sm";
                  }
                } else if (isVocabInActiveSentence) {
                  if (isMobile) {
                    if (isZenMode) {
                      if (zenTheme === "charcoal") {
                        vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-emerald-500/35 text-emerald-100 ${styles.border}`;
                      } else if (zenTheme === "cream" || zenTheme === "sepia") {
                        vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-amber-500/35 text-[#1E1A15] ${styles.border}`;
                      } else {
                        vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-amber-400/35 text-stone-950 ${styles.border}`;
                      }
                    } else {
                      vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-brand-primary/30 text-brand-dark ${styles.border}`;
                    }
                  } else {
                    if (isZenMode) {
                      if (zenTheme === "charcoal") {
                        vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-emerald-500/20 text-emerald-300 ${styles.border}`;
                      } else if (zenTheme === "cream" || zenTheme === "sepia") {
                        vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-amber-500/20 text-[#2A241E] ${styles.border}`;
                      } else {
                        vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-amber-400/20 text-stone-900 ${styles.border}`;
                      }
                    } else {
                      vocabClasses = `inline-flex items-center px-1 py-0.5 mx-0.5 font-bold cursor-pointer transition-all duration-300 bg-brand-primary/20 text-brand-dark ${styles.border}`;
                    }
                  }
                }

                return (
                  <button
                    key={partIdx}
                    id={`vocab-${matchingVocab.word.toLowerCase()}`}
                    onClick={(e) => {
                      e.stopPropagation(); // Avoid triggering paragraph play
                      setSelectedVocab(matchingVocab);
                      setActiveTab("vocab");
                    }}
                    className={vocabClasses}
                    title={`CEFR ${matchingVocab.level}: ${matchingVocab.defEn}`}
                  >
                    {part}
                    <span className={`ml-1 px-1 py-0.2 text-[8px] font-extrabold rounded-sm uppercase tracking-wide opacity-90 ${styles.badge}`}>
                      {matchingVocab.level}
                    </span>
                  </button>
                );
              }

              // Non-vocabulary part: if paragraph is active and spokenCharIndex is set, split into individual tokens
              if (isParagraphActive && spokenCharIndex !== null) {
                const tokens: { text: string; start: number; isWord: boolean }[] = [];
                const tokenRegex = /(\w+|[^\w\s]+|\s+)/g;
                let match;
                while ((match = tokenRegex.exec(part)) !== null) {
                  tokens.push({
                    text: match[0],
                    start: partStart + match.index,
                    isWord: /\w+/.test(match[0])
                  });
                }

                return (
                  <span key={partIdx}>
                    {tokens.map((token, tokenIdx) => {
                      const isTokenActive = !isMobile && token.isWord && spokenCharIndex >= token.start && spokenCharIndex < token.start + token.text.length;
                      const isTokenInActiveSentence = activeSentenceRange && token.start >= activeSentenceRange.start && token.start < activeSentenceRange.end;
                      
                      if (isTokenActive) {
                        let activeWordClass = "";
                        if (isZenMode) {
                          if (zenTheme === "charcoal") {
                            activeWordClass = "bg-emerald-400 text-stone-950 px-1 py-0.5 font-bold rounded-sm shadow-xs transition-all duration-150 scale-105 inline-block mx-0.5";
                          } else if (zenTheme === "cream" || zenTheme === "sepia") {
                            activeWordClass = "bg-amber-400 text-[#2A241E] px-1 py-0.5 font-bold rounded-sm shadow-xs transition-all duration-150 scale-105 inline-block mx-0.5";
                          } else {
                            activeWordClass = "bg-amber-300 text-stone-900 px-1 py-0.5 font-bold rounded-sm shadow-xs transition-all duration-150 scale-105 inline-block mx-0.5";
                          }
                        } else {
                          activeWordClass = "bg-brand-primary text-brand-bg px-1 py-0.5 font-semibold rounded-sm shadow-xs transition-all duration-150 scale-105 inline-block mx-0.5";
                        }

                        return (
                          <span key={tokenIdx} className={activeWordClass}>
                            {token.text}
                          </span>
                        );
                      }

                      if (isTokenInActiveSentence) {
                        let activeSentenceClass = "";
                        if (isMobile) {
                          if (isZenMode) {
                            if (zenTheme === "charcoal") {
                              activeSentenceClass = "bg-emerald-500/35 text-emerald-100 font-semibold px-0.5 py-0.5 rounded-xs border-b border-emerald-400/30 transition-colors duration-150";
                            } else if (zenTheme === "cream" || zenTheme === "sepia") {
                              activeSentenceClass = "bg-amber-500/35 text-[#1E1A15] font-semibold px-0.5 py-0.5 rounded-xs border-b border-amber-500/30 transition-colors duration-150";
                            } else {
                              activeSentenceClass = "bg-amber-400/35 text-stone-950 font-semibold px-0.5 py-0.5 rounded-xs border-b border-amber-400/30 transition-colors duration-150";
                            }
                          } else {
                            activeSentenceClass = "bg-brand-primary/20 text-brand-dark font-semibold px-0.5 py-0.5 rounded-xs border-b-2 border-brand-primary/40 transition-colors duration-150";
                          }
                        } else {
                          if (isZenMode) {
                            if (zenTheme === "charcoal") {
                              activeSentenceClass = "bg-emerald-500/15 text-emerald-100 py-0.5 transition-colors duration-150";
                            } else if (zenTheme === "cream" || zenTheme === "sepia") {
                              activeSentenceClass = "bg-amber-500/15 text-[#2A241E] py-0.5 transition-colors duration-150";
                            } else {
                              activeSentenceClass = "bg-amber-400/15 text-stone-900 py-0.5 transition-colors duration-150";
                            }
                          } else {
                            activeSentenceClass = "bg-brand-primary/10 text-brand-dark py-0.5 transition-colors duration-150";
                          }
                        }

                        return (
                          <span key={tokenIdx} className={activeSentenceClass}>
                            {token.text}
                          </span>
                        );
                      }

                      return <span key={tokenIdx}>{token.text}</span>;
                    })}
                  </span>
                );
              }

              return <span key={partIdx}>{part}</span>;
            });
          })()}
        </p>

        {/* Dynamic educational illustration under the passage title */}
        {(pText.trim() === "Humans" || (pIdx === 0 && pText.trim().split(/\s+/).length <= 4)) && (
          <div 
            onClick={(e) => e.stopPropagation()}
            className={`my-5 overflow-hidden rounded-xl border shadow-xs relative group/image transition-all duration-300 max-w-full ${
              isZenMode
                ? zenTheme === "charcoal"
                  ? "border-stone-800/80 bg-stone-950/40"
                  : "border-stone-200/80 bg-white/40"
                : "border-brand-border/60 bg-brand-panel/50"
            }`}
          >
            <img
              src={getPassageImage(pText)}
              alt={`${pText} Illustration`}
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/9] object-cover transition-transform duration-700 group-hover/image:scale-[1.02]"
            />
            <div className={`absolute top-3 right-3 backdrop-blur-xs px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider select-none pointer-events-none transition-colors duration-300 ${
              isZenMode && zenTheme === "charcoal"
                ? "bg-stone-950/80 text-emerald-300 border border-emerald-500/20"
                : "bg-white/80 text-brand-primary border border-brand-primary/20"
            }`}>
              Visual Anchor
            </div>
          </div>
        )}
      </div>
    );
  };

  // Jump to text word and flash it
  const locateWordAndFlash = (word: string) => {
    setFlashingWord(word);
    setTimeout(() => {
      const element = document.getElementById(`vocab-${word.toLowerCase()}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);

    // Clear flash after animation
    setTimeout(() => {
      setFlashingWord(null);
    }, 2000);
  };

  // Filtered vocabulary items
  const filteredVocab = analysis.vocab.filter(v => {
    const matchesSearch = v.word.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          v.defEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          v.defVi.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = levelFilter === "All" || v.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans flex flex-col antialiased ${
      isZenMode 
        ? zenTheme === "cream"
          ? "bg-[#FDFBF7] text-[#4A443F]"
          : zenTheme === "sepia"
            ? "bg-[#F4ECD8] text-[#5C4033]"
            : zenTheme === "charcoal"
              ? "bg-[#121614] text-[#CBD5E1]"
              : "bg-[#FFFFFF] text-[#334155]"
        : "bg-brand-bg text-brand-text"
    }`}>
      {/* Premium Header */}
      {!isZenMode && (
        <header className="bg-brand-panel border-b border-brand-border sticky top-0 z-20 px-4 py-3 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-primary flex items-center justify-center shadow-md shrink-0">
                <BookMarked className="w-5 h-5 text-brand-bg" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl font-bold tracking-tight text-brand-dark font-display">Passage <span className="text-brand-primary">Master</span></h1>
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 bg-brand-border rounded-full text-[11px] font-bold text-brand-dark">
                    <div className="w-2 h-2 rounded-full bg-brand-accent"></div>
                    Target: B1-B2
                  </div>
                </div>
                <p className="text-xs text-brand-muted font-medium">B1 / B2 Vocabulary Highlighter & Smart Comparative Paraphraser</p>
              </div>
            </div>

            {/* Quick Header Tools */}
            {!isPublished && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                    isEditing 
                      ? "bg-brand-primary text-brand-bg shadow-sm" 
                      : "bg-brand-panel text-brand-dark hover:bg-brand-border border border-brand-border"
                  }`}
                >
                  <Edit3 className="w-4 h-4" />
                  {isEditing ? "Close Editor" : "Analyze Custom Text"}
                </button>
                <button
                  onClick={handleResetToDefault}
                  className="flex items-center gap-1.5 bg-brand-panel hover:bg-brand-border border border-brand-border text-brand-dark px-3.5 py-2 rounded-lg text-sm font-semibold transition"
                  title="Reset to default 'Humans' passage"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Text
                </button>
              </div>
            )}

          </div>
        </header>
      )}

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Text Upload & Custom Analysis Editor Drawer */}
        <AnimatePresence>
          {!isPublished && isEditing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="col-span-12 overflow-hidden bg-brand-panel rounded-2xl border border-brand-border shadow-md p-5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-brand-border pb-3 mb-4 gap-2">
                <div>
                  <h3 className="font-bold text-brand-dark flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-primary" />
                    Enter Custom Passage for CEFR Analysis
                  </h3>
                  <p className="text-xs text-brand-muted">Paste your English article to instantly extract advanced vocabulary and create paraphrases.</p>
                </div>

                {/* File drag-drop input button */}
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer flex items-center gap-1.5 bg-brand-bg hover:bg-brand-border text-brand-dark border border-brand-border px-3 py-1.5 rounded-lg text-xs font-semibold transition">
                    <Upload className="w-3.5 h-3.5" />
                    Upload .txt File
                    <input 
                      type="file" 
                      accept=".txt" 
                      onChange={handleFileInputChange} 
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

              {/* Drag/Drop and Edit Grid */}
              <div 
                className={`relative border-2 border-dashed rounded-xl transition ${
                  isDragging ? "border-brand-primary bg-brand-primary/5" : "border-brand-border bg-brand-bg"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {isDragging && (
                  <div className="absolute inset-0 bg-brand-panel/90 z-10 flex flex-col items-center justify-center pointer-events-none text-brand-primary">
                    <FileText className="w-12 h-12 mb-2 animate-bounce" />
                    <p className="font-bold">Drop your text file here!</p>
                  </div>
                )}

                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Paste or write your English text here..."
                  className="w-full h-44 p-4 text-sm font-sans text-brand-text bg-transparent focus:outline-hidden border-none resize-none"
                />
              </div>

              {analysisError && (
                <div className="mt-4 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2 text-sm">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-red-500" />
                  <div>
                    <p className="font-bold">Analysis Failed</p>
                    <p className="text-xs mt-0.5">{analysisError}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      Please verify that your Gemini API key is configured correctly in the Secrets panel on AI Studio.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-sm font-medium text-brand-muted hover:text-brand-dark transition"
                >
                  Cancel
                </button>
                <button
                  onClick={analyzeCustomPassage}
                  disabled={isLoadingAnalysis || !customText.trim()}
                  className="flex items-center gap-2 bg-brand-primary hover:opacity-90 text-brand-bg font-semibold text-sm px-5 py-2 rounded-lg transition disabled:bg-brand-border disabled:cursor-not-allowed shadow-md"
                >
                  {isLoadingAnalysis ? (
                    <>
                      <div className="w-4 h-4 border-2 border-brand-bg/30 border-t-brand-bg rounded-full animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Run CEFR Analysis
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOADING SHIMMER STATE OVERLAY FOR MAIN PANELS */}
        {isLoadingAnalysis ? (
          <div className="col-span-12 py-16 flex flex-col items-center justify-center bg-brand-panel rounded-2xl border border-brand-border">
            <div className="w-16 h-16 rounded-2xl bg-brand-primary/15 flex items-center justify-center mb-4 border border-brand-primary/20 animate-pulse">
              <Sparkles className="w-8 h-8 text-brand-primary animate-spin" />
            </div>
            <h3 className="text-lg font-bold text-brand-dark animate-pulse">Consulting Gemini Expert</h3>
            <p className="text-sm text-brand-primary font-semibold mt-1 transition-all duration-300">
              {loadingSteps[loadingStep]}
            </p>
            <div className="w-64 bg-brand-border h-1.5 rounded-full mt-4 overflow-hidden">
              <div 
                className="bg-brand-primary h-full transition-all duration-500"
                style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            {/* LEFT COLUMN: Interactive Passage Reader */}
            <section className={`transition-all duration-300 flex flex-col gap-6 ${
              isZenMode ? "col-span-12 max-w-3xl mx-auto w-full" : "lg:col-span-7"
            }`}>

              {/* Passage Reader Card */}
              <div className={`transition-all duration-300 flex flex-col ${
                isZenMode 
                  ? "bg-transparent border-none shadow-none" 
                  : "bg-brand-bg rounded-2xl border border-brand-border overflow-hidden shadow-xs"
              }`}>
                
                {isZenMode ? (
                  /* ZEN MODE TOOLBAR */
                  <div className={`px-4 py-4 sm:px-6 border-b transition-colors duration-300 flex flex-col gap-3.5 shrink-0 ${
                    zenTheme === "charcoal" 
                      ? "bg-stone-950/40 border-stone-800/80" 
                      : "bg-white/40 border-stone-200/80"
                  }`}>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      
                      {/* Back / Exit Zen Button */}
                      <button
                        onClick={() => {
                          setIsZenMode(false);
                          setZenAmbientSound("none");
                        }}
                        className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg border transition-all hover:scale-102 ${
                          zenTheme === "charcoal" 
                            ? "bg-stone-900 border-stone-800 text-stone-200 hover:bg-stone-850" 
                            : "bg-white border-stone-200 text-stone-700 hover:bg-stone-50"
                        }`}
                      >
                        <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                        Exit Zen Reader
                      </button>

                      {/* Compact TTS Controls in Zen mode */}
                      <div className="flex items-center gap-2">
                        {isPlaying && !isPaused ? (
                          <button
                            onClick={handlePause}
                            className={`flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold border transition ${
                              zenTheme === "charcoal"
                                ? "bg-stone-900 border-stone-800 text-stone-200 hover:bg-stone-850"
                                : "bg-white border-stone-200 text-stone-700 hover:bg-stone-50"
                            }`}
                          >
                            <Pause className={`w-3 h-3 ${zenTheme === "charcoal" ? "fill-stone-200 text-stone-200" : "fill-stone-700 text-stone-700"}`} />
                            Pause
                          </button>
                        ) : (
                          <button
                            onClick={handlePlay}
                            className="flex items-center gap-1 bg-brand-primary hover:opacity-90 text-brand-bg px-3.5 py-2 rounded-lg text-xs font-bold transition shadow-xs hover:scale-102"
                          >
                            <Play className="w-3 h-3 fill-brand-bg text-brand-bg" />
                            Read Aloud
                          </button>
                        )}

                        {(isPlaying || isPaused) && (
                          <button
                            onClick={handleStop}
                            className={`p-2 rounded-lg border transition ${
                              zenTheme === "charcoal"
                                ? "bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200 hover:bg-stone-850"
                                : "bg-white border-stone-200 text-stone-500 hover:text-stone-700 hover:bg-stone-50"
                            }`}
                            title="Stop Audio"
                          >
                            <Square className="w-3 h-3 fill-current" />
                          </button>
                        )}

                        <select
                          value={selectedVoiceName}
                          onChange={(e) => handleVoiceChange(e.target.value)}
                          className={`border rounded-lg text-xs px-2.5 py-2 focus:outline-hidden max-w-[130px] sm:max-w-[180px] truncate font-semibold transition ${
                            zenTheme === "charcoal"
                              ? "bg-stone-900 border-stone-800 text-stone-200"
                              : "bg-white border-stone-200 text-stone-700"
                          }`}
                        >
                          {voices.map(v => (
                            <option key={v.name} value={v.name} className={zenTheme === "charcoal" ? "bg-stone-950 text-stone-200" : "bg-white text-stone-800"}>
                              {getAccentLabel(v.lang) ? `${getAccentLabel(v.lang)}: ` : ""}{v.name.replace("Google", "").replace("Microsoft", "").trim()}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Ambient Sound Controller */}
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          zenTheme === "charcoal" ? "text-stone-400" : "text-stone-500"
                        }`}>
                          Soundscape:
                        </span>
                        <select
                          value={zenAmbientSound}
                          onChange={(e) => setZenAmbientSound(e.target.value as any)}
                          className={`border rounded-lg text-xs px-2.5 py-2 font-bold transition focus:outline-hidden ${
                            zenTheme === "charcoal"
                              ? "bg-stone-900 border-stone-800 text-stone-200"
                              : "bg-white border-stone-200 text-stone-700"
                          }`}
                        >
                          <option value="none" className={zenTheme === "charcoal" ? "bg-stone-950" : "bg-white"}>🔇 Off</option>
                          <option value="rain" className={zenTheme === "charcoal" ? "bg-stone-950" : "bg-white"}>🌧️ Cozy Rain</option>
                          <option value="waves" className={zenTheme === "charcoal" ? "bg-stone-950" : "bg-white"}>🌊 Ocean Waves</option>
                          <option value="bowl" className={zenTheme === "charcoal" ? "bg-stone-950" : "bg-white"}>🧘 Tibet Bowl</option>
                        </select>
                      </div>
                    </div>

                    {/* ROW 2: Custom E-Reader Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed pt-3.5 border-stone-400/20">
                      
                      {/* Theme Palette */}
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          zenTheme === "charcoal" ? "text-stone-400" : "text-stone-500"
                        }`}>
                          Theme:
                        </span>
                        <div className="flex items-center gap-1.5">
                          {[
                            { id: "cream", color: "bg-[#FDFBF7]", border: "border-stone-400/50", title: "Soft Cream" },
                            { id: "sepia", color: "bg-[#F4ECD8]", border: "border-stone-400/40", title: "Soothing Sepia" },
                            { id: "charcoal", color: "bg-[#1E2321]", border: "border-stone-750", title: "Slate Dark" },
                            { id: "white", color: "bg-[#FFFFFF]", border: "border-stone-300", title: "Pure White" }
                          ].map(t => (
                            <button
                              key={t.id}
                              onClick={() => setZenTheme(t.id as any)}
                              className={`w-5.5 h-5.5 rounded-full border transition-all ${t.color} ${t.border} ${
                                zenTheme === t.id ? "scale-125 ring-2 ring-brand-primary" : "hover:scale-110"
                              }`}
                              title={t.title}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Font Family Selector */}
                      <div className={`flex items-center gap-1 p-0.5 rounded-lg border ${
                        zenTheme === "charcoal" ? "bg-stone-900/60 border-stone-800" : "bg-stone-100 border-stone-200"
                      }`}>
                        {[
                          { id: "serif", label: "Serif" },
                          { id: "sans", label: "Sans" },
                          { id: "mono", label: "Mono" }
                        ].map(f => (
                          <button
                            key={f.id}
                            onClick={() => setZenFontFamily(f.id as any)}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold tracking-wide uppercase transition-all ${
                              zenFontFamily === f.id
                                ? zenTheme === "charcoal"
                                  ? "bg-stone-800 text-stone-100 shadow-xs"
                                  : "bg-white text-stone-900 shadow-xs border border-stone-200"
                                : "text-stone-500 hover:text-stone-750"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      {/* Font Size Adjusters */}
                      <div className="flex items-center gap-1">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider mr-1 ${
                          zenTheme === "charcoal" ? "text-stone-400" : "text-stone-500"
                        }`}>
                          Size:
                        </span>
                        <button
                          onClick={() => {
                            const sizes: typeof zenFontSize[] = ["sm", "base", "lg", "xl", "2xl"];
                            const idx = sizes.indexOf(zenFontSize);
                            if (idx > 0) setZenFontSize(sizes[idx - 1]);
                          }}
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold transition-all ${
                            zenTheme === "charcoal"
                              ? "bg-stone-900 border-stone-800 hover:bg-stone-850 text-stone-200"
                              : "bg-white border-stone-200 hover:bg-stone-50 text-stone-700"
                          }`}
                          title="Decrease text size"
                        >
                          A-
                        </button>
                        <span className={`text-xs font-mono font-bold px-1.5 ${
                          zenTheme === "charcoal" ? "text-stone-400" : "text-stone-600"
                        }`}>
                          {zenFontSize.toUpperCase()}
                        </span>
                        <button
                          onClick={() => {
                            const sizes: typeof zenFontSize[] = ["sm", "base", "lg", "xl", "2xl"];
                            const idx = sizes.indexOf(zenFontSize);
                            if (idx < sizes.length - 1) setZenFontSize(sizes[idx + 1]);
                          }}
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold transition-all ${
                            zenTheme === "charcoal"
                              ? "bg-stone-900 border-stone-800 hover:bg-stone-850 text-stone-200"
                              : "bg-white border-stone-200 hover:bg-stone-50 text-stone-700"
                          }`}
                          title="Increase text size"
                        >
                          A+
                        </button>
                      </div>

                      {/* Line Spacing Choice */}
                      <div className="flex items-center gap-1">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider mr-1 ${
                          zenTheme === "charcoal" ? "text-stone-400" : "text-stone-500"
                        }`}>
                          Height:
                        </span>
                        <div className={`flex items-center gap-0.5 p-0.5 rounded-lg border ${
                          zenTheme === "charcoal" ? "bg-stone-900/60 border-stone-800" : "bg-stone-100 border-stone-200"
                        }`}>
                          {[
                            { id: "snug", label: "Snug" },
                            { id: "relaxed", label: "Relax" },
                            { id: "loose", label: "Loose" }
                          ].map(lh => (
                            <button
                              key={lh.id}
                              onClick={() => setZenLineHeight(lh.id as any)}
                              className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wide transition-all ${
                                zenLineHeight === lh.id
                                  ? zenTheme === "charcoal"
                                    ? "bg-stone-800 text-stone-100 shadow-xs"
                                    : "bg-white text-stone-800 shadow-xs border border-stone-200"
                                  : "text-stone-500 hover:text-stone-750"
                              }`}
                            >
                              {lh.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Highlight CEFR vocab toggle */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setZenShowHighlights(!zenShowHighlights)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-102 ${
                            zenShowHighlights
                              ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                              : zenTheme === "charcoal"
                                ? "bg-stone-900 border border-stone-800 text-stone-500"
                                : "bg-stone-100 border border-stone-200 text-stone-500"
                          }`}
                        >
                          {zenShowHighlights ? "✨ Hints: On" : "💨 Hints: Off"}
                        </button>
                      </div>

                    </div>
                  </div>
                ) : (
                  /* NORMAL TTS READER CONTROL STRIP */
                  <div className="bg-brand-panel border-b border-brand-border px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <div className="w-7 h-7 rounded-lg bg-brand-primary/10 flex items-center justify-center">
                          <Volume2 className="w-4 h-4 text-brand-primary" />
                        </div>
                        <span className="text-xs font-bold text-brand-dark uppercase tracking-wider font-mono">Audio Reader</span>
                      </div>

                      {/* Zen Mode Button */}
                      <button
                        onClick={() => {
                          setIsZenMode(true);
                          setSelectedVocab(null);
                        }}
                        className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 hover:bg-emerald-500/20 px-3 py-1 rounded-md text-xs font-bold transition-all duration-300 shadow-2xs hover:scale-102"
                        title="Enter Zen Reading Mode with Ambient Sounds"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                        Zen Reader Mode
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Voice Select */}
                      <select
                        value={selectedVoiceName}
                        onChange={(e) => handleVoiceChange(e.target.value)}
                        className="bg-brand-bg border border-brand-border rounded-md text-xs px-2.5 py-1 focus:outline-hidden text-brand-text max-w-[150px] sm:max-w-[200px] truncate font-semibold font-sans"
                        title="Select English Accent"
                      >
                        {voices.length === 0 ? (
                          <option>No voices found</option>
                        ) : (
                          voices.map(v => {
                            const accent = getAccentLabel(v.lang);
                            const cleanName = v.name.replace("Google", "").replace("Microsoft", "").trim();
                            return (
                              <option key={v.name} value={v.name}>
                                {accent ? `${accent}: ` : ""}{cleanName}
                              </option>
                            );
                          })
                        )}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isPlaying && !isPaused ? (
                        <button
                          onClick={handlePause}
                          className="flex items-center gap-1 bg-brand-secondary/15 hover:bg-brand-secondary/25 border border-brand-secondary/30 text-brand-dark px-2.5 py-1 rounded-md text-xs font-semibold transition"
                        >
                          <Pause className="w-3.5 h-3.5 fill-brand-dark text-brand-dark" />
                          Pause
                        </button>
                      ) : (
                        <button
                          onClick={handlePlay}
                          className="flex items-center gap-1 bg-brand-primary hover:opacity-90 text-brand-bg px-3 py-1 rounded-md text-xs font-semibold transition shadow-sm"
                        >
                          <Play className="w-3.5 h-3.5 fill-brand-bg text-brand-bg" />
                          Play
                        </button>
                      )}

                      <button
                        onClick={handleStop}
                        disabled={!isPlaying && !isPaused}
                        className="p-1.5 text-brand-muted hover:text-brand-dark disabled:opacity-40 hover:bg-brand-border rounded transition"
                        title="Stop Audio"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Text Reading Board */}
                <div 
                  ref={textContainerRef}
                  className={`transition-all duration-300 overflow-y-auto ${
                    isZenMode 
                      ? "p-4 sm:p-2 space-y-6 max-h-[none]" 
                      : "p-5 sm:p-7 space-y-4 max-h-[560px]"
                  }`}
                >
                  {paragraphs.map((pText, pIdx) => (
                    <React.Fragment key={pIdx}>
                      {renderHighlightedParagraph(pText, pIdx)}
                    </React.Fragment>
                  ))}
                </div>

                {/* Breathing Coach in Zen Mode */}
                {isZenMode && (
                  <div className={`mt-14 flex flex-col items-center justify-center border-t border-dashed pt-8 pb-4 transition-colors duration-300 ${
                    zenTheme === "charcoal" ? "border-stone-800" : "border-stone-200"
                  }`}>
                    <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-stone-500 uppercase mb-4">
                      <Sliders className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "8s" }} />
                      Mindful Breathing Coach
                    </div>
                    <div className="flex items-center gap-8 flex-col sm:flex-row text-center sm:text-left">
                      <div className="flex flex-col items-center shrink-0">
                        <div className="relative w-14 h-14 flex items-center justify-center">
                          {/* Inner pulse */}
                          <div className="absolute w-10 h-10 rounded-full bg-emerald-500/20 animate-pulse" style={{ animationDuration: "4s" }} />
                          {/* Outer breathing circle */}
                          <div className="w-7 h-7 rounded-full bg-emerald-500/40 animate-ping" style={{ animationDuration: "4s" }} />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className={`text-sm font-bold ${zenTheme === "charcoal" ? "text-stone-200" : "text-stone-800"}`}>
                          Sync your breathing rhythm with the pulsing orb.
                        </p>
                        <p className="text-xs text-brand-muted">
                          Inhale softly as it expands, exhale peacefully as it settles down.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer status line */}
                {!isZenMode && (
                  <div className="bg-brand-panel border-t border-brand-border px-5 py-2.5 flex items-center justify-between text-xs text-brand-muted shrink-0">
                    <span className="flex items-center gap-1">
                      <Info className="w-3.5 h-3.5" />
                      Click highlighted words for bilingual explanations.
                    </span>
                    <span className="font-mono">Paragraphs: {paragraphs.length}</span>
                  </div>
                )}
              </div>

              {/* POPUP: Active Vocabulary Detail Block */}
              <AnimatePresence>
                {selectedVocab && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="bg-brand-panel rounded-2xl border border-brand-border shadow-md p-5 relative overflow-hidden"
                  >
                    {/* Stylized background level splash */}
                    <div className={`absolute top-0 right-0 w-28 h-28 opacity-[0.03] rounded-full translate-x-6 -translate-y-6 ${
                      selectedVocab.level === "B1" ? "bg-[#15803D]" : selectedVocab.level === "B2" ? "bg-[#A67C52]" : selectedVocab.level === "C2" ? "bg-[#8B4513]" : "bg-[#5A5A40]"
                    }`} />

                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-bold text-brand-dark tracking-tight">{selectedVocab.word}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase ${
                          selectedVocab.level === "B1"
                            ? "bg-[#15803D15] text-[#15803D] border border-[#15803D30]"
                            : selectedVocab.level === "B2"
                              ? "bg-[#A67C5215] text-[#A67C52] border border-[#A67C5230]"
                              : selectedVocab.level === "C2" 
                                ? "bg-[#8B451315] text-[#8B4513] border border-[#8B451330]" 
                                : "bg-[#5A5A4015] text-[#5A5A40] border border-[#5A5A4030]"
                        }`}>
                          CEFR {selectedVocab.level}
                        </span>
                        <span className="text-brand-muted font-mono text-xs">{selectedVocab.ipa}</span>
                        <button
                          onClick={() => speakWord(selectedVocab.word)}
                          className="p-1.5 hover:bg-brand-border rounded-full text-brand-primary transition"
                          title="Listen to pronunciation"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        onClick={() => setSelectedVocab(null)}
                        className="text-brand-muted hover:text-brand-dark text-lg font-bold"
                      >
                        &times;
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* English Definition */}
                      <div className="bg-brand-bg p-3.5 rounded-xl border border-brand-border">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-brand-muted uppercase tracking-wider mb-1.5">
                          <Globe className="w-3.5 h-3.5 text-brand-primary" />
                          English Definition
                        </div>
                        <p className="text-sm text-brand-dark font-medium leading-relaxed">{selectedVocab.defEn}</p>
                      </div>

                      {/* Vietnamese Definition */}
                      <div className="bg-brand-bg p-3.5 rounded-xl border border-brand-border">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-brand-muted uppercase tracking-wider mb-1.5">
                          <Languages className="w-3.5 h-3.5 text-brand-primary" />
                          Định Nghĩa Tiếng Việt
                        </div>
                        <p className="text-sm text-brand-dark font-medium leading-relaxed">{selectedVocab.defVi}</p>
                      </div>
                    </div>

                    {/* Custom contextual examples box */}
                    <div className="mt-4 border-t border-brand-border pt-4">
                      <h4 className="text-xs font-bold text-brand-muted uppercase tracking-wider mb-2">Bilingual Usage Examples</h4>
                      <div className="bg-brand-bg/50 p-3.5 rounded-xl border border-dashed border-brand-border">
                        <p className="text-sm text-brand-dark font-semibold">{selectedVocab.exampleEn}</p>
                        <p className="text-xs text-brand-muted mt-1 italic font-medium">{selectedVocab.exampleVi}</p>
                      </div>
                    </div>

                  </motion.div>
                )}
              </AnimatePresence>

            </section>

            {/* RIGHT COLUMN: Interactive Learning Hub / Side Panel (5 cols on lg) */}
            {!isZenMode && (
              <section className="lg:col-span-5 flex flex-col gap-6">

              {/* Navigation Tabs bar */}
              <div className="bg-brand-panel p-1 rounded-xl border border-brand-border shadow-xs flex flex-wrap sm:flex-nowrap gap-1 shrink-0">
                <button
                  onClick={() => setActiveTab("vocab")}
                  className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                    activeTab === "vocab"
                      ? "bg-brand-primary text-brand-bg shadow-sm"
                      : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/40"
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  Vocab
                </button>
                <button
                  onClick={() => setActiveTab("paraphrase")}
                  className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                    activeTab === "paraphrase"
                      ? "bg-brand-primary text-brand-bg shadow-sm"
                      : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/40"
                  }`}
                >
                  <Languages className="w-4 h-4 shrink-0" />
                  Sentences
                </button>

                <button
                  onClick={() => setActiveTab("quiz")}
                  className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                    activeTab === "quiz"
                      ? "bg-brand-primary text-brand-bg shadow-sm"
                      : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/40"
                  }`}
                >
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  Word Quiz
                </button>

                <button
                  onClick={() => setActiveTab("practice")}
                  className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                    activeTab === "practice"
                      ? "bg-brand-primary text-brand-bg shadow-sm"
                      : "text-brand-muted hover:text-brand-dark hover:bg-brand-border/40"
                  }`}
                >
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  Exam Prep
                </button>
              </div>

              {/* Dynamic Tab Container */}
              <div className="bg-brand-bg rounded-2xl border border-brand-border shadow-xs p-5 flex flex-col flex-1 min-h-[500px]">

                {/* TAB 1: Vocabulary Ledger */}
                {activeTab === "vocab" && (
                  <div className="flex flex-col flex-1">
                    
                    {/* Filters & Search controls */}
                    <div className="space-y-3 mb-4 shrink-0">
                      <div className="relative">
                        <Search className="w-4 h-4 text-brand-muted absolute left-3 top-3.5" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search words, definitions..."
                          className="w-full pl-9 pr-4 py-2.5 bg-brand-panel border border-brand-border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-brand-primary/30 text-brand-dark"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-brand-muted font-bold uppercase tracking-wider mr-1.5">Filter Level:</span>
                        {(["All", "B1", "B2"] as const).map(lvl => (
                          <button
                            key={lvl}
                            onClick={() => setLevelFilter(lvl)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                              levelFilter === lvl
                                ? "bg-brand-primary text-brand-bg shadow-xs"
                                : "bg-brand-panel text-brand-dark hover:bg-brand-border border border-brand-border"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Word Ledger List */}
                    <div className="flex-1 overflow-y-auto max-h-[460px] space-y-3.5 pr-1">
                      {filteredVocab.length === 0 ? (
                        <div className="py-12 text-center text-brand-muted">
                          <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-30" />
                          <p className="text-sm font-semibold">No vocabulary items match your criteria.</p>
                          <p className="text-xs mt-0.5">Try broadening your search or choosing "All".</p>
                        </div>
                      ) : (
                        filteredVocab.map((v) => (
                          <div
                            key={v.word}
                            onClick={() => setSelectedVocab(v)}
                            className={`p-4 rounded-xl border transition cursor-pointer text-left relative overflow-hidden group ${
                              selectedVocab?.word === v.word
                                ? "bg-brand-primary text-brand-bg border-brand-primary shadow-md"
                                : "bg-brand-panel border-brand-border hover:border-brand-primary/40"
                            }`}
                          >
                            <div className="flex items-start justify-between mb-1.5">
                              <div>
                                <h4 className={`font-bold text-md tracking-tight ${selectedVocab?.word === v.word ? "text-brand-bg" : "text-brand-dark"}`}>{v.word}</h4>
                                <p className={`text-xs font-mono font-medium ${selectedVocab?.word === v.word ? "text-brand-bg/80" : "text-brand-muted"}`}>{v.ipa}</p>
                              </div>

                              <div className="flex items-center gap-1">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                                  v.level === "B1"
                                    ? "bg-[#15803D15] text-[#15803D] border border-[#15803D30]"
                                    : v.level === "B2"
                                      ? "bg-[#A67C5215] text-[#A67C52] border border-[#A67C5230]"
                                      : v.level === "C2" 
                                        ? "bg-[#8B451315] text-[#8B4513] border border-[#8B451330]" 
                                        : "bg-[#5A5A4015] text-[#5A5A40] border border-[#5A5A4030]"
                                }`}>
                                  {v.level}
                                </span>
                              </div>
                            </div>

                            <p className={`text-xs line-clamp-2 leading-relaxed font-sans ${selectedVocab?.word === v.word ? "text-brand-bg/90" : "text-brand-text"}`}>
                              {v.defEn}
                            </p>

                            <div className="mt-3 pt-3 border-t border-dashed border-brand-border/30 flex items-center justify-between">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  locateWordAndFlash(v.word);
                                }}
                                className={`text-xs font-bold inline-flex items-center gap-1 ${
                                  selectedVocab?.word === v.word
                                    ? "text-brand-bg hover:underline"
                                    : "text-brand-primary hover:opacity-85"
                                }`}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Locate in text
                              </button>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakWord(v.word);
                                }}
                                className={`p-1 rounded hover:bg-brand-bg/10 ${selectedVocab?.word === v.word ? "text-brand-bg" : "text-brand-muted"}`}
                                title="Pronounce word"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2: Key Sentences & Paraphrasing Engine */}
                {activeTab === "paraphrase" && (
                  <div className="flex flex-col flex-1 space-y-4">
                    <div>
                      <h3 className="text-md font-bold text-brand-dark flex items-center gap-1.5">
                        <Sliders className="w-4.5 h-4.5 text-brand-primary" />
                        Key Sentences & Paraphrase Panel
                      </h3>
                      <p className="text-xs text-brand-muted">Learn advanced grammatical transformations through chosen target sentences.</p>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 max-h-[460px] pr-1">
                      {analysis.keySentences.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => setSelectedKeySentence(selectedKeySentence === item ? null : item)}
                          className={`p-4 rounded-xl border transition cursor-pointer text-left ${
                            selectedKeySentence === item
                              ? "bg-brand-primary text-brand-bg border-brand-primary shadow-md"
                              : "bg-brand-panel border-brand-border hover:bg-brand-border/70"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="bg-brand-accent text-brand-bg text-[10px] px-2 py-0.5 rounded font-bold uppercase font-mono">
                              Sentence {idx + 1}
                            </span>
                            <ChevronRight className={`w-4 h-4 transition ${selectedKeySentence === item ? "rotate-90 text-brand-bg" : "text-brand-muted"}`} />
                          </div>

                          <p className="text-sm font-bold mt-2 font-display leading-snug">"{item.original}"</p>

                          {/* Collapsable Paraphrasing detail drawer */}
                          <AnimatePresence>
                            {selectedKeySentence === item && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden mt-4 pt-4 border-t border-brand-bg/15 space-y-3"
                              >
                                {/* Grammar Significance Box */}
                                <div className="p-3 bg-brand-bg/10 rounded-lg text-xs leading-relaxed space-y-1.5">
                                  <div className="font-bold flex items-center gap-1 text-brand-bg/95">
                                    <Info className="w-3.5 h-3.5" />
                                    Significance (Tầm quan trọng)
                                  </div>
                                  <p className="text-brand-bg/90">{item.importance}</p>
                                  <p className="text-brand-bg/70 italic">{item.importanceVi}</p>
                                </div>

                                {/* Paraphrases Stack */}
                                <div className="space-y-3">
                                  <h5 className="text-xs font-bold uppercase tracking-wider text-brand-bg/75">Paraphrase Styles</h5>
                                  
                                  {item.paraphrases.map((para, paraIdx) => (
                                    <div key={paraIdx} className="bg-brand-bg/5 p-3 rounded-lg border border-brand-bg/10 text-xs">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="font-mono font-extrabold text-brand-secondary/95 uppercase tracking-wider text-[10px]">
                                          {para.style}
                                        </span>
                                      </div>
                                      <p className="font-bold text-brand-bg mb-1 leading-normal">"{para.text}"</p>
                                      <p className="text-brand-bg/85 italic text-[11px] leading-relaxed">{para.explanation}</p>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  </div>
                )}



                {/* TAB 3: Interactive Vocabulary Quiz */}
                {activeTab === "quiz" && (
                  <div className="flex flex-col flex-1 animate-fadeIn">
                    <VocabQuiz
                      vocabList={analysis.vocab}
                      speakWord={speakWord}
                    />
                  </div>
                )}

                {/* TAB 4: Interactive Exam Practice */}
                {activeTab === "practice" && (
                  <div className="flex flex-col flex-1 animate-fadeIn">
                    <ExamPractice
                      ieltsQuestions={analysis.ieltsQuestions}
                      vstepToeflQuestions={analysis.vstepToeflQuestions}
                      geQuestions={analysis.geQuestions}
                    />
                  </div>
                )}

              </div>

            </section>
            )}
          </>
        )}

      </main>

      {/* App visual footer */}
      <footer className="bg-brand-panel border-t border-brand-border py-6 text-center text-xs text-brand-muted px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Passage Master ESL Companion. Designed for interactive classroom vocabulary learning.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-brand-dark cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-brand-dark cursor-pointer font-mono text-[11px]">Build v1.4.2</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
