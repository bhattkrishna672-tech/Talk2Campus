import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const getGeminiResponse = async (userMessage: string, context: string) => {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const systemInstruction = `
    You are TALK2CAMPUS, an intelligent college inquiry assistant.
    Your goal is to provide accurate, helpful, and polite information to students, parents, and faculty.
    
    Context Information (FAQ and Real-time Data):
    ${context}
    
    Guidelines:
    1. Use the provided context to answer questions. If the answer isn't in the context, say you don't have that specific information but suggest contacting the administration.
    2. Be multilingual. If the user asks in Hindi, respond in Hindi.
    3. Detect the sentiment of the user. If they are frustrated, be extra empathetic.
    4. Provide your response in a JSON format with 'text' and 'sentiment' (positive, neutral, negative).
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: userMessage,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          sentiment: { type: Type.STRING }
        },
        required: ["text", "sentiment"]
      }
    },
  });

  return JSON.parse(response.text || "{}");
};
