import { GoogleGenAI } from "@google/genai";

// Helper: Safely parse potential markdown-wrapped JSON code block
function parseGeminiJson(rawText: string) {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  return JSON.parse(cleaned.trim());
}

export default async function handler(req: any, res: any) {
  // Only allow POST requests on API routes for security
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { ingredient, allergyContext, currentDiet } = req.body;

    if (!ingredient || typeof ingredient !== "string") {
      return res.status(400).json({ error: "Ingredient is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "GEMINI_API_KEY environment variable is missing on Vercel. Please add it to your Project Settings under Environment Variables."
      });
    }

    const ai = new GoogleGenAI({ apiKey: apiKey });

    const cleanIngredient = ingredient.substring(0, 100);
    const cleanAllergy = typeof allergyContext === "string" ? allergyContext.substring(0, 200) : "none";
    const cleanDiet = typeof currentDiet === "string" ? currentDiet.substring(0, 100) : "none";

    const prompt = `You are a professional substitutions chef. Suggest 3 high-quality, practical alternatives for "${cleanIngredient}".
Take into account:
- Allergen warning / context: "${cleanAllergy}"
- Diet restriction: "${cleanDiet}"

Return your output as a raw JSON array matching this shape:
[
  { "substitute": "Name of option 1", "reason": "Why this works, its flavor profile, and budget efficiency" },
  { "substitute": "Name of option 2", "reason": "Why this works, its flavor profile, and budget efficiency" },
  { "substitute": "Name of option 3", "reason": "Why this works, its flavor profile, and budget efficiency" }
]
Only output the JSON block, with no envelope, markdown formatting, or preamble.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Empty substitution response.");
    }

    const parsedSubs = parseGeminiJson(textOutput);
    return res.status(200).json(parsedSubs);

  } catch (error: any) {
    console.error("Vercel Serverless substitution failed:", error);
    return res.status(500).json({ error: "Could not fetch clever substitutions at this stage." });
  }
}
