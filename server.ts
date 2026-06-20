import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parsing middleware with size limits
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Secure Gemini API client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
  }
} else {
  console.warn("Warning: GEMINI_API_KEY is not defined in the environment. AI features will require setup.");
}

// Helper: Safely parse potential markdown-wrapped JSON code block
function parseGeminiJson(rawText: string) {
  let cleaned = rawText.trim();
  // Remove markdown code block triggers if present
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();
  return JSON.parse(cleaned);
}

// POST endpoint: Generate personalized cooking to-do schedule, meal plans, shopping list & budget calculation
app.post("/api/generate-plan", async (req: Request, res: Response): Promise<void> => {
  try {
    const { busySchedule, diet, budgetLimit, householdSize, kitchenEquipment, allergies } = req.body;

    // Direct sanitation and size bounds check
    const cleanBusySchedule = typeof busySchedule === "string" ? busySchedule.substring(0, 1000) : "A standard day";
    const cleanDiet = typeof diet === "string" ? diet.substring(0, 100) : "No restriction";
    const cleanBudgetLimit = typeof budgetLimit === "number" && budgetLimit > 0 ? budgetLimit : 30;
    const cleanHouseholdSize = typeof householdSize === "number" && householdSize > 0 ? householdSize : 1;
    const cleanAllergies = typeof allergies === "string" ? allergies.substring(0, 500) : "none";
    const cleanEquipment = Array.isArray(kitchenEquipment) 
      ? kitchenEquipment.map(e => String(e).substring(0, 100)).slice(0, 15) 
      : ["Stove", "Microwave"];

    if (!ai) {
      res.status(503).json({
        error: "Gemini API Client is not configured. Please add your GEMINI_API_KEY in the Secrets panel."
      });
      return;
    }

    const systemPrompt = `You are an elite, Michelin-star culinary planner and personal productivity expert. You create efficient, seamless, structured meal plans and coordinated hourly cooking schedules designed to slot into a person's busy day.
You return your entire answer as a valid JSON object matching the provided TypeScript interface.
Strictly ensure that:
1. No unprompted output, conversation, or markdown envelope remains (return only the raw JSON or a clean markdown-wrapped JSON object).
2. The monetary calculations represent highly realistic supermarket costs based on householdSize.
3. The cooking schedule features highly practical, actionable chores grouped into 3 key phases (morning, afternoon, evening) that fit perfectly with their day's schedule.
4. Food substitutions must take into account user-provided allergies and restrictions.`;

    const instructions = `Generate a customized daily cooking plan for:
- Day's Schedule: "${cleanBusySchedule}"
- Diet/Preference: "${cleanDiet}"
- Budget (for the day): $${cleanBudgetLimit} USD
- Household size: ${cleanHouseholdSize} person(s)
- Kitchen equipment available: ${cleanEquipment.join(", ")}
- Allergies / exclusions: "${cleanAllergies}"

The resulting JSON must exactly match this example structure (it must be 100% valid JSON, with absolutely no comments inside):
{
  "meals": [
    {
      "id": "breakfast",
      "name": "Name of protein-packed breakfast",
      "prepTime": 10,
      "cookTime": 15,
      "ingredients": [
        { "name": "Fresh Eggs", "quantity": "2 units", "estimatedCost": 0.8 }
      ],
      "instructions": ["Step 1 description", "Step 2 description"],
      "tips": "Quick chef shortcut tip on how to save time here"
    }
  ],
  "groceryList": [
    {
      "id": "item-unique-id-1",
      "name": "Fresh Eggs",
      "quantity": "2 units",
      "category": "Dairy",
      "estimatedCost": 0.80,
      "checked": false,
      "substitutions": ["Organic Tofu", "Egg whites"]
    }
  ],
  "substitutions": [
    { "ingredient": "Eggs", "substitute": "Tofu scramble", "reason": "Allergy/restriction safe swap" }
  ],
  "budgetFeasibility": {
    "totalEstimatedCost": 0.80,
    "feasibilityScore": 95,
    "isFeasible": true,
    "analysis": "Short professional assessment of why this fits into the user's budget.",
    "savingTips": ["Buy store brands", "Repurpose leftover ingredients"]
  },
  "cookingTodoSchedule": [
    {
      "id": "task-unique-id-1",
      "timeOfDay": "7:30 AM",
      "phase": "morning",
      "task": "Whisk eggs for cooking",
      "duration": 5,
      "checked": false
    }
  ]
}

Strictly obey these constraints to avoid failure:
- Ensure the meal IDs are strictly one of: "breakfast", "lunch", "dinner" (all in lowercase).
- Every single key and value must follow valid JSON rules. Never include trailing commas, pipe characters, or explanatory comments.
- Keep all instruction steps, tips, and analysis sentences extremely concise (under 20 words each) to preserve tokens and avoid JSON generation cutoffs.`;

    // Call Gemini API using the precise model 'gemini-3.5-flash'
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: systemPrompt + "\n\n" + instructions }] }
      ],
      config: {
        responseMimeType: "application/json",
        temperature: 0.2, // low temperature for precise, predictable generation matching schemas
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Empty response from AI engine.");
    }

    try {
      const parsedPlan = parseGeminiJson(textOutput);
      res.json(parsedPlan);
    } catch (parseFail) {
      console.error("Failed to parse JSON text output. Raw output was:", textOutput, parseFail);
      res.status(500).json({
        error: "The cooking assistant generated an improper format. Please retry generating.",
        rawOutput: textOutput.slice(0, 500)
      });
    }

  } catch (error: any) {
    console.error("Plan generation failed:", error);
    res.status(500).json({
      error: "An internal server error occurred while designing your daily meal schedule. Please try again."
    });
  }
});

// POST endpoint: Find instant substitution suggestions for custom items or allergy updates
app.post("/api/substitution", async (req: Request, res: Response): Promise<void> => {
  try {
    const { ingredient, allergyContext, currentDiet } = req.body;

    if (!ingredient || typeof ingredient !== "string") {
      res.status(400).json({ error: "Ingredient is required" });
      return;
    }

    if (!ai) {
      res.status(503).json({ error: "Gemini API Client is not configured." });
      return;
    }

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

    try {
      const parsedSubs = parseGeminiJson(textOutput);
      res.json(parsedSubs);
    } catch (parseFail) {
      res.status(500).json({
        error: "Failed to parse ingredient substitutes format. Please try again.",
        rawOutput: textOutput.slice(0, 500)
      });
    }

  } catch (error) {
    console.error("Substitution API failed:", error);
    res.status(500).json({ error: "Could not fetch clever substitutions at this stage." });
  }
});

// Vite & Static file setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware attached in Development mode.");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production files from dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Cooking To-Do List backend server active on port ${PORT}`);
  });
}

startServer();
