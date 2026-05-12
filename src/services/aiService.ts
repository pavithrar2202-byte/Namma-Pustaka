import { GoogleGenAI } from "@google/genai";
import { Book } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getBookRecommendations(history: string[], allBooks: Book[]) {
  try {
    const bookList = allBooks.map(b => `${b.title} (${b.category})`).join(", ");
    const prompt = `Based on these books I liked: ${history.join(", ")}. 
    Please recommend 3 books from the following available library catalog: ${bookList}. 
    Return the result as a simple array of book titles that exist in the catalog. 
    Format: JSON array of strings.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI Error:", error);
    return [];
  }
}

export async function generateBookSummaryKannada(title: string, description: string) {
  try {
    const prompt = `Translate and summarize the following book description into a beautiful, encouraging Kannada paragraph for rural students. 
    Book Title: ${title}
    Description: ${description}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "";
  }
}
