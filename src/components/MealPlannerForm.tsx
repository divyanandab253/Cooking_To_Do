import React, { useState } from "react";
import { UserInputs } from "../types";
import { ChefHat, Sparkles, Clock, AlertTriangle, Users, DollarSign, Activity } from "lucide-react";
import { motion } from "motion/react";

interface MealPlannerFormProps {
  onSubmit: (inputs: UserInputs) => void;
  loading: boolean;
  error: string | null;
}

const PRESETS = [
  {
    title: "Busy Day (Meetings 9-6)",
    desc: "Back-to-back work, need 15-minute quick lunches & prep-ahead dinner."
  },
  {
    title: "Relaxed Weekend",
    desc: "Slow-paced day with time for rewarding oven baking or family cooking."
  },
  {
    title: "Active Workout Day",
    desc: "High protein dinner, fast snacks, pre-workout lunch with minimum cleanup."
  },
  {
    title: "Budget Grocery Challenge",
    desc: "Focusing on using cheap pantry staples and maximizing left-over ingredients."
  }
];

const DIETS = [
  { value: "Omnivore", label: "Omnivore / No restrictions" },
  { value: "Vegetarian", label: "Vegetarian" },
  { value: "Vegan", label: "Vegan" },
  { value: "Gluten-Free", label: "Gluten-Free" },
  { value: "Keto", label: "Keto / Low-Carb" },
  { value: "Dairy-Free", label: "Dairy-Free" }
];

const APPLIANCES = ["Stove", "Oven", "Air Fryer", "Microwave", "Slow Cooker", "Toaster", "Blender"];

