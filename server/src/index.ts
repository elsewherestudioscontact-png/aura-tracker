import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { Task, Habit, UserStats } from '../../shared/types';

const app = express();
const PORT = 3001;
const DATA_DIR = path.join(__dirname, '../data');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');
const HABITS_FILE = path.join(DATA_DIR, 'habits.json');

app.use(cors());
app.use(express.json());

// Helper to read/write JSON
const readData = <T>(file: string, defaultValue: T): T => {
  if (!fs.existsSync(file)) return defaultValue;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return defaultValue;
  }
};

const writeData = (file: string, data: any) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
};

// Routes
app.get('/api/tasks', (req, res) => {
  const tasks = readData<Task[]>(TASKS_FILE, []);
  res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
  const tasks = readData<Task[]>(TASKS_FILE, []);
  const newTask: Task = {
    id: Date.now().toString(),
    text: req.body.text,
    completed: false,
    createdAt: Date.now(),
  };
  tasks.push(newTask);
  writeData(TASKS_FILE, tasks);
  res.status(201).json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  let tasks = readData<Task[]>(TASKS_FILE, []);
  tasks = tasks.map(t => t.id === req.params.id ? { ...t, ...req.body } : t);
  writeData(TASKS_FILE, tasks);
  res.json({ success: true });
});

app.delete('/api/tasks/:id', (req, res) => {
  let tasks = readData<Task[]>(TASKS_FILE, []);
  tasks = tasks.filter(t => t.id !== req.params.id);
  writeData(TASKS_FILE, tasks);
  res.json({ success: true });
});

app.get('/api/habits', (req, res) => {
  const habits = readData<Habit[]>(HABITS_FILE, []);
  res.json(habits);
});

app.post('/api/habits', (req, res) => {
  const habits = readData<Habit[]>(HABITS_FILE, []);
  const newHabit: Habit = {
    id: Date.now().toString(),
    name: req.body.name,
    streak: 0,
    completedDates: [],
  };
  habits.push(newHabit);
  writeData(HABITS_FILE, habits);
  res.status(201).json(newHabit);
});

app.post('/api/habits/:id/toggle', (req, res) => {
  const habits = readData<Habit[]>(HABITS_FILE, []);
  const today = new Date().toISOString().split('T')[0];
  const habitIndex = habits.findIndex(h => h.id === req.params.id);

  if (habitIndex > -1) {
    const habit = habits[habitIndex];
    if (habit.completedDates.includes(today)) {
      habit.completedDates = habit.completedDates.filter(d => d !== today);
    } else {
      habit.completedDates.push(today);
    }
    // Simple streak calculation (mock)
    habit.streak = habit.completedDates.length;
    writeData(HABITS_FILE, habits);
  }
  res.json({ success: true });
});

app.get('/api/stats', (req, res) => {
  const tasks = readData<Task[]>(TASKS_FILE, []);
  const habits = readData<Habit[]>(HABITS_FILE, []);

  const tasksCompleted = tasks.filter(t => t.completed).length;
  const habitsCount = habits.length;
  const auraLevel = Math.floor(tasksCompleted / 5) + habits.reduce((acc, h) => acc + h.streak, 0);

  let auraColor = '#3b82f6'; // Default Blue
  if (auraLevel > 10) auraColor = '#8b5cf6'; // Purple
  if (auraLevel > 20) auraColor = '#ec4899'; // Pink
  if (auraLevel > 30) auraColor = '#ef4444'; // Red

  const stats: UserStats = {
    auraLevel,
    tasksCompleted,
    habitsMaintained: habitsCount,
    auraColor
  };
  res.json(stats);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
