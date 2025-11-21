import { GoogleGenAI } from "@google/genai";
import { ViewType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Strips the data:image/...;base64, prefix from a base64 string
 */
const cleanBase64 = (base64: string): string => {
  return base64.split(',')[1] || base64;
};

export const generateCharacterView = async (
  base64Image: string,
  mimeType: string,
  view: ViewType
): Promise<string> => {
  const cleanedBase64 = cleanBase64(base64Image);

  // Updated prompts to be more generic and focused on structural consistency for a turnaround sheet
  const prompt = view === 'Side'
    ? "Generate a technical side view (profile) of the character shown in this image for a character turnaround sheet. The character should be facing to the right. Strictly maintain the same art style, proportions, facial features, clothing details, and color palette as the reference. The background should be solid white. Ensure the full body is visible from head to toe, do not crop."
    : "Generate a technical back view of the character shown in this image for a character turnaround sheet. The character should be facing away from the viewer. Strictly maintain the same art style, proportions, clothing details, color palette, and hairstyle details as the reference. The background should be solid white. Ensure the full body is visible from head to toe, do not crop.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanedBase64,
              mimeType: mimeType,
            },
          },
          { text: prompt },
        ],
      },
    });

    // Iterate through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData && part.inlineData.data) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error(`Failed to generate ${view} view:`, error);
    throw error;
  }
};