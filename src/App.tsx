import React, { useState, useEffect } from "react";
import { UserInputs, CookingPlan, GroceryItem, ScheduleTask, SubstitutionTip } from "./types";
import MealPlannerForm from "./components/MealPlannerForm";
import ScheduleView from "./components/ScheduleView";
import MealView from "./components/MealView";
import GroceryView from "./components/GroceryView";
import BudgetView from "./components/BudgetView";
import { ListTodo, ChefHat, ShoppingCart, Coins, Plus, Sparkles, BookOpen, Clock, Activity, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const STORAGE_PLAN_KEY = "cooking_todo_active_plan";
const STORAGE_INPUT_KEY = "cooking_todo_user_inputs";

export default function App() {
  const [userInputs, setUserInputs] = useState<UserInputs | null>(null);
  const [plan, setPlan] = useState<CookingPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active dashboard navigation
  const [dashboardTab, setDashboardTab] = useState<"schedule" | "recipes" | "groceries" | "budget">("schedule");
  
  // Local reactive simulation variables for budget customization
  const [sourcingFactor, setSourcingFactor] = useState(1.0);
  const [sourcingLabel, setSourcingLabel] = useState("Standard Average Sourcing");

  // Load from local storage for offline state sustainability
  useEffect(() => {
    try {
      const cachedPlanObj = localStorage.getItem(STORAGE_PLAN_KEY);
      const cachedInputsObj = localStorage.getItem(STORAGE_INPUT_KEY);

      if (cachedPlanObj) {
        setPlan(JSON.parse(cachedPlanObj));
      }
      if (cachedInputsObj) {
        setUserInputs(JSON.parse(cachedInputsObj));
      }
    } catch (e) {
      console.error("Could not parse cached localstorage state:", e);
    }
  }, []);

  // Save changes to localstorage on update
  const saveStateToStorage = (updatedPlan: CookingPlan | null, updatedInputs: UserInputs | null) => {
    try {
      if (updatedPlan) {
        localStorage.setItem(STORAGE_PLAN_KEY, JSON.stringify(updatedPlan));
      } else {
        localStorage.removeItem(STORAGE_PLAN_KEY);
      }

      if (updatedInputs) {
        localStorage.setItem(STORAGE_INPUT_KEY, JSON.stringify(updatedInputs));
      } else {
        localStorage.removeItem(STORAGE_INPUT_KEY);
      }
    } catch (e) {
      console.error("Could not write values into browser localstorage cache", e);
    }
  };

  // Submit hander: call backend API route
  const handleGeneratePlan = async (inputs: UserInputs) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Supermarket planning failed. The cooking AI went offline. Try resizing your constraints.");
      }

      const generatedData: CookingPlan = await response.json();
      
      // Ensure properly formatted data elements are present
      if (!generatedData.meals || !generatedData.groceryList || !generatedData.cookingTodoSchedule) {
        throw new Error("Improper plan output was received. Please regenerate to guarantee full schema fidelity.");
      }

      setPlan(generatedData);
      setUserInputs(inputs);
      setDashboardTab("schedule");
      // Reset sourcing factors
      setSourcingFactor(1.0);
      setSourcingLabel("Standard Average Sourcing");

      saveStateToStorage(generatedData, inputs);

    } catch (err: any) {
      console.error("Error creating plan:", err);
      setError(err?.message || "An unexpected issue came up while generating your culinary agenda.");
    } finally {
      setLoading(false);
    }
  };

  // Reset function to clear cached details
  const handleReset = () => {
    // Confirming locally
    setUserInputs(null);
    setPlan(null);
    setError(null);
    setDashboardTab("schedule");
    
    saveStateToStorage(null, null);
  };

  // Timeline Task list interaction handlers
  const handleToggleScheduleTask = (id: string) => {
    if (!plan) return;
    const updatedSchedule = plan.cookingTodoSchedule.map(task =>
      task.id === id ? { ...task, checked: !task.checked } : task
    );
    const updatedPlan: CookingPlan = { ...plan, cookingTodoSchedule: updatedSchedule };
    setPlan(updatedPlan);
    saveStateToStorage(updatedPlan, userInputs);
  };

  const handleAddScheduleTask = (newTask: Omit<ScheduleTask, "id" | "checked">) => {
    if (!plan) return;
    const taskObj: ScheduleTask = {
      ...newTask,
      id: `custom-task-${Date.now()}`,
      checked: false
    };

    const updatedSchedule = [...plan.cookingTodoSchedule, taskObj].sort((a, b) => {
      // Crude timeOfDay ordering if needed, or just append
      return 0; // maintain phase-group ordering
    });

    const updatedPlan: CookingPlan = { ...plan, cookingTodoSchedule: updatedSchedule };
    setPlan(updatedPlan);
    saveStateToStorage(updatedPlan, userInputs);
  };

  const handleDeleteScheduleTask = (id: string) => {
    if (!plan) return;
    const updatedSchedule = plan.cookingTodoSchedule.filter(task => task.id !== id);
    const updatedPlan: CookingPlan = { ...plan, cookingTodoSchedule: updatedSchedule };
    setPlan(updatedPlan);
    saveStateToStorage(updatedPlan, userInputs);
  };

  // Grocery inventory action handlers
  const handleToggleGroceryItem = (id: string) => {
    if (!plan) return;
    const updatedGroceries = plan.groceryList.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    const updatedPlan: CookingPlan = { ...plan, groceryList: updatedGroceries };
    setPlan(updatedPlan);
    saveStateToStorage(updatedPlan, userInputs);
  };

  const handleAddGroceryItem = (newItem: Omit<GroceryItem, "id" | "checked" | "substitutions">) => {
    if (!plan) return;
    const groceryObj: GroceryItem = {
      ...newItem,
      id: `custom-grocery-${Date.now()}`,
      checked: false,
      substitutions: []
    };

    const updatedPlan: CookingPlan = { ...plan, groceryList: [...plan.groceryList, groceryObj] };
    setPlan(updatedPlan);
    saveStateToStorage(updatedPlan, userInputs);
  };

  // Substitute a grocery item name with safe allergen swaps
  const handleSubstituteGroceryItemName = (id: string, newName: string) => {
    if (!plan) return;
    const updatedGroceries = plan.groceryList.map(item =>
      item.id === id ? { ...item, name: newName } : item
    );
    const updatedPlan: CookingPlan = { ...plan, groceryList: updatedGroceries };
    setPlan(updatedPlan);
    saveStateToStorage(updatedPlan, userInputs);
  };

  // Adjust sourcing multiplier reactively
  const handleAdjustSourcingFactor = (multiplier: number, label: string) => {
    setSourcingFactor(multiplier);
    setSourcingLabel(label);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="cooking-to-do-root-app">
      {/* Aesthetic pairing custom header */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 z-30" id="global-navigation-bar">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">⚡</span>
            <div>
              <h1 className="text-sm font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                <span>Cooking To-Do List</span>
                <span className="text-[9px] uppercase bg-cyan-100 text-cyan-800 px-1.5 py-0.5 rounded-md font-extrabold tracking-wider">
                  AI FullStack
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium font-mono">Precision meal routines based on calendar & space constraints</p>
            </div>
          </div>

          {plan && (
            <button
              onClick={handleReset}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-slate-150 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
              id="global-reset-config-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset & Plan New Day</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Container Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {!plan ? (
            // Form viewport
            <motion.div
              key="planner-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <MealPlannerForm onSubmit={handleGeneratePlan} loading={loading} error={error} />
            </motion.div>
          ) : (
            // Interactive dashboard viewport
            <motion.div
              key="planner-dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Profile Bar */}
              <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-100 text-cyan-600 flex items-center justify-center font-bold text-sm">
                    {userInputs?.diet.charAt(0) || "O"}
                  </div>
                  <div>
                    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Nutrition Configuration</h2>
                    <p className="text-sm font-semibold text-slate-800">
                      {userInputs?.diet} Diet • {userInputs?.householdSize} Person(s) • Budget Cap ${userInputs?.budgetLimit}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-slate-50 p-1.5 border border-slate-150 rounded-2xl text-[11px] font-semibold text-slate-500">
                  <span className="px-2">{userInputs?.kitchenEquipment.length} Appliances Configured</span>
                </div>
              </div>

              {/* Navigation Tabs for Dashboard */}
              <nav className="flex flex-wrap border-b border-slate-200 gap-1 sm:gap-2">
                <button
                  onClick={() => setDashboardTab("schedule")}
                  className={`py-3 px-4.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    dashboardTab === "schedule"
                      ? "border-cyan-500 text-cyan-600 font-extrabold bg-cyan-50/10"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200"
                  }`}
                >
                  <ListTodo className="w-4 h-4" />
                  <span>Atomic Tasks Coordinator</span>
                </button>

                <button
                  onClick={() => setDashboardTab("recipes")}
                  className={`py-3 px-4.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    dashboardTab === "recipes"
                      ? "border-cyan-500 text-cyan-600 font-extrabold bg-cyan-50/10"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200"
                  }`}
                >
                  <ChefHat className="w-4 h-4" />
                  <span>Culinary Recipes</span>
                </button>

                <button
                  onClick={() => setDashboardTab("groceries")}
                  className={`py-3 px-4.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    dashboardTab === "groceries"
                      ? "border-cyan-500 text-cyan-600 font-extrabold bg-cyan-50/10"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200"
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Groceries & Safety Swaps</span>
                </button>

                <button
                  onClick={() => setDashboardTab("budget")}
                  className={`py-3 px-4.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                    dashboardTab === "budget"
                      ? "border-cyan-500 text-cyan-600 font-extrabold bg-cyan-50/10"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200"
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  <span>Dynamic Budget Audit</span>
                </button>
              </nav>

              {/* Subview router */}
              <div className="pt-2 animate-fade-in" id="dashboard-active-tab-panel">
                {dashboardTab === "schedule" && (
                  <ScheduleView
                    tasks={plan.cookingTodoSchedule}
                    onToggleTask={handleToggleScheduleTask}
                    onAddTask={handleAddScheduleTask}
                    onDeleteTask={handleDeleteScheduleTask}
                    userDayDescription={userInputs?.busySchedule || "A standard busy day"}
                  />
                )}

                {dashboardTab === "recipes" && (
                  <MealView
                    meals={plan.meals}
                    householdSize={userInputs?.householdSize || 1}
                  />
                )}

                {dashboardTab === "groceries" && (
                  <GroceryView
                    groceryList={plan.groceryList}
                    onToggleItem={handleToggleGroceryItem}
                    onAddItem={handleAddGroceryItem}
                    onSubstituteItemName={handleSubstituteGroceryItemName}
                    dietContext={userInputs?.diet || "No restrictions"}
                    allergyContext={userInputs?.allergies || "None"}
                  />
                )}

                {dashboardTab === "budget" && (
                  <BudgetView
                    feasibility={plan.budgetFeasibility}
                    budgetLimit={userInputs?.budgetLimit || 30}
                    groceryList={plan.groceryList}
                    onAdjustSourcingFactor={handleAdjustSourcingFactor}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t border-slate-100 py-6 mt-12 text-center text-xs text-slate-400" id="global-application-footer">
        <p>© {new Date().getFullYear()} Cooking To-Do Planner. Crafted safely via fullstack React & Express.</p>
      </footer>
    </div>
  );
}