export default function MealPlannerForm({ onSubmit, loading, error }: MealPlannerFormProps) {
  const [busySchedule, setBusySchedule] = useState("");
  const [diet, setDiet] = useState("Omnivore");
  const [budgetLimit, setBudgetLimit] = useState(30);
  const [householdSize, setHouseholdSize] = useState(1);
  const [allergies, setAllergies] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(["Stove", "Microwave"]);

  const [loadingStep, setLoadingStep] = useState(0);

  React.useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }
    const steps = [
      "Consulting the Michelin-star database...",
      "Scouting seasonal supermarket prices...",
      "Structuring breakfast, lunch, and dinner plans...",
      "Writing ingredient safety swaps...",
      "Mapping out your cooking timeline to fit perfectly..."
    ];
    
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 2800);

    return () => clearInterval(interval);
  }, [loading]);

  const handleEquipmentToggle = (appliance: string) => {
    setSelectedEquipment(prev =>
      prev.includes(appliance)
        ? prev.filter(item => item !== appliance)
        : [...prev, appliance]
    );
  };

  const handlePresetSelect = (desc: string) => {
    setBusySchedule(desc);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!busySchedule.trim()) return;
    onSubmit({
      busySchedule,
      diet,
      budgetLimit,
      householdSize,
      kitchenEquipment: selectedEquipment,
      allergies: allergies.trim() || "none"
    });
  };

  const stepTexts = [
    "Consulting the Michelin-star database...",
    "Scouting seasonal supermarket prices...",
    "Structuring breakfast, lunch, and dinner plans...",
    "Writing ingredient safety swaps...",
    "Mapping out your cooking timeline to fit perfectly..."
  ];

  return (
    <div className="w-full max-w-3xl mx-auto bg-white border border-slate-100 rounded-3xl shadow-xl overflow-hidden md:grid md:grid-cols-12" id="planner-form-card">
      <div className="md:col-span-4 bg-slate-900 p-8 text-white flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-cyan-500/20 text-cyan-400 mb-6">
            <ChefHat className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Smart Cooking</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Generate custom recipes and atomic tasks timed precisely with your agenda, grocery budgets, and pantry items.
          </p>
        </div>

        <div className="mt-8 space-y-4 text-xs text-slate-400 border-t border-slate-800 pt-6">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
            <span>No more waste. Sized to you.</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
            <span>Dynamic substitution safety</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
            <span>Realistic price estimation</span>
          </div>
        </div>
      </div>

      <div className="md:col-span-8 p-8">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center py-12 text-center" id="form-loading-state">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
              className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full mb-6"
            />
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Creating Your Cooking Plan</h3>
            <div className="h-6">
              <motion.p
                key={loadingStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-sm font-medium text-cyan-600"
              >
                {stepTexts[loadingStep]}
              </motion.p>
            </div>
            <p className="text-xs text-slate-400 mt-6 max-w-sm">
              We leverage Gemini Generative AI to design a low-waste pantry map aligned with your pocketbook and schedule.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl p-4 flex gap-3 items-start" id="form-error-toast">
                <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600" />
                <div>
                  <span className="font-semibold text-rose-900">Plan Generation Error</span>
                  <p className="text-xs mt-1 text-rose-700">{error}</p>
                </div>
              </div>
            )}

            {/* Step 1: Day Agenda */}
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1" htmlFor="busyScheduleInput">
                What does your day look like? <span className="text-rose-500">*</span>
              </label>
              <p className="text-xs text-slate-500 mb-3">
                Include busy hours or tasks (e.g. \"Gym in evening\", \"Working late till 7\"). We construct safe timelines surrounding this.
              </p>
              <textarea
                id="busyScheduleInput"
                required
                rows={3}
                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                placeholder="Example: Back to back work web conferences 9 to 5, going to high impact zumba class at 6pm. Need easy morning prep."
                value={busySchedule}
                onChange={(e) => setBusySchedule(e.target.value)}
              />
              
              <div className="mt-3">
                <span className="text-xs font-semibold text-slate-500 block mb-2">Quick Presets:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePresetSelect(p.desc)}
                      className="text-left p-2.5 border border-slate-100 rounded-xl bg-slate-50 hover:bg-slate-100 hover:border-slate-200 transition text-xs"
                    >
                      <span className="font-bold text-slate-700 block mb-0.5">{p.title}</span>
                      <span className="text-slate-500 line-clamp-1">{p.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Grid for Diet and Household */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2" htmlFor="dietSelect">
                  Dietary Protocol
                </label>
                <select
                  id="dietSelect"
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  value={diet}
                  onChange={(e) => setDiet(e.target.value)}
                >
                  {DIETS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2" htmlFor="householdInput">
                  Household Meals Count
                </label>
                <div className="flex items-center gap-3">
                  {[1, 2, 4, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setHouseholdSize(num)}
                      className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition ${
                        householdSize === num
                          ? "bg-cyan-500 border-cyan-500 text-white shadow-md shadow-cyan-500/10"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{num} {num === 1 ? "Person" : "People"}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Budget Limit Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-800" htmlFor="budgetSlider">
                  Daily Grocery Budget Cap
                </label>
                <span className="text-lg font-bold text-cyan-600 flex items-center gap-0.5">
                  <DollarSign className="w-4.5 h-4.5" />
                  {budgetLimit}
                </span>
              </div>
              <input
                id="budgetSlider"
                type="range"
                min="10"
                max="120"
                step="5"
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(Number(e.target.value))}
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1.5">
                <span>$10 (Frugal / Pantry heavy)</span>
                <span>$60 (Moderate standard)</span>
                <span>$120 (Abundant gourmet)</span>
              </div>
            </div>

            {/* Kitchen Tools / Appliances */}
            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-2">
                Available Kitchen Appliances
              </span>
              <div className="flex flex-wrap gap-2">
                {APPLIANCES.map((appliance) => {
                  const active = selectedEquipment.includes(appliance);
                  return (
                    <button
                      key={appliance}
                      type="button"
                      onClick={() => handleEquipmentToggle(appliance)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                        active
                          ? "bg-slate-900 border-slate-900 text-cyan-400"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {appliance}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Allergies and Exclusions */}
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1" htmlFor="allergiesInput">
                Allergies & Intolerances
              </label>
              <input
                id="allergiesInput"
                type="text"
                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                placeholder="Example: tree nuts, celiac gluten risk, soy sauce, seafood"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
              />
              <p className="text-[11px] text-slate-400 mt-1">
                We'll dynamically map alternative substitutions for matches in recipes.
              </p>
            </div>

            <button
              type="submit"
              disabled={!busySchedule.trim()}
              className={`w-full py-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 shadow-lg transition duration-200 ${
                !busySchedule.trim()
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-700 hover:to-teal-600 shadow-cyan-500/10 cursor-pointer hover:scale-[1.01]"
              }`}
              id="generate-plan-submit-btn"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>Draft Cooking Schedule & Meal Map</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
