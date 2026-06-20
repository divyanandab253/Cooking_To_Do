import React, { useState } from "react";
import { GroceryItem } from "../types";
import { ShoppingCart, Plus, CheckCircle, Circle, HelpCircle, Sparkles, Loader2, RefreshCw, X, AlertCircle } from "lucide-react";

interface GroceryViewProps {
  groceryList: GroceryItem[];
  onToggleItem: (id: string) => void;
  onAddItem: (item: Omit<GroceryItem, "id" | "checked" | "substitutions">) => void;
  onSubstituteItemName: (id: string, newName: string) => void;
  dietContext: string;
  allergyContext: string;
}

export default function GroceryView({
  groceryList,
  onToggleItem,
  onAddItem,
  onSubstituteItemName,
  dietContext,
  allergyContext
}: GroceryViewProps) {
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Pantry");
  const [newItemCost, setNewItemCost] = useState(2.5);

  const [activeSubItem, setActiveSubItem] = useState<GroceryItem | null>(null);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [subSuggestions, setSubSuggestions] = useState<Array<{ substitute: string; reason: string }>>([]);
  const [subError, setSubError] = useState<string | null>(null);

  const categories = ["Produce", "Pantry", "Meat & Seafood", "Dairy", "Bakery", "Grains & Rice", "Miscellaneous"];

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    onAddItem({
      name: newItemName.trim(),
      quantity: newItemQty.trim() || "1 unit",
      category: newItemCategory,
      estimatedCost: Number(newItemCost) || 0
    });

    setNewItemName("");
    setNewItemQty("");
  };

  const handleFetchSubstitutions = async (item: GroceryItem) => {
    setActiveSubItem(item);
    setLoadingSubs(true);
    setSubError(null);
    setSubSuggestions([]);

    try {
      const res = await fetch("/api/substitution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredient: item.name,
          allergyContext: allergyContext,
          currentDiet: dietContext
        })
      });

      if (!res.ok) {
        throw new Error("Could not fetch options. Server response was offline.");
      }

      const data = await res.json();
      if (Array.isArray(data)) {
        setSubSuggestions(data);
      } else {
        throw new Error("Improper response format");
      }
    } catch (err: any) {
      setSubError(err?.message || "Something went wrong.");
    } finally {
      setLoadingSubs(false);
    }
  };

  const handleApplySubstitute = (id: string, newName: string) => {
    onSubstituteItemName(id, newName);
    setActiveSubItem(null);
  };

  // Group items by category
  const groupedList = groceryList.reduce((acc, item) => {
    const cat = item.category || "Miscellaneous";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, GroceryItem[]>);

  const totalGroceryCost = groceryList.reduce((sum, item) => sum + (item.checked ? 0 : item.estimatedCost), 0);
  const checkedCount = groceryList.filter(item => item.checked).length;
  const totalCount = groceryList.length;

  return (
    <div className="space-y-6" id="grocery-shopping-view">
      {/* Overview Stat block */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-teal-50 border border-teal-100 rounded-xl text-teal-600">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Catered Shopping Basket</h3>
            <p className="text-xs text-slate-400">
              Purchased {checkedCount} of {totalCount} items.
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-xs text-slate-400">Remaining Budget Impact</div>
          <div className="text-lg font-bold text-teal-600 font-mono">
            ${totalGroceryCost.toFixed(2)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Checked/Unchecked list of items */}
        <div className="lg:col-span-8 space-y-6">
          {Object.keys(groupedList).length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-400">
              No grocery items listed. Create a menu above or add items below.
            </div>
          ) : (
            Object.entries(groupedList).map(([category, items]) => (
              <div key={category} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3">
                <h4 className="text-xs font-extrabold tracking-wider text-slate-400 uppercase border-b border-slate-50 pb-2">
                  {category}
                </h4>

                <div className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`flex justify-between items-center py-3.5 group transition ${
                        item.checked ? "opacity-50 line-through" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.id)}
                          className="text-slate-400 hover:text-teal-600 transition shrink-0"
                        >
                          {item.checked ? (
                            <CheckCircle className="w-5 h-5 text-teal-500 fill-teal-50" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>

                        <div className="min-w-0">
                          <p className={`text-xs font-bold ${item.checked ? "text-slate-400" : "text-slate-800"}`}>
                            {item.name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            Qty: <span className="text-slate-500">{item.quantity}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 ml-2 shrink-0">
                        {/* Ask Gemini Substitution Button */}
                        {!item.checked && (
                          <button
                            type="button"
                            onClick={() => handleFetchSubstitutions(item)}
                            className="bg-slate-50 border border-slate-200 text-slate-500 hover:text-cyan-600 hover:bg-cyan-50 hover:border-cyan-200 text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Interactive substitution helper"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Substitute</span>
                          </button>
                        )}

                        <span className="font-mono text-xs font-bold text-slate-600">
                          ${item.estimatedCost.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sidebar forms & helpers */}
        <div className="lg:col-span-4 space-y-6">
          {/* Custom Grocery Addition */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              <span>Add Custom Basket Needs</span>
            </h3>

            <form onSubmit={handleCreateCustom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="groceryItemName">
                  Item Name
                </label>
                <input
                  id="groceryItemName"
                  type="text"
                  required
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  placeholder="e.g. Organic Basil leaves"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="groceryItemQty">
                    Quantity
                  </label>
                  <input
                    id="groceryItemQty"
                    type="text"
                    className="w-full border border-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    placeholder="e.g. 1 bunch"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="groceryItemCost">
                    Est. Cost ($)
                  </label>
                  <input
                    id="groceryItemCost"
                    type="number"
                    step="0.1"
                    min="0"
                    className="w-full border border-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    value={newItemCost}
                    onChange={(e) => setNewItemCost(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="groceryItemCategory">
                  Aisle / Category
                </label>
                <select
                  id="groceryItemCategory"
                  className="w-full border border-slate-200 rounded-xl p-2 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!newItemName.trim()}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                  newItemName.trim()
                    ? "bg-slate-900 border border-slate-900 text-white hover:bg-slate-800"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                }`}
              >
                <span>Add Item</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Dynamic AI Substitution Overlay / Dialog */}
      {activeSubItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="substitutions-dialog">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-lg w-full p-6 shadow-2xl relative space-y-4">
            <button
              onClick={() => setActiveSubItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 bg-slate-50 hover:bg-slate-100 rounded-full transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex gap-3 items-start border-b border-slate-100 pb-3">
              <div className="p-2.5 bg-cyan-50 border border-cyan-100 rounded-xl text-cyan-600">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Substitutes for: <span className="text-cyan-600 font-extrabold">"{activeSubItem.name}"</span>
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Calculated against your allergy profile ({allergyContext}) and diet ({dietContext}).
                </p>
              </div>
            </div>

            {loadingSubs ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-3" id="substitution-fetching-state">
                <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
                <span className="text-xs font-semibold text-slate-500">Formulating safe molecular culinary alternatives...</span>
              </div>
            ) : subError ? (
              <div className="bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-xl text-xs space-y-2 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p>{subError}</p>
              </div>
            ) : (
              <div className="space-y-3" id="substitution-suggestions-list">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Approved Swaps</span>
                {subSuggestions.map((sub, index) => (
                  <div
                    key={index}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 hover:bg-cyan-50/20 hover:border-cyan-200 transition text-xs space-y-1 group relative flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-800 group-hover:text-cyan-700 block transition">
                        {sub.substitute}
                      </span>
                      <p className="text-slate-500 text-[11px] leading-relaxed mt-1">
                        {sub.reason}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleApplySubstitute(activeSubItem.id, sub.substitute)}
                      className="mt-3 py-1.5 px-3 rounded-lg bg-slate-900 text-white font-bold hover:bg-cyan-600 text-[10px] transition self-end"
                    >
                      Safe Apply
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
