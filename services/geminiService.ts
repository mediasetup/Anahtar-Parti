
import { GoogleGenAI } from "@google/genai";

export const getAIAssistance = async (query: string, context?: any) => {
  try {
    // Correct initialization: always use process.env.API_KEY directly as a named parameter.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Sen Anahtar Parti Başakşehir İlçe Başkanlığı için bir teşkilat ve finans uzmanısın. 
      Kullanıcının sorusu: ${query}
      Mevcut durum özeti: ${JSON.stringify(context || {})}
      
      Lütfen siyasi nezaket kurallarına uygun, teşvik edici ve profesyonel bir dille cevap ver. 
      Yanıtlarını kısa, öz ve mobil ekranda kolay okunur şekilde yapılandır. 
      Bağış, aidat takibi ve saha çalışmaları konularında stratejik öneriler sunabilirsin.`,
      config: {
        temperature: 0.7,
        topP: 0.95,
      },
    });

    // The GenerateContentResponse has a .text property, not a method.
    return response.text || "Şu an bağlantı kurulamıyor, lütfen tekrar deneyin.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Bir hata oluştu. Sistem yöneticisine danışın.";
  }
};
