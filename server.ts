import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const isProd = process.env.NODE_ENV === "production";
const PORT = 3000;

// Initialize Gemini SDK lazily if key is available
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured. Please add it in the Secrets panel in AI Studio UI.");
  }
  if (!ai) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route: Custom passage analysis
  app.post("/api/analyze", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ error: "Text content is required" });
      }

      const client = getGeminiClient();

      const systemInstruction = `You are an elite bilingual English-Vietnamese ESL teacher and philologist.
Your task is to analyze the provided English passage and:
1. Identify vocabulary items that are at CEFR levels B1 or B2.
2. For each word, provide:
   - Its standard base/dictionary form (lemma).
   - Its CEFR level (must be "B1" or "B2" strictly).
   - Its phonetic IPA spelling (e.g. /kənˈviː.ni.ənt/).
   - A highly clear English definition tailored to the context of the passage.
   - A natural Vietnamese translation/definition.
   - A simple English example sentence showing typical usage.
   - A Vietnamese translation of the example sentence.
3. Choose 2 to 4 key sentences from the passage (sentences with advanced structure, idiom, or important argument).
4. For each key sentence:
   - Provide a clear, insightful explanation of its grammatical importance or stylistic value in English.
   - Provide the same explanation in Vietnamese.
   - Provide 3 paraphrases in different styles: "Academic/Formal", "Advanced Grammar", "Conversational".
   - For each paraphrase, provide a brief bilingual note explaining what changes were made (e.g., active to passive, synonym swap, fronting, etc.).
5. Create exactly 3 IELTS-style questions based on the passage:
   - At least one "true-false-notgiven" statement question.
   - At least one "text-completion" (fill in the blank, where the correct answer is a exact word from the text) question.
   - For multiple choice/True-False-Not Given, provide options as an array.
   - Provide both English and Vietnamese detailed explanations.
6. Create exactly 3 VSTEP/TOEFL style multiple-choice questions focusing on B1/B2 grammar, vocabulary, synonyms, or text comprehension:
   - These must all be "multiple-choice" type questions.
   - Provide exactly 4 options starting with "A.", "B.", "C.", "D." in the options array.
   - Provide both English and Vietnamese detailed explanations.
7. Create exactly 3 General English (GE) style multiple-choice questions focusing on general text comprehension:
   - These must all be "multiple-choice" type questions.
   - Provide exactly 3 or 4 options starting with "a.", "b.", "c.", "d." respectively in the options array.
   - Provide both English and Vietnamese detailed explanations.

Return the output strictly in the requested JSON structure. Keep definitions, examples, and questions precise, highly accurate, and professional.`;

      const prompt = `Analyze the following English passage:\n\n${text}`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              vocab: {
                type: Type.ARRAY,
                description: "List of identified B1 or B2 vocabulary items",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING, description: "The word as it appears in the text or its primary base form" },
                    lemma: { type: Type.STRING, description: "The base form of the word" },
                    level: { type: Type.STRING, description: "CEFR level: strictly 'B1' or 'B2'" },
                    ipa: { type: Type.STRING, description: "International Phonetic Alphabet spelling" },
                    defEn: { type: Type.STRING, description: "English definition" },
                    defVi: { type: Type.STRING, description: "Vietnamese definition" },
                    exampleEn: { type: Type.STRING, description: "Example sentence in English" },
                    exampleVi: { type: Type.STRING, description: "Example sentence in Vietnamese" }
                  },
                  required: ["word", "lemma", "level", "ipa", "defEn", "defVi", "exampleEn", "exampleVi"]
                }
              },
              keySentences: {
                type: Type.ARRAY,
                description: "Key sentences selected for grammatical or rhetorical interest",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING, description: "The original sentence from the text" },
                    importance: { type: Type.STRING, description: "Importance in English" },
                    importanceVi: { type: Type.STRING, description: "Importance in Vietnamese" },
                    paraphrases: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          text: { type: Type.STRING, description: "The paraphrased version of the sentence" },
                          style: { type: Type.STRING, description: "Style classification, e.g. 'Academic/Formal', 'Conversational', 'Advanced Grammar'" },
                          explanation: { type: Type.STRING, description: "Bilingual explanation of the transformation" }
                        },
                        required: ["text", "style", "explanation"]
                      }
                    }
                  },
                  required: ["original", "importance", "importanceVi", "paraphrases"]
                }
              },
              ieltsQuestions: {
                type: Type.ARRAY,
                description: "Exactly 3 IELTS-style questions (True/False/Not Given or Text Completion)",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING, description: "Must be 'true-false-notgiven' or 'text-completion' or 'multiple-choice'" },
                    instruction: { type: Type.STRING, description: "Instruction for the student (e.g. 'Select TRUE, FALSE, or NOT GIVEN')" },
                    questionText: { type: Type.STRING, description: "The actual question or statement" },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Array of choice options. Leave empty or omit for text-completion."
                    },
                    correctAnswer: { type: Type.STRING, description: "The exact correct answer value (e.g. 'TRUE' or specific text from the passage)" },
                    explanation: { type: Type.STRING, description: "Bilingual explanation in English" },
                    explanationVi: { type: Type.STRING, description: "Bilingual explanation in Vietnamese" }
                  },
                  required: ["id", "type", "instruction", "questionText", "correctAnswer", "explanation", "explanationVi"]
                }
              },
              vstepToeflQuestions: {
                type: Type.ARRAY,
                description: "Exactly 3 VSTEP or TOEFL style multiple choice questions",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING, description: "Must be 'multiple-choice'" },
                    instruction: { type: Type.STRING, description: "Instruction for the student" },
                    questionText: { type: Type.STRING, description: "The actual question" },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Exactly 4 options, each labeled with 'A. ', 'B. ', 'C. ', 'D. ' respectively"
                    },
                    correctAnswer: { type: Type.STRING, description: "The exact correct option string, e.g. 'A. separate'" },
                    explanation: { type: Type.STRING, description: "Bilingual explanation in English" },
                    explanationVi: { type: Type.STRING, description: "Bilingual explanation in Vietnamese" }
                  },
                  required: ["id", "type", "instruction", "questionText", "options", "correctAnswer", "explanation", "explanationVi"]
                }
              },
              geQuestions: {
                type: Type.ARRAY,
                description: "Exactly 3 General English (GE) style multiple choice questions focusing on general text comprehension",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING, description: "Must be 'multiple-choice'" },
                    instruction: { type: Type.STRING, description: "Instruction for the student" },
                    questionText: { type: Type.STRING, description: "The actual question" },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Exactly 3 or 4 options starting with 'a.', 'b.', 'c.', 'd.' respectively"
                    },
                    correctAnswer: { type: Type.STRING, description: "The exact correct option string, e.g. 'c. things that make humans different'" },
                    explanation: { type: Type.STRING, description: "Bilingual explanation in English" },
                    explanationVi: { type: Type.STRING, description: "Bilingual explanation in Vietnamese" }
                  },
                  required: ["id", "type", "instruction", "questionText", "options", "correctAnswer", "explanation", "explanationVi"]
                }
              }
            },
            required: ["vocab", "keySentences", "ieltsQuestions", "vstepToeflQuestions", "geQuestions"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text received from Gemini API");
      }

      const data = JSON.parse(responseText.trim());
      res.json(data);
    } catch (error: any) {
      console.error("Analysis API Error:", error);
      res.status(500).json({ error: error.message || "Internal server error during text analysis" });
    }
  });

  // API Route: Custom AI Tutor Q&A / Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, passage } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const client = getGeminiClient();
      
      const systemInstruction = `You are an encouraging, expert English ESL tutor (named CEFR Assistant). 
The user is studying this English passage:
---
${passage || "No passage loaded yet."}
---

Your role:
- Answer questions about the vocabulary, grammar, meaning, or themes of this passage.
- Provide explanations in both English and Vietnamese so the user can understand thoroughly.
- If asked, generate quick custom exercises (like Fill in the Blanks, Multiple Choice, or Correct the Error) based on the highlighted B1/B2 vocabulary, and then grade their answers.
- Keep your answers beautifully structured using markdown, utilizing clear headings, bullet points, and highlight blocks.`;

      // Formulate contents structure for chats/generateContent using @google/genai guidelines
      // We map the incoming client-side simple message structures to Gemini contents
      const contents = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ response: response.text });
    } catch (error: any) {
      console.error("Chat API Error:", error);
      res.status(500).json({ error: error.message || "Internal server error during chat" });
    }
  });

  // Serve static assets / Vite dev middleware
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
