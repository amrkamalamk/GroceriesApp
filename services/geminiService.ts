import { GoogleGenAI, Type } from "@google/genai";
import { GroceryItem } from "../types";

const parseShoppingList = async (input: string): Promise<Partial<GroceryItem>[]> => {
  if (!input.trim()) return [];

  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key is missing");
      return [];
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract grocery items from this text into a list. 
      For each item, try to identify:
      - name (string)
      - count (number, default 1)
      - price (number, per unit cost if mentioned, otherwise 0)
      - weight (number, per unit weight if mentioned, otherwise 0. Convert to a common unit like lbs/kg abstractly if possible, or just the number value).
      
      Input text: "${input}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              count: { type: Type.NUMBER },
              price: { type: Type.NUMBER },
              weight: { type: Type.NUMBER },
            },
            required: ["name", "count"],
          },
        },
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      return parsed;
    }
    return [];
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export { parseShoppingList };
