import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const editImageWithGemini = async (
  base64Image: string,
  prompt: string
): Promise<string> => {
  try {
    // Determine mimeType (simple assumption for this demo, usually jpeg or png)
    // The base64 string usually comes with prefix "data:image/png;base64,...", we need to strip it for the API
    const match = base64Image.match(/^data:(image\/[a-z]+);base64,(.+)$/);
    
    let mimeType = 'image/jpeg';
    let cleanBase64 = base64Image;

    if (match) {
      mimeType = match[1];
      cleanBase64 = match[2];
    } else {
        // Fallback or error if format is unexpected, but we'll try raw
        cleanBase64 = base64Image;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType,
            },
          },
        ],
      },
    });

    // Check for inline data (image) response
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
        for (const part of candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
    }
    
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini Image Edit Error:", error);
    throw error;
  }
};