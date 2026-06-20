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

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "GEMINI_API_KEY environment variable is missing on Vercel. Please add it to your Project Settings under Environment Variables."
      });
    }

    const ai = new GoogleGenAI({ apiKey: apiKey });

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

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: systemPrompt + "\n\n" + instructions }] }
      ],
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Empty response from AI engine.");
    }

    const parsedPlan = parseGeminiJson(textOutput);
    return res.status(200).json(parsedPlan);

  } catch (error: any) {
    console.error("Vercel Serverless generate-plan failed:", error);
    return res.status(500).json({
      error: "An internal server error occurred while designing your daily meal schedule. Please try again."
    });
  }
}
