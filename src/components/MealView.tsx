import React, { useState } from "react";
import { Meal } from "../types";
import { Clock, Utensils, Flame, Sparkles, Check, ChevronRight } from "lucide-react";

interface MealViewProps {
  meals: Meal[];
  householdSize: number;
}

export default function MealView({ meals, householdSize }: MealViewProps) {
  const [activeTab, setActiveTab] = useState<"breakfast" | "lunch" | "dinner">("breakfast");

  const sortedMeals = [...meals].sort((a, b) => {
    const order = { breakfast: 0, lunch: 1, dinner: 2 };
    return order[a.id] - order[b.id];
  });

  const activeMeal = sortedMeals.find((m) => m.id === activeTab) || sortedMeals[0];

  const getMealHeaderLabel = (id: string) => {
    switch (id) {
      case "breakfast": return "🥐 Morning Fuel";
      case "lunch": return "🥗 Midday Meal";
      case "dinner": return "🍲 Night Feast";
      default: return "Food";
    }
  };

  const getPhaseColor = (id: string) => {
    switch (id) {
      case "breakfast": return "from-amber-500 to-orange-400";
      case "lunch": return "from-cyan-500 to-emerald-400";
      case "dinner": return "from-indigo-600 to-purple-500";
      default: return "from-slate-600 to-slate-500";
    }
  };

  const getPhaseTextClass = (id: string) => {
    switch (id) {
      case "breakfast": return "text-amber-600";
      case "lunch": return "text-cyan-600";
      case "dinner": return "text-indigo-600";
      default: return "text-slate-600";
    }
  };

  return (
    <div className="space-y-6" id="meal-recipe-dashboard">
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-100 bg-white p-2 rounded-2xl shadow-sm gap-1.5">
        {sortedMeals.map((meal) => {
          const isSelected = activeTab === meal.id;
          return (
            <button
              key={meal.id}
              type="button"
              onClick={() => setActiveTab(meal.id as any)}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 border cursor-pointer ${
                isSelected
                  ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-900/10"
                  : "bg-white border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <span>{getMealHeaderLabel(meal.id)}</span>
            </button>
          );
        })}
      </div>

      {activeMeal && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id={`recipe-card-${activeMeal.id}`}>
          {/* Left Column: Recipe detail Overview & ingredients */}
          <div className="md:col-span-5 space-y-6">
            <div className={`p-6 rounded-3xl bg-gradient-to-br ${getPhaseColor(activeMeal.id)} text-white space-y-4 shadow-xl relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-12 -translate-y-12"></div>
              
              <div className="inline-block bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase">
                Step-By-Step Menu Recipe
              </div>

              <h2 className="text-2xl font-bold tracking-tight leading-snug">{activeMeal.name}</h2>

              {/* Cooking stats info */}
              <div className="flex items-center gap-4 text-xs font-medium pt-2">
                <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1.5 rounded-xl">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Prep: {activeMeal.prepTime}m</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1.5 rounded-xl">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Cook: {activeMeal.cookTime}m</span>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 text-xs">
                Sized appropriately for <span className="font-bold underline">{householdSize} person(s)</span>.
              </div>
            </div>

            {/* Ingredients detail list */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-slate-600" />
                <span>Required Sized Ingredients</span>
                <span className="text-[10px] font-normal text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 ml-auto">
                  Est. Store Prices
                </span>
              </h3>

              <div className="divide-y divide-slate-100">
                {activeMeal.ingredients.map((ing, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2.5 text-xs text-slate-700">
                    <div>
                      <span className="font-bold text-slate-900">{ing.quantity}</span>
                      <span className="ml-2">{ing.name}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-500">${ing.estimatedCost.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Cooking operations */}
          <div className="md:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">
                Culinary Instructions
              </h3>

              <div className="space-y-4">
                {activeMeal.instructions.map((step, idx) => (
                  <div key={idx} className="flex gap-4 items-start group">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 shadow-sm group-hover:scale-105 transition-transform ${
                      activeTab === "breakfast" ? "bg-amber-50 text-amber-600 border border-amber-200" :
                      activeTab === "lunch" ? "bg-cyan-50 text-cyan-600 border border-cyan-200" :
                      "bg-indigo-50 text-indigo-600 border border-indigo-200"
                    }`}>
                      {idx + 1}
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600 pt-0.5 font-medium">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Chef Secrets Tips Card */}
            {activeMeal.tips && (
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className={`w-4 h-4 ${getPhaseTextClass(activeMeal.id)}`} />
                  <span>Chef's Prep Tips</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  "{activeMeal.tips}"
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
