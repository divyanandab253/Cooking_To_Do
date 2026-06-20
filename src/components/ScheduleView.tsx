import React, { useState } from "react";
import { ScheduleTask } from "../types";
import { Clock, Plus, Trash2, CheckCircle2, Circle, Sparkles, Activity } from "lucide-react";

interface ScheduleViewProps {
  tasks: ScheduleTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<ScheduleTask, "id" | "checked">) => void;
  onDeleteTask: (id: string) => void;
  userDayDescription: string;
}

export default function ScheduleView({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  userDayDescription
}: ScheduleViewProps) {
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskPhase, setNewTaskPhase] = useState<"morning" | "afternoon" | "evening">("morning");
  const [newTaskTime, setNewTaskTime] = useState("8:00 AM");
  const [newTaskDuration, setNewTaskDuration] = useState(15);

  const phases = [
    { value: "morning", label: "Morning Tasks & Meal Prep", color: "text-amber-500 bg-amber-50 border-amber-100" },
    { value: "afternoon", label: "Midday & Quick Lunch Prep", color: "text-orange-500 bg-orange-50 border-orange-100" },
    { value: "evening", label: "Evening & Coordinated Dinner Prep", color: "text-indigo-500 bg-indigo-50 border-indigo-100" }
  ];

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    onAddTask({
      task: newTaskText.trim(),
      phase: newTaskPhase,
      timeOfDay: newTaskTime,
      duration: Number(newTaskDuration) || 10
    });

    setNewTaskText("");
  };

  const completedCount = tasks.filter(t => t.checked).length;
  const totalCount = tasks.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6" id="schedule-dashboard-wrapper">
      {/* Overview & Checklist Progress Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-cyan-400">
            <Activity className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">AI Synced Cooking Timeline</span>
          </div>
          <h2 className="text-xl font-bold">Today's Atomic Kitchen To-dos</h2>
          <p className="text-xs text-slate-400 max-w-lg leading-relaxed">
            These smart micros-tasks are mathematically structured around your schedule: <br />
            <span className="text-slate-300 italic font-medium">"{userDayDescription}"</span>
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
          <div className="relative w-16 h-16 flex items-center justify-center">
            {/* Simple Circular Progress representation */}
            <svg className="w-16 h-16 transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                className="stroke-slate-700 fill-none"
                strokeWidth="45%"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                className="stroke-cyan-400 fill-none transition-all duration-500"
                strokeWidth="5"
                strokeDasharray={175}
                strokeDashoffset={175 - (175 * completionPercentage) / 100}
              />
            </svg>
            <span className="absolute text-sm font-bold text-cyan-400">{completionPercentage}%</span>
          </div>
          <div>
            <div className="text-xs text-slate-400">Tasks Completed</div>
            <div className="text-lg font-bold text-white">{completedCount} <span className="text-xs text-slate-500">/ {totalCount}</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main List of Chronological Tasks */}
        <div className="lg:col-span-8 space-y-6">
          {phases.map((phase) => {
            const phaseTasks = tasks.filter(t => t.phase === phase.value);

            return (
              <div key={phase.value} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-4">
                <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold ${phase.color}`}>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{phase.label}</span>
                </div>

                {phaseTasks.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2 pl-2">No preparation tasks scheduled for this period.</p>
                ) : (
                  <div className="space-y-2.5">
                    {phaseTasks.map((t) => (
                      <div
                        key={t.id}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition group ${
                          t.checked
                            ? "bg-slate-50 border-slate-100 opacity-60 line-through text-slate-400"
                            : "bg-white border-slate-100 hover:border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => onToggleTask(t.id)}
                            className="text-slate-400 hover:text-cyan-600 transition shrink-0"
                          >
                            {t.checked ? (
                              <CheckCircle2 className="w-5.5 h-5.5 text-cyan-500 fill-cyan-50" />
                            ) : (
                              <Circle className="w-5.5 h-5.5" />
                            )}
                          </button>
                          
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-slate-400 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md mr-2 inline-block">
                              {t.timeOfDay}
                            </span>
                            <span className="text-sm select-none font-medium">{t.task}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pl-3 shrink-0">
                          <span className="text-xs font-semibold text-slate-400 bg-slate-100/50 px-2 py-1 rounded-lg">
                            {t.duration}m
                          </span>
                          
                          <button
                            type="button"
                            onClick={() => onDeleteTask(t.id)}
                            className="text-slate-300 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Custom Task Sidebar Form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-600" />
              <span>Insert Custom Task</span>
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Have unique chores or preps (like "soak navy beans" or "clean refrigerator shelf")? Append them securely to the plan.
            </p>

            <form onSubmit={handleSubmitCustom} className="space-y-4.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="customTaskInput">
                  Task Name
                </label>
                <input
                  id="customTaskInput"
                  type="text"
                  required
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  placeholder="e.g. Wash coriander and chop"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="customPhaseInput">
                    Schedule Phase
                  </label>
                  <select
                    id="customPhaseInput"
                    className="w-full border border-slate-200 rounded-xl p-2 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                    value={newTaskPhase}
                    onChange={(e) => setNewTaskPhase(e.target.value as any)}
                  >
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="customTimeInput">
                    Target Time
                  </label>
                  <input
                    id="customTimeInput"
                    type="text"
                    className="w-full border border-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                    placeholder="e.g. 11:30 AM"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="customDurationInput">
                  Estimated Minutes
                </label>
                <input
                  id="customDurationInput"
                  type="number"
                  min="1"
                  max="120"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  value={newTaskDuration}
                  onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                />
              </div>

              <button
                type="submit"
                disabled={!newTaskText.trim()}
                className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  newTaskText.trim()
                    ? "bg-slate-900 border border-slate-900 text-white hover:bg-slate-800"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                }`}
              >
                <span>Add Task to Timeline</span>
              </button>
            </form>
          </div>

          <div className="bg-gradient-to-br from-cyan-50 to-teal-50 border border-cyan-100 rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-cyan-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cyan-600" />
              <span>Smart Pacing Advice</span>
            </h4>
            <p className="text-[11px] text-cyan-800 leading-relaxed font-medium">
              We sync long preps (like slow simmerings or marinades) ahead of time during morning chores, keeping midday/evening prep clean-ups incredibly quick.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
