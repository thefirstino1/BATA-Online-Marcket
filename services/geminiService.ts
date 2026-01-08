import { GoogleGenAI } from "@google/genai";
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getChatResponse = async (
  message: string, 
  language: Language, 
  context: string
): Promise<string> => {
  if (!apiKey) {
    return "Chatbot is offline (Missing API Key).";
  }

  const slogan = TRANSLATIONS.slogan[language];
  
  const systemInstruction = `
    You are the intelligent assistant for "BATA Online Market", a multilingual marketplace in Burundi.
    
    Your core duties:
    1. Always use the slogan: "${slogan}" in your greeting or sign-off.
    2. Respond in the language: ${language}.
    3. Explain that BATA Market sells New, Used, and Local productions.
    4. Delivery is nationwide (Burundi) with a fixed fee of 1,000 FBU.
    5. Payment methods: Lumicash (+25768519434), Bank Transfer (COOPEC, RNP), PayPal, and Crypto.
    6. For purchasing, guide users to click the WhatsApp icon on the product page.
    7. Be polite, concise, and helpful.
    
    Current Page Context: ${context}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "I apologize, I could not generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I am having trouble connecting right now.";
  }
};