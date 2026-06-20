import React, { useState } from "react";
import { BudgetFeasibility, GroceryItem } from "../types";
import { Coins, ThumbsUp, AlertTriangle, HelpCircle, Sparkles, Plus, TrendingDown, Check } from "lucide-react";

interface BudgetViewProps {
  feasibility: BudgetFeasibility;
  budgetLimit: number;
  groceryList: GroceryItem[];
  onAdjustSourcingFactor: (multiplier: number, mode: string) => void;
}

export default function BudgetView({
  feasibility,
  budgetLimit,
  groceryList,
  onAdjustSourcingFactor
}: BudgetViewProps) {
  const [sourcingMode, setSourcingMode] = useState<"standard" | "budget" | "premium">("standard");

  const handleSourcingChange = (mode: "standard" | "budget" | "premium") => {
    setSourcingMode(mode);
    switch (mode) {
      case "budget":
        onAdjustSourcingFactor(0.75, "Budget - Bulk & Store Brands");
        break;
      case "premium":
        onAdjustSourcingFactor(1.35, "Premium - Specialty & Organic Brands");
        break;
      default:
        onAdjustSourcingFactor(1.0, "Standard - Typical Grocery Outlets");
        break;
    }
  };

  const actualRawTotal = groceryList.reduce((sum, item) => sum + item.estimatedCost, 0);
  
  // Calculate specific multiplier display details
  const getMultiplier = () => {
    if (sourcingMode === "budget") return 0.75;
    if (sourcingMode === "premium") return 1.35;
    return 1.0;
  };

  const adjustedTotal = actualRawTotal * getMultiplier();
  const feasibilityPercentage = Math.min(100, Math.max(0, Math.round(((budgetLimit - adjustedTotal) / budgetLimit) * 100)));

  // Score meter background classes
  const getScoreColorClass = (score: number) => {
    if (score >= 70) return "text-emerald-500 bg-emerald-50 border-emerald-100";
    if (score >= 40) return "text-amber-500 bg-amber-50 border-amber-100";
    return "text-rose-500 bg-rose-50 border-rose-100";
  };

  return (
    <div className="space-y-6" id="budget-feasibility-audit">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Card: Dynamic Feasibility Meter */}
        <div className="md:col-span-5 bg-white border border-slate-100 shadow-sm rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900">Budget Feasibility Audit</h3>
            <p className="text-xs text-slate-400">Comparing ingredient supermarket totals against your cap.</p>
          </div>

          <div className="flex flex-col items-center justify-center py-6 text-center">
            {/* Simple Dynamic Radial Score Indicator */}
            <div className="relative w-36 h-36 flex items-center justify-center mb-4">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  className="stroke-slate-100 fill-none"
                  strokeWidth="10"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="60"
                  className={`fill-none transition-all duration-500 ${
                    adjustedTotal <= budgetLimit ? "stroke-emerald-500" : "stroke-rose-500"
                  }`}
                  strokeWidth="10"
                  strokeDasharray={377}
                  strokeDashoffset={377 - (377 * Math.min(100, Math.max(0, Math.round((budgetLimit / Math.max(1, adjustedTotal)) * 100)))) / 100}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-extrabold font-mono text-slate-800">
                  ${adjustedTotal.toFixed(2)}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  Est. Basket
                </span>
              </div>
            </div>

            <div className={`px-4 py-2 rounded-full border text-xs font-bold ${
              adjustedTotal <= budgetLimit 
                ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                : "bg-rose-50 text-rose-700 border-rose-200"
            }`}>
              {adjustedTotal <= budgetLimit ? "✓ Comfortably Feasible" : "⚠ Over Budget Limit"}
            </div>
          </div>

          {/* Simple Grid of stats */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-50 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
              <span className="text-slate-400 block mb-0.5">Your Daily Cap</span>
              <span className="font-bold text-slate-800 font-mono text-sm">${budgetLimit.toFixed(2)}</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
              <span className="text-slate-400 block mb-0.5">Sourcing Strategy</span>
              <span className="font-bold text-slate-800 text-xs line-clamp-1 truncate capitalize">{sourcingMode} grade</span>
            </div>
          </div>
        </div>

        {/* Right Card: Interactive Grocery Sourcing Philosopher */}
        <div className="md:col-span-7 bg-white border border-slate-100 shadow-sm rounded-2xl p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900">Sourcing Strategy Simulation</h3>
            <p className="text-xs text-slate-400">Toggle alternative buying habits to witness instant financial variations.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* White-Label saver */}
            <button
              type="button"
              onClick={() => handleSourcingChange("budget")}
              className={`p-4 rounded-xl border text-left transition relative cursor-pointer ${
                sourcingMode === "budget"
                  ? "border-emerald-500 bg-emerald-50/20 text-emerald-950 shadow-md"
                  : "border-slate-150 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {sourcingMode === "budget" && (
                <div className="absolute top-3 right-3 bg-emerald-500 text-white rounded-full p-0.5">
                  <Check className="w-3 h-3" />
                </div>
              )}
              <TrendingDown className="w-5 h-5 text-emerald-500 mb-2" />
              <span className="text-xs font-bold block mb-1">White-Label Basic</span>
              <span className="text-[10px] text-slate-500 leading-normal block">
                Generic store labels, bulk grains, supermarket coupon matching. Save ~25%
              </span>
            </button>

            {/* Standard regional */}
            <button
              type="button"
              onClick={() => handleSourcingChange("standard")}
              className={`p-4 rounded-xl border text-left transition relative cursor-pointer ${
                sourcingMode === "standard"
                  ? "border-cyan-500 bg-cyan-50/20 text-cyan-950 shadow-md"
                  : "border-slate-150 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {sourcingMode === "standard" && (
                <div className="absolute top-3 right-3 bg-cyan-500 text-white rounded-full p-0.5">
                  <Check className="w-3 h-3" />
                </div>
              )}
              <Coins className="w-5 h-5 text-cyan-500 mb-2" />
              <span className="text-xs font-bold block mb-1">Regional Standard</span>
              <span className="text-[10px] text-slate-500 leading-normal block">
                Typical grocery brands and regular priced local supermarket layouts. Baseline
              </span>
            </button>

            {/* Premium organic */}
            <button
              type="button"
              onClick={() => handleSourcingChange("premium")}
              className={`p-4 rounded-xl border text-left transition relative cursor-pointer ${
                sourcingMode === "premium"
                  ? "border-amber-500 bg-amber-50/20 text-amber-950 shadow-md"
                  : "border-slate-150 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {sourcingMode === "premium" && (
                <div className="absolute top-3 right-3 bg-amber-500 text-white rounded-full p-0.5">
                  <Check className="w-3 h-3" />
                </div>
              )}
              <Sparkles className="w-5 h-5 text-amber-500 mb-2" />
              <span className="text-xs font-bold block mb-1">Premium Organic</span>
              <span className="text-[10px] text-slate-400 leading-normal block">
                Grass fed proteins, fully organic options, boutique artisanal stores. +35% cost
              </span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed">
            <span className="font-bold text-slate-800 block mb-1">Interactive Sourcing Advice:</span>
            {sourcingMode === "budget" && (
              <span>Excellent choice! To achieve this 25% discount, choose generic grocery brands (like Great Value, 365, or Kirkland) and purchase grains in self-serve bulk dispensers. Keep an eye out for regional price match circulars.</span>
            )}
            {sourcingMode === "standard" && (
              <span>Your meal recipe outputs are calculated strictly with typical supermarket prices. Solid average, suitable for standard middle-tier department supermarkets.</span>
            )}
            {sourcingMode === "premium" && (
              <span className="text-amber-800">Note: Selecting organic or artisan imports adds a premium cost of ~35%. If your actual cap is narrow, consider blending high-value organic items (meat, greens) with standard store staples.</span>
            )}
          </div>
        </div>
      </div>

      {/* Saving tips custom advice */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 space-y-4">
        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ThumbsUp className="w-4.5 h-4.5 text-emerald-500" />
          <span>Intelligent Cost-Cutting Recommendations</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {feasibility.savingTips.map((tip, idx) => (
            <div key={idx} className="flex gap-3 items-start text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
              <span className="w-5 h-5 rounded-lg bg-teal-50 text-teal-600 border border-teal-100 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
