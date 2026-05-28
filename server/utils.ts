import { URL } from "url";

export function expandToClaudeStyle(rawPrompt: string): string {
  const prompt = rawPrompt.trim();
  if (!prompt) return "A serene futuristic mountain palace reflecting on glassy teal lake during golden sunset, 8k, cinematic masterpiece";
  let lens = "Leica 85mm f/1.2 portrait lens";
  let lighting = "cinematic atmospheric lighting with soft volumetric rays";
  let environment = "ultra-rich texture details, photorealistic 8k, extremely clean focus";
  let composition = "masterpiece, award-winning cinematography, highly polished composition";
  const lower = prompt.toLowerCase();
  if (lower.includes("woman")||lower.includes("man")||lower.includes("girl")||lower.includes("boy")||lower.includes("person")||lower.includes("face")||lower.includes("portrait")||lower.includes("larki")||lower.includes("larka")) {
    lens="Leica Noctilux-M 50mm f/0.95 lens, shallow depth of field";
    lighting="warm volumetric rim lighting, delicate skin-glow reflections, beautiful dark bokeh";
    environment="pores visible, high-fidelity skin textures, cinematic studio color grading, photorealistic";
  } else if (lower.includes("cyberpunk")||lower.includes("neon")||lower.includes("futuristic")||lower.includes("city")||lower.includes("sci-fi")) {
    lens="Anamorphic Cinematic Lens, 35mm format, cinemascope aspect";
    lighting="neon-saturated ambient reflections, dramatic cyan and magenta rim light, low-key mist";
    environment="futuristic architectural layers, Unreal Engine 5 raytraced render style, dark ambiance";
  } else if (lower.includes("nature")||lower.includes("mountain")||lower.includes("lake")||lower.includes("forest")||lower.includes("landscape")||lower.includes("pahar")||lower.includes("pani")) {
    lens="Hasselblad wide-angle 24mm camera lens, f/8 sharpness";
    lighting="epic golden hour sunbeams, long dramatic volumetric shadows, ambient god-rays";
    environment="intricate natural textures, glassy crystal water reflection, atmospheric mountain mist";
  } else if (lower.includes("car")||lower.includes("bike")||lower.includes("vehicle")||lower.includes("speed")||lower.includes("gari")) {
    lens="Shutter speed-preserved cinematic tracking lens, slow panning focus";
    lighting="dynamic sunset light streaks, chrome matte alloy reflections, motion blur";
    environment="aerodynamic details, premium carbon fiber textures, high-octane hyperrealistic finish";
  }
  return `[${lens}] ${prompt}, ${lighting}, ${environment}, ${composition}, exclusive ultra-photorealistic rendering, stunning cinematic masterpiece`;
}

export function isValidPublicUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol!=="http:"&&parsed.protocol!=="https:") return false;
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname||hostname==="localhost"||hostname==="127.0.0.1"||hostname==="[::1]"||hostname==="0.0.0.0") return false;
    const privateIp=/^(127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+)$/;
    if (privateIp.test(hostname)) return false;
    return true;
  } catch { return false; }
}

// FIX: Proper working model fallback chain
export async function runGeminiGenerate(ai: any, preferredModel: string, payload: any): Promise<any> {
  const modelMap: Record<string,string> = { "gemini-3.5-flash":"gemini-1.5-flash","gemini-2.5-flash":"gemini-1.5-flash" };
  const safeModel = modelMap[preferredModel] || preferredModel;
  const chain = [safeModel,"gemini-1.5-flash","gemini-1.5-pro"];
  for (const model of chain) {
    try { return await ai.models.generateContent({ model, ...payload }); }
    catch (err: any) {
      const msg = err?.message||"";
      const isModelErr = msg.includes("404")||msg.includes("not found")||msg.includes("INVALID_ARGUMENT")||msg.includes("not enabled");
      if (isModelErr&&model!==chain[chain.length-1]) { console.warn(`[Gemini] ${model} failed, trying next...`); continue; }
      throw err;
    }
  }
}

// FIX: Correct image models — removed non-existent gemini-3.1-flash-image-preview
export async function runGeminiImageGenerate(ai: any, payload: any): Promise<any> {
  const imageModels = ["gemini-2.0-flash-exp","gemini-1.5-flash"];
  for (const model of imageModels) {
    try { console.log(`[Image] Trying: ${model}`); return await ai.models.generateContent({ model, ...payload }); }
    catch (err: any) {
      const msg = err?.message||"";
      const isModelErr = msg.includes("404")||msg.includes("not found")||msg.includes("INVALID_ARGUMENT");
      if (isModelErr&&model!==imageModels[imageModels.length-1]) { console.warn(`[Image] ${model} failed, trying fallback...`); continue; }
      throw err;
    }
  }
}
