
import { GoogleGenAI, Type } from "@google/genai";
import { KnowledgeArea } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuestion = async (knowledgeArea: KnowledgeArea) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Hãy tạo 1 câu hỏi trắc nghiệm ôn thi chứng chỉ CBAP (BABOK v3) cho mảng kiến thức: ${knowledgeArea}. 
    Câu hỏi cần có tình huống thực tế, 4 lựa chọn, đáp án đúng và giải thích chi tiết tại sao các phương án khác sai. 
    Trả về dưới dạng JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          content: { type: Type.STRING },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          correctAnswer: { type: Type.INTEGER, description: "Index of correct option (0-3)" },
          explanation: { type: Type.STRING }
        },
        required: ["content", "options", "correctAnswer", "explanation"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const analyzeSystemLogs = async (logs: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Phân tích nhật ký hoạt động hệ thống sau và tìm ra các điểm bất thường hoặc đề xuất bảo mật: \n${logs}`,
  });
  return response.text;
};
