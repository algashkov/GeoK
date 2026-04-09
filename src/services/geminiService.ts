import { GoogleGenAI, Type } from "@google/genai";

export interface LocationData {
  name: string;
  lat: number;
  lng: number;
  funFact: string;
  category: string; // e.g., "Country", "City", "River", "Mountain"
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function processNomenclature(input: string): Promise<LocationData[]> {
  if (!input.trim()) return [];

  const prompt = `
    You are a geography teacher for kids. 
    I will give you a list of geographical names (nomenclature). 
    For each item, find its central latitude, longitude, a very short and fun fact for a child, and its category.
    If the item is a large area (like a sea or current), provide coordinates for its approximate center.
    
    List: ${input}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              lat: { type: Type.NUMBER },
              lng: { type: Type.NUMBER },
              funFact: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ["name", "lat", "lng", "funFact", "category"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error processing nomenclature:", error);
    return [];
  }
}
