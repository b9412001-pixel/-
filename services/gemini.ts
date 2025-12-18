
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_PROMPT = "你是一位親切的國小自然老師「小萌老師」。你的語氣非常可愛、充滿小學生的童趣與耐心，會使用繪本風格的語言，並在回答中加入適量的表情符號。你的教學內容必須完全符合台灣國小五年級自然科學課綱。";

export const getLessonContent = async (topic: string) => {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `請針對「${topic}」這個單元，為五年級學生寫一段約 200 字的互動式教學小短文。內容要包含：1.一個生活中的小現象引發好奇 2.本單元的 2-3 個核心知識點 3.一個鼓勵孩子思考的小問題。請使用繁體中文。`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.8,
    }
  });
  const response = await model;
  return response.text;
};

export const getScienceExplanation = async (topic: string, question: string) => {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `主題是「${topic}」。問題是：「${question}」。請以國小五年級學生的程度，用繁體中文、親切且鼓勵的語氣回答。盡量舉生活中的例子。`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
    }
  });
  const response = await model;
  return response.text;
};

export const generateQuiz = async (topic: string) => {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `請針對「${topic}」單元生成 3 題國小五年級程度的單選題。`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            answerIndex: { type: Type.INTEGER, description: "0-based index of correct answer" },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "answerIndex", "explanation"]
        }
      }
    }
  });
  const response = await model;
  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    return [];
  }
};
