export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  lastCompleted?: number; // timestamp
  completedDates: string[]; // ISO date strings
}

export interface UserStats {
  auraLevel: number;
  tasksCompleted: number;
  habitsMaintained: number;
  auraColor: string;
}
