import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import Replicate from "replicate";
import dotenv from "dotenv";

dotenv.config();

export function getOpenAIClient(): OpenAI | null {
  const key = process.env.OPENAI_API_KEY;
  if (!key || key === "MY_OPENAI_API_KEY" || key === "") return null;
  if (key.trim().startsWith("AIzaSy")) {
    console.log("[OpenAI Client] Google key detected in OPENAI_API_KEY - ignoring.");
    return null;
  }
  return new OpenAI({ apiKey: key.trim() });
}

export function getGeminiClient(): GoogleGenAI | null {
  let key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY" || key === "") {
    const backupKey = process.env.OPENAI_API_KEY;
    if (backupKey && backupKey.trim().startsWith("AIzaSy")) {
      console.log("[Gemini Client] Auto-routing Gemini Key from OPENAI_API_KEY.");
      key = backupKey;
    } else {
      console.log("[Gemini Client] No API key found - simulation fallback active.");
      return null;
    }
  }
  return new GoogleGenAI({ apiKey: key.trim() });
}

export function getReplicateClient(): Replicate | null {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token || token === "YOUR_TOKEN" || token === "") return null;
  return new Replicate({ auth: token.trim() });
}
