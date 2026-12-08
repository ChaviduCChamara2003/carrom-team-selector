import { GoogleGenAI } from "@google/genai";
import { Player } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function editPlayerAvatar(imageBase64: string, prompt: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              data: imageBase64.split(",")[1],
              mimeType: "image/png",
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error editing image with Gemini:", error);
    return null;
  }
}

export async function getTeamAdvice(players: Player[]): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    return "The Gemini API key is not configured. Please ensure it is set in your environment variables.";
  }
  try {
    const playerStats = players.map(p => `${p.name}: ${p.points} pts, ${p.boardPoints} board pts, ${p.wins}W-${p.draws}D-${p.losses}L`).join("\n");
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an expert Carrom coach. Based on the following player stats, recommend the best 8 players for a competitive team. For each recommended player, provide a very brief 1-sentence tactical reason why they were chosen. Finally, give a 2-sentence overall team strategy.
      
      Player Stats:
      ${playerStats}`,
    });
    return response.text || "No advice available at the moment.";
  } catch (error) {
    console.error("Gemini AI Advice Error:", error);
    return "The AI is currently unavailable or the request failed. Please ensure you have at least 8 players with match history and try again.";
  }
}
