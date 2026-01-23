
import { GeminiResponse } from "../types";
import { MATH_DATABASE, LocalTask } from "./mathDatabase";

// Internal usage stats for frequency tracking within the global session
const taskUsageStats: Record<string, number> = {};

/**
 * Air-tight logic for selecting tasks from local DB with guaranteed uniqueness and frequency tracking.
 * Ensures tasks are not repeated until the entire level pool is exhausted.
 */
export const selectUniqueTask = (difficulty: number, usedIds: string[]): GeminiResponse => {
  // Normalize difficulty range
  const level = Math.max(1, Math.min(5, difficulty));
  const tasks = MATH_DATABASE[level] || MATH_DATABASE[1];
  
  // 1. Primary Strategy: Find tasks never used in this session (across ALL turns)
  // usedIds are tracked in the App state and passed here.
  let available = tasks.filter(t => !usedIds.includes(t.id));
  
  if (available.length === 0) {
    // 2. Fallback: Pool for this difficulty level is exhausted.
    // We must pick a task that has been used the least number of times globally in this session.
    const sortedByUsage = [...tasks].sort((a, b) => {
      const usageA = taskUsageStats[a.id] || 0;
      const usageB = taskUsageStats[b.id] || 0;
      return usageA - usageB;
    });

    // Pick from the lowest usage bracket to ensure fairness and maximize variety
    const lowestUsageValue = taskUsageStats[sortedByUsage[0].id] || 0;
    const lowestUsagePool = sortedByUsage.filter(t => (taskUsageStats[t.id] || 0) === lowestUsageValue);
    
    // Randomize selection from the least-used pool
    const picked = lowestUsagePool[Math.floor(Math.random() * lowestUsagePool.length)];
    
    // Update global usage counter
    taskUsageStats[picked.id] = (taskUsageStats[picked.id] || 0) + 1;
    
    // Return original ID for clean UI display, but appending a unique cycle suffix for the state tracker
    // so the same task ID doesn't confuse the "usedIds" list if we ever wanted to treat cycles differently.
    // However, to satisfy the user's request for "CLEAN" IDs in UI, we return the base ID.
    // The App component should handle turn uniqueness via history index.
    return { ...picked, taskId: picked.id };
  }
  
  // 3. Normal Case: Pick random from unused tasks
  const picked = available[Math.floor(Math.random() * available.length)];
  taskUsageStats[picked.id] = (taskUsageStats[picked.id] || 0) + 1;
  return { ...picked, taskId: picked.id };
};

/**
 * Get all unique categories from the database for mapping purposes in MiniMap.
 */
export const getAvailableCategories = () => {
  const categories = new Set<string>();
  Object.values(MATH_DATABASE).forEach(levelTasks => {
    levelTasks.forEach(task => {
      if (task.category) categories.add(task.category);
    });
  });
  return Array.from(categories);
};
