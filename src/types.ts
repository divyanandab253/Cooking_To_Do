export interface UserInputs {
  busySchedule: string;
  diet: string;
  budgetLimit: number;
  householdSize: number;
  kitchenEquipment: string[];
  allergies: string;
}

export interface Ingredient {
  name: string;
  quantity: string;
  estimatedCost: number;
}

export interface Meal {
  id: 'breakfast' | 'lunch' | 'dinner';
  name: string;
  prepTime: number; // minutes
  cookTime: number; // minutes
  ingredients: Ingredient[];
  instructions: string[];
  tips: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  category: string;
  estimatedCost: number;
  checked: boolean;
  substitutions: string[];
}

export interface SubstitutionTip {
  ingredient: string;
  substitute: string;
  reason: string;
}

export interface BudgetFeasibility {
  totalEstimatedCost: number;
  feasibilityScore: number; // 0 to 100
  isFeasible: boolean;
  analysis: string;
  savingTips: string[];
}

export interface ScheduleTask {
  id: string;
  timeOfDay: string;
  phase: 'morning' | 'afternoon' | 'evening';
  task: string;
  duration: number; // minutes
  checked: boolean;
}

export interface CookingPlan {
  meals: Meal[];
  groceryList: GroceryItem[];
  substitutions: SubstitutionTip[];
  budgetFeasibility: BudgetFeasibility;
  cookingTodoSchedule: ScheduleTask[];
}
