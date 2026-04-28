import { useState, useEffect } from 'react';
import { Plus, Check, Trash2, Flame, Trophy } from 'lucide-react';
import type { Task, Habit, UserStats } from '../../shared/types';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [newHabitName, setNewHabitName] = useState('');

  const fetchData = async () => {
    try {
      const [tRes, hRes, sRes] = await Promise.all([
        fetch(`${API_BASE}/tasks`),
        fetch(`${API_BASE}/habits`),
        fetch(`${API_BASE}/stats`),
      ]);
      setTasks(await tRes.json());
      setHabits(await hRes.json());
      setStats(await sRes.json());
    } catch (err) {
      console.error('Failed to fetch data', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (stats) {
      document.documentElement.style.setProperty('--aura-glow', `${stats.auraColor}80`);
      document.documentElement.style.setProperty('--accent-color', stats.auraColor);
    }
  }, [stats]);

  const addTask = async () => {
    if (!newTaskText.trim()) return;
    await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: newTaskText }),
    });
    setNewTaskText('');
    fetchData();
  };

  const toggleTask = async (id: string, completed: boolean) => {
    await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !completed }),
    });
    fetchData();
  };

  const deleteTask = async (id: string) => {
    await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const addHabit = async () => {
    if (!newHabitName.trim()) return;
    await fetch(`${API_BASE}/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newHabitName }),
    });
    setNewHabitName('');
    fetchData();
  };

  const toggleHabit = async (id: string) => {
    await fetch(`${API_BASE}/habits/${id}/toggle`, { method: 'POST' });
    fetchData();
  };

  return (
    <div className="app-container">
      <div className="aura-background"></div>
      
      <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', letterSpacing: '-0.05em' }}>AURA</h1>
        {stats && (
          <div className="flex items-center justify-center gap-4">
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase' }}>Current Level</p>
              <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--accent-color)' }}>{stats.auraLevel}</p>
            </div>
            <div style={{ width: '2px', height: '40px', background: 'var(--card-bg)' }}></div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase' }}>Tasks</p>
              <p style={{ fontSize: '2rem', fontWeight: '700' }}>{stats.tasksCompleted}</p>
            </div>
          </div>
        )}
      </header>

      <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <section>
          <div className="card">
            <h2>Daily Focus</h2>
            <div className="flex gap-4">
              <input 
                value={newTaskText} 
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="What needs to be done?"
                onKeyPress={(e) => e.key === 'Enter' && addTask()}
              />
              <button onClick={addTask} style={{ padding: '0 1rem', background: 'var(--accent-color)', height: '42px' }}>
                <Plus size={24} color="white" />
              </button>
            </div>
            
            <div style={{ marginTop: '1.5rem' }}>
              {tasks.map(task => (
                <div key={task.id} className="flex items-center justify-between" style={{ marginBottom: '1rem', background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => toggleTask(task.id, task.completed)}
                      style={{ 
                        width: '24px', height: '24px', borderRadius: '50%', 
                        border: `2px solid ${task.completed ? 'var(--success)' : 'var(--text-secondary)'}`,
                        background: task.completed ? 'var(--success)' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    >
                      {task.completed && <Check size={16} color="white" />}
                    </button>
                    <span style={{ textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--text-secondary)' : 'white' }}>
                      {task.text}
                    </span>
                  </div>
                  <button onClick={() => deleteTask(task.id)} style={{ background: 'transparent', color: 'var(--text-secondary)' }}>
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section>
          <div className="card">
            <h2>Habit Rituals</h2>
            <div className="flex gap-4">
              <input 
                value={newHabitName} 
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="New ritual name..."
                onKeyPress={(e) => e.key === 'Enter' && addHabit()}
              />
              <button onClick={addHabit} style={{ padding: '0 1rem', background: 'var(--card-bg)', border: '1px solid var(--accent-color)', height: '42px' }}>
                <Plus size={24} color="var(--accent-color)" />
              </button>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              {habits.map(habit => {
                const isCompletedToday = habit.completedDates.includes(new Date().toISOString().split('T')[0]);
                return (
                  <div key={habit.id} className="flex items-center justify-between" style={{ marginBottom: '1rem', background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1" style={{ color: habit.streak > 0 ? '#f59e0b' : 'var(--text-secondary)' }}>
                        <Flame size={18} fill={habit.streak > 0 ? '#f59e0b' : 'transparent'} />
                        <span style={{ fontWeight: '700' }}>{habit.streak}</span>
                      </div>
                      <span style={{ fontWeight: '500' }}>{habit.name}</span>
                    </div>
                    <button 
                      onClick={() => toggleHabit(habit.id)}
                      style={{ 
                        padding: '0.5rem 1rem', 
                        background: isCompletedToday ? 'var(--success)' : 'var(--card-bg)',
                        color: isCompletedToday ? 'white' : 'var(--text-secondary)',
                        fontSize: '0.875rem', fontWeight: '600'
                      }}
                    >
                      {isCompletedToday ? 'Done' : 'Mark Done'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {stats && stats.auraLevel > 5 && (
             <div className="card" style={{ background: 'linear-gradient(135deg, var(--accent-color) 0%, #1e293b 100%)', border: 'none' }}>
                <div className="flex items-center gap-4">
                  <Trophy size={32} color="white" />
                  <div>
                    <h3 style={{ margin: 0 }}>Aura Rising</h3>
                    <p style={{ opacity: 0.8, fontSize: '0.875rem' }}>You've reached level {stats.auraLevel}! Keep it up.</p>
                  </div>
                </div>
             </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
